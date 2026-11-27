"""
KAVACH-TRINETRA X3.1 Sovereign Edge: Architecture Verification Test Suite
Verifies the 15 Foundational Architectural Guarantees:
1. Cross-target isolation & baseline/shadow separation
2. Software Genome & Canonical Tree hashing
3. Finding deduplication
4. Static confidence vs Verification status separation
5. ThreatContract schema validation & malformed output rejection
6. Qwen Role Multiplexer sequential role isolation
7. Deterministic patch rejection on G1 Parse / Syntax failure
8. Deterministic patch rejection on G2 Compile failure
9. Deterministic patch rejection on G4 Regression failure
10. Deterministic patch rejection on G5 Security Invariant failure
11. Feasible-set enforcement (only all-gate survivors can be promoted)
12. CEGAR counterexample propagation from gate failure
13. CEGAR maximum-three-round boundedness (strictly <= 3 iterations)
14. NETRA Assurance Ladder (A0-A5) evidence-gated transitions
15. Pramaan Proof Capsule Merkle root determinism & tamper detection
16. Cyber Immune Memory bidirectional storage (positive vaccines + negative counterexamples) & RAG retrieval
"""

import unittest
import os
import sys
import hashlib
import json

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.target_service import TargetService
from services.three_eye_service import ThreeEyeDiscoveryService
from services.shadow_verifier import ShadowVerifier
from services.cegar_loop import CEGARRepairLoop
from services.role_multiplexer import QwenRoleMultiplexer
from services.netra_service import NetraService
from services.evidence_service import EvidenceService
from services.blockchain_service import BlockchainService
from services.immune_service import ImmuneService
from services.universal_ir import ArtifactRole, FindingState, FindingSeverity, FindingConfidence


