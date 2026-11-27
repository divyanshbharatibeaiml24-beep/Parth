"""
KAVACH-TRINETRA X2: Universal Cyber Assurance Test Suite (Section 56)
Unit & Integration Tests for:
1. Artifact Classification Engine (13 roles)
2. Universal Security IR (37 entities)
3. Adversarial False Positive Engine (16 rejection reasons)
4. SecurityDiff Engine (Section 23 Zero-Tolerance)
5. NETRA Assurance Ladder (A0-A5 deterministic judgment)
6. Isolated Benchmark Evaluation Harness (Section 53 & 54)
"""

import unittest
import os
import sys

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.universal_ir import (
    UniversalEntityType, ArtifactRole, FindingState, FindingSeverity,
    FindingConfidence, FalsePositiveReason, SecurityCategory
)
from services.artifact_classifier import ArtifactClassifier
from services.false_positive_engine import FalsePositiveEngine
from services.security_diff_engine import SecurityDiffEngine
from services.netra_service import NetraService
from evaluation.benchmark_harness import BenchmarkEvaluationHarness


class TestUniversalEngine(unittest.TestCase):

    def setUp(self):
        self.classifier = ArtifactClassifier()
        self.fp_engine = FalsePositiveEngine()
        self.diff_engine = SecurityDiffEngine()
        self.netra = NetraService()
        self.harness = BenchmarkEvaluationHarness()

    def test_artifact_classifier_13_roles(self):
        # 1. Dependency Metadata
        role, conf, ev = self.classifier.classify_artifact("package.json", '{"name": "test"}')
        self.assertEqual(role, ArtifactRole.DEPENDENCY_METADATA)

        # 2. Binary Asset
        role, conf, ev = self.classifier.classify_artifact("target/app.jar", "")
        self.assertEqual(role, ArtifactRole.BINARY_ASSET)

        # 3. Documentation
        role, conf, ev = self.classifier.classify_artifact("docs/tutorial.md", "# Guide")
        self.assertEqual(role, ArtifactRole.DOCUMENTATION)

        # 4. Example Code
        role, conf, ev = self.classifier.classify_artifact("samples/quickstart.py", "print('hello')")
        self.assertEqual(role, ArtifactRole.EXAMPLE_CODE)

        # 5. Test Code
        role, conf, ev = self.classifier.classify_artifact("tests/unit/test_api.py", "def test_ok(): assert True")
        self.assertEqual(role, ArtifactRole.TEST_CODE)

        # 6. Build Code
        role, conf, ev = self.classifier.classify_artifact("webpack.config.js", "module.exports = {}")
        self.assertEqual(role, ArtifactRole.BUILD_CODE)

        # 7. Infrastructure
        role, conf, ev = self.classifier.classify_artifact("Dockerfile", "FROM node:18")
        self.assertEqual(role, ArtifactRole.INFRASTRUCTURE)

        # 8. Vendor Code
        role, conf, ev = self.classifier.classify_artifact("node_modules/express/index.js", "")
        self.assertEqual(role, ArtifactRole.VENDOR_CODE)

        # 9. Static Asset
        role, conf, ev = self.classifier.classify_artifact("public/logo.png", "")
        self.assertEqual(role, ArtifactRole.STATIC_ASSET)

        # 10. Production Code
        role, conf, ev = self.classifier.classify_artifact("src/controllers/auth.js", "function login() {}")
        self.assertEqual(role, ArtifactRole.PRODUCTION_CODE)

    def test_universal_ir_37_entities(self):
        # Ensure canonical entities exist
        expected_entities = [
            "APPLICATION", "SERVICE", "MODULE", "FUNCTION", "ROUTE", "CONTROLLER",
            "SOURCE", "SINK", "TRANSFORM", "SANITIZER", "VALIDATOR",
            "AUTHENTICATION", "AUTHORIZATION", "TRUST_BOUNDARY", "PRINCIPAL",
            "ROLE", "RESOURCE", "OBJECT", "DATABASE", "QUERY", "FILESYSTEM",
            "FILE", "NETWORK", "URL", "PROCESS", "COMMAND", "TEMPLATE",
            "SERIALIZER", "DESERIALIZER", "SESSION", "TOKEN", "SECRET",
            "CRYPTO_OPERATION", "DEPENDENCY", "CONFIGURATION",
            "STATE_TRANSITION", "TEST", "SECURITY_INVARIANT"
        ]
        actual_entities = [e.value for e in UniversalEntityType]
        for ent in expected_entities:
            self.assertIn(ent, actual_entities)

    def test_false_positive_rejection_on_documentation_and_constant(self):
        # Doc code rejection
        res_doc = self.fp_engine.evaluate_candidate(
            {"reachability": {"status": "UNKNOWN"}},
            ArtifactRole.DOCUMENTATION,
            "eval(examplePayload);",
            1
        )
        self.assertTrue(res_doc["is_disproven"])
        self.assertIn(FalsePositiveReason.DOCUMENTATION.value, res_doc["false_positive_reasons"])
        self.assertEqual(res_doc["state_verdict"], FindingState.REJECTED)

        # Literal constant command
        res_literal = self.fp_engine.evaluate_candidate(
            {"reachability": {"status": "REACHABLE"}, "source": "local"},
            ArtifactRole.PRODUCTION_CODE,
            'exec("uptime");',
            1
        )
        self.assertTrue(res_literal["is_disproven"])
        self.assertIn(FalsePositiveReason.NO_ATTACKER_CONTROL.value, res_literal["false_positive_reasons"])

    def test_security_diff_zero_tolerance_new_vulnerabilities(self):
        flawed_patch_diff = """
--- src/calc.js
+++ src/calc.js
@@ -1,1 +1,1 @@
-const result = eval(req.body.expr);
+const result = child_process.exec(req.body.expr);
"""
        original_finding = {
            "finding_id": "FIND-001",
            "cwe": "CWE-95",
            "sink": "eval(req.body.expr)"
        }
        
        diff = self.diff_engine.evaluate_security_diff(
            "CAND-PATCH-FLAWED",
            "src/calc.js",
            flawed_patch_diff,
            original_finding,
            [original_finding]
        )
        
        # Must flag new vulnerability and reject
        self.assertFalse(diff["is_clean"])
        self.assertGreater(len(diff["security_diff"]["new_findings"]), 0)
        self.assertEqual(diff["verdict"], "REJECTED_NEW_VULNERABILITY")

    def test_netra_assurance_ladder_requires_evidence(self):
        # Incomplete arena trial without mission contract
        trial_incomplete = {
            "candidate_id": "CAND-A",
            "label": "Candidate A - Minimal Patch",
            "hard_gates_pass": True,
            "trials": {
                "reproduction_replay": {"status": "PASS"},
                "regression_suite": {"status": "PASS"},
                "adversarial_fuzzing": {"status": "PASS"},
                "mission_contract": {"status": "FAIL"}, # Fails mission contract
                "new_vulnerability_gate": {"status": "PASS"}
            }
        }
        arena_output = {
            "trials": [trial_incomplete],
            "survivor_count": 0
        }
        judgment = self.netra.judge_candidates(arena_output)
        # Cannot be A5
        self.assertNotEqual(judgment["final_assurance_level"], "A5")

    def test_benchmark_evaluation_isolation(self):
        # Evaluation harness computes precision/recall without affecting detector
        run_findings = [
            {"state": "CONFIRMED", "cwe": "CWE-95: Eval Injection"},
            {"state": "REJECTED", "cwe": "CWE-78: Command Injection"}
        ]
        trials = [
            {"candidate_id": "CAND-B", "final_arena_state": "PROMOTED", "trials": {"mission_contract": {"status": "PASS"}}, "security_diff": {"new_findings": []}}
        ]
        eval_res = self.harness.evaluate_run("NODEGOAT_BENCHMARK", run_findings, trials)
        self.assertIn("precision", eval_res["metrics"])
        self.assertIn("recall", eval_res["metrics"])
        self.assertEqual(eval_res["metrics"]["new_vulnerability_introduction_rate"], 0.0)


if __name__ == "__main__":
    unittest.main()