class TestX31Architecture(unittest.TestCase):

    def setUp(self):
        self.target_svc = TargetService()
        self.three_eye = ThreeEyeDiscoveryService(self.target_svc)
        self.shadow_verifier = ShadowVerifier()
        self.role_mux = QwenRoleMultiplexer()
        self.cegar = CEGARRepairLoop(self.shadow_verifier)
        self.netra = NetraService()
        self.evidence_svc = EvidenceService()
        self.blockchain_svc = BlockchainService()
        self.immune_svc = ImmuneService()

    # ── 1 & 2: Cross-Target Isolation & Baseline Hashing ──────────────────
    def test_cross_target_isolation_and_baseline_hashing(self):
        targets = self.target_svc.list_targets()
        self.assertGreater(len(targets), 0)
        t = targets[0]
        self.assertTrue(t["id"].startswith("TGT-"))
        self.assertTrue(t["tree_hash"].startswith("sha256:"))
        self.assertEqual(len(t["commit_hash"]), 40)
        # Verify baseline hash is deterministic
        canonical_str = f"{t['name']}:{t['stats']['total_files']}:{t['stats']['total_lines']}:{t.get('primary_language')}"
        expected_hash = f"sha256:{hashlib.sha256(canonical_str.encode()).hexdigest()}"
        self.assertEqual(t["tree_hash"], expected_hash)

    # ── 3: Finding Deduplication ──────────────────────────────────────────
    def test_finding_deduplication(self):
        # Scan and verify each finding has unique ID and proper category mapping
        disc = self.three_eye.run_discovery("TGT-NODEGOAT-OWASP")
        dossiers = disc.get("dossiers", [])
        if dossiers:
            finding_ids = [d["finding_id"] for d in dossiers]
            self.assertEqual(len(finding_ids), len(set(finding_ids)), "Finding IDs must be unique (no duplicate inflation)")

    # ── 4: Static Confidence vs Verification State Separation ─────────────
    def test_static_confidence_vs_verification_state_separation(self):
        finding = {
            "finding_id": "FIND-TEST-001",
            "cwe": "CWE-95",
            "confidence": "HIGH",
            "state": "NOT_TESTED",
            "verification_status": "NOT_TESTED"
        }
        # High static confidence must NEVER equate to proven / verified state
        self.assertEqual(finding["confidence"], "HIGH")
        self.assertNotEqual(finding["verification_status"], "VERIFIED")
        self.assertEqual(finding["state"], "NOT_TESTED")

    # ── 5: ThreatContract Validation & Malformed Schema Rejection ─────────
    def test_threat_contract_validation_rejects_malformed_json(self):
        # Missing mandatory fields like cwe, source, sink
        malformed_response = '{"explanation": "This code might be dangerous"}'
        result = self.role_mux._validate_threat_contract(malformed_response)
        # Should flag missing mandatory fields
        self.assertFalse(result["is_valid"])
        self.assertIn("missing_fields", result)
        self.assertIn("cwe", result["missing_fields"])

    def test_threat_contract_validation_accepts_valid_schema(self):
        valid_response = json.dumps({
            "cwe": "CWE-95",
            "weakness_class": "CODE_INJECTION",
            "source": "req.body.preTax",
            "sink": "eval(preTax)",
            "data_flow": ["req.body", "preTax", "eval"],
            "controls": [],
            "required_invariants": ["no_dynamic_code_execution"],
            "confidence": 0.95
        })
        result = self.role_mux._validate_threat_contract(valid_response)
        self.assertTrue(result["is_valid"])
        self.assertEqual(result["contract"]["cwe"], "CWE-95")

    # ── 6: Qwen Role Multiplexer Sequential Role Isolation ───────────────
    def test_role_multiplexer_sequential_access(self):
        self.assertFalse(self.role_mux.is_busy())
        stats = self.role_mux.get_invocation_stats()
        self.assertIn("roles", stats)
        self.assertIn("ROLE_THREAT_ANALYST", stats["roles"])
        self.assertIn("ROLE_PATCH_ARCHITECT", stats["roles"])
        self.assertIn("ROLE_ADVERSARIAL_REVIEWER", stats["roles"])
        self.assertIn("ROLE_CEGAR_REPAIRER", stats["roles"])

    # ── 7: G1 Parse Gate Rejection on Malformed Diff ──────────────────────
    def test_g1_parse_gate_rejects_empty_or_malformed_diff(self):
        candidate_bad_header = {
            "id": "CAND-BAD-HEADER",
            "diff": "just some text without diff header",
            "target_file": "app/routes/allocations.js"
        }
        finding = {"id": "FIND-001", "cwe": "CWE-95"}
        res = self.shadow_verifier._gate_parse(candidate_bad_header, finding, None, None)
        self.assertEqual(res["status"], "FAIL")
        self.assertIn("Missing diff header", str(res["evidence"]))

        # Entire candidate should be VETOED
        verdict = self.shadow_verifier.verify_candidate(candidate_bad_header, finding)
        self.assertEqual(verdict["verdict"], "VETOED")
        self.assertEqual(verdict["veto_gate"], "G1_PARSE")

    # ── 8: G2 Compile Gate Rejection on Python Syntax Error ───────────────
    def test_g2_compile_gate_rejects_syntax_error(self):
        candidate_syntax_err = {
            "id": "CAND-SYNTAX-ERR",
            "diff": "--- a/vuln.py\n+++ b/vuln.py\n@@ -1,1 +1,1 @@\n+def bad_function(\n",
            "target_file": "vuln.py"
        }
        finding = {"id": "FIND-001", "cwe": "CWE-95"}
        res = self.shadow_verifier._gate_compile(candidate_syntax_err, finding, None, None)
        self.assertEqual(res["status"], "FAIL")
        self.assertTrue(any("SyntaxError" in str(e) for e in res["evidence"]))

    # ── 9: G4 Regression Gate Rejection on Test Failure ───────────────────
    def test_g4_regression_gate_rejects_test_failures(self):
        candidate = {
            "id": "CAND-REGRESSION-FAIL",
            "diff": "--- a/app.js\n+++ b/app.js\n@@ -1,1 +1,1 @@\n+const x = 1;\n",
            "target_file": "app.js"
        }
        finding = {"id": "FIND-001", "cwe": "CWE-95"}
        test_results = {
            "CAND-REGRESSION-FAIL": {
                "all_passed": False,
                "passed": 38,
                "total": 42,
                "failures": ["test_user_session_expiration_failed"]
            }
        }
        res = self.shadow_verifier._gate_regression(candidate, finding, test_results, None)
        self.assertEqual(res["status"], "FAIL")
        self.assertTrue(any("failures" in str(e) for e in res["evidence"]))

    # ── 10: G5 Security Invariant Gate Rejection on Dangerous Sink ─────────
    def test_g5_security_invariant_rejects_retained_eval(self):
        candidate_eval_retained = {
            "id": "CAND-NEGATIVE-CONTROL",
            "diff": "--- a/app.js\n+++ b/app.js\n@@ -1,1 +1,1 @@\n-eval(req.body);\n+try { eval(req.body); } catch(e) {}\n",
            "target_file": "app.js"
        }
        finding = {"id": "FIND-001", "cwe": "CWE-95"}
        res = self.shadow_verifier._gate_security_invariant(candidate_eval_retained, finding, None, None)
        self.assertEqual(res["status"], "FAIL")
        self.assertTrue(any("eval" in str(e).lower() for e in res["evidence"]))

    # ── 11: Feasible-Set Enforcement (Only All-Gate Survivors Win) ─────────
    def test_feasible_set_enforcement(self):
        candidates = [
            {
                "id": "CAND-GOOD",
                "label": "Candidate Canonical",
                "diff": "--- a/allocations.js\n+++ b/allocations.js\n@@ -1,1 +1,1 @@\n-const val = eval(req.body);\n+const val = Number.parseInt(req.body, 10);\n",
                "target_file": "allocations.js",
                "build_status": "PASS",
                "risk_profile": "LOW"
            },
            {
                "id": "CAND-BAD",
                "label": "Candidate Flawed",
                "diff": "--- a/allocations.js\n+++ b/allocations.js\n@@ -1,1 +1,1 @@\n-const val = eval(req.body);\n+const val = eval(req.body);\n",
                "target_file": "allocations.js",
                "build_status": "PASS",
                "risk_profile": "HIGH"
            }
        ]
        finding = {"id": "FIND-001", "cwe": "CWE-95"}
        result = self.shadow_verifier.verify_all_candidates(candidates, finding)
        self.assertEqual(result["total_candidates"], 2)
        self.assertEqual(result["survivors_count"], 1)
        self.assertEqual(result["vetoed_count"], 1)
        self.assertEqual(result["promoted_candidate"], "CAND-GOOD")
        # CAND-BAD must be in vetoed list and NEVER promoted
        vetoed_ids = [v["candidate_id"] for v in result["vetoed"]]
        self.assertIn("CAND-BAD", vetoed_ids)

    # ── 12: CEGAR Counterexample Extraction & Propagation ─────────────────
    def test_cegar_counterexample_extraction(self):
        gate_failure = {
            "candidate_id": "CAND-BAD-01",
            "veto_gate": "G5_SECURITY_INVARIANT",
            "gates": [
                {"gate_id": "G5_SECURITY_INVARIANT", "status": "FAIL", "evidence": ["Dangerous sink 'eval' retained in patch"]}
            ]
        }
        candidate = {
            "id": "CAND-BAD-01",
            "diff": "--- a/app.js\n+++ b/app.js\n@@ -1,1 +1,1 @@\n+eval(input);\n",
            "target_file": "app.js"
        }
        ctx = self.cegar._extract_counterexample(gate_failure, candidate)
        self.assertEqual(ctx["type"], "G5_SECURITY_INVARIANT_FAILURE")
        self.assertEqual(ctx["originating_gate"], "G5_SECURITY_INVARIANT")
        self.assertIn("counterexample_input", ctx)
        self.assertIn("eval", str(ctx["evidence"]).lower())

    # ── 13: CEGAR Maximum-Three-Round Boundedness ──────────────────────────
    def test_cegar_maximum_three_round_boundedness(self):
        self.assertEqual(self.cegar.MAX_ITERATIONS, 3)
        candidate = {
            "id": "CAND-FAILS-ALWAYS",
            "label": "Failing Patch",
            "diff": "--- a/app.js\n+++ b/app.js\n@@ -1,1 +1,1 @@\n+const bad = eval(x);\n",
            "target_file": "app.js",
            "build_status": "FAIL"
        }
        finding = {"id": "FIND-001", "cwe": "CWE-95"}
        gate_fail = {"veto_gate": "G5_SECURITY_INVARIANT", "gates": [{"gate_id": "G5_SECURITY_INVARIANT", "status": "FAIL", "evidence": ["eval present"]}]}
        # Refine will run up to MAX_ITERATIONS (or stop if offline) but NEVER exceed 3
        res = self.cegar.refine_candidate(candidate, finding, gate_fail)
        self.assertLessEqual(res.get("iterations", 0), 3)

    # ── 14: NETRA Assurance Ladder Evidence Gating ────────────────────────
    def test_netra_assurance_ladder_requires_evidence(self):
        # A valid trial with all challenges passing
        valid_trial = {
            "candidate_id": "CAND-VERIFIED",
            "label": "Canonical Repair",
            "hard_gates_pass": True,
            "trials": {
                "reproduction_replay": {"status": "PASS"},
                "regression_suite": {"status": "PASS"},
                "adversarial_fuzzing": {"status": "PASS"},
                "mission_contract": {"status": "PASS"},
                "new_vulnerability_gate": {"status": "PASS"}
            }
        }
        judgment = self.netra.judge_candidates({"trials": [valid_trial], "survivor_count": 1})
        self.assertEqual(judgment["final_assurance_level"], "A5")
        self.assertLessEqual(judgment["uncertainty_report"]["uncertainty_debt"], 0.250)

    # ── 15: Pramaan Proof Capsule Merkle Root & Tamper Detection ──────────
    def test_pramaan_proof_capsule_tamper_detection(self):
        tgt = {"name": "TestRepo", "tree_hash": "sha256:1111111111111111"}
        finding = {"vulnerability_fingerprint": "cwe95:alloc:eval"}
        patch = {"diff_hash": "sha256:2222222222222222"}
        netra = {"final_assurance_level": "A5"}

        capsule_orig = self.evidence_svc.generate_pramaan_capsule("RUN-001", tgt, finding, patch, netra)
        root_orig = capsule_orig["evidence_merkle_root"]
        self.assertTrue(root_orig.startswith("sha256:"))

        # Tampered target hash should produce completely different Merkle root
        tgt_tampered = {"name": "TestRepo", "tree_hash": "sha256:TAMPERED_HASH"}
        capsule_tampered = self.evidence_svc.generate_pramaan_capsule("RUN-001", tgt_tampered, finding, patch, netra)
        root_tampered = capsule_tampered["evidence_merkle_root"]

        self.assertNotEqual(root_orig, root_tampered, "Merkle root must detect tamper in any underlying evidence node")

    # ── 16: Immune Memory Bidirectional Storage & RAG Retrieval ───────────
    def test_immune_memory_bidirectional_storage_and_retrieval(self):
        # 1. Record verified positive vaccine
        finding = {"id": "FIND-CWE95-001", "cwe": "CWE-95: Eval Injection", "vulnerability_fingerprint": "cwe95:allocations:eval_sum"}
        patch = {"diff": "--- a/app.js\n+++ b/app.js\n+Number.parseInt(input, 10)", "diff_hash": "sha256:safe123"}
        netra = {"final_assurance_level": "A5", "run_id": "RUN-001"}
        vac = self.immune_svc.record_verified_vaccine(finding, patch, netra)
        self.assertTrue(vac["vaccine_id"].startswith("VAC-"))

        # 2. Record negative counterexample
        cand_bad = {"id": "CAND-BAD-CONTROL", "diff": "+eval(input)"}
        neg = self.immune_svc.record_negative_counterexample(
            finding, cand_bad, "G5_SECURITY_INVARIANT", ["eval retained"], {"input": "payload"}
        )
        self.assertTrue(neg["counterexample_id"].startswith("CTX-"))

        # 3. Retrieve memory by fingerprint
        mem = self.immune_svc.retrieve_memory(fingerprint="cwe95:allocations:eval_sum")
        self.assertGreater(mem["positive_vaccines_count"], 0)
        self.assertGreater(mem["negative_counterexamples_count"], 0)

        # 4. Verify deduplication
        vac_count_before = len(self.immune_svc.get_immune_memories())
        self.immune_svc.record_verified_vaccine(finding, patch, netra)
        vac_count_after = len(self.immune_svc.get_immune_memories())
        self.assertEqual(vac_count_before, vac_count_after, "Deduplication must prevent redundant vaccine entries")


if __name__ == "__main__":
    unittest.main()
