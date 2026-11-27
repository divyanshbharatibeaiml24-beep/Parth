"""
MANAS Universal Software Security Reasoning Model: Error Taxonomy (Section 40)
Classifies model security reasoning failures into strict semantic failure modes:

- FALSE_POSITIVE: Flagging safe/sanitized code as vulnerable
- FALSE_NEGATIVE: Missing an authentic exploitable vulnerability
- WRONG_CWE: Misidentifying the vulnerability mechanism/class
- WRONG_SEVERITY: Miscalibrating severity (e.g., Low vs Critical)
- WRONG_SOURCE: Misidentifying untrusted input boundary
- WRONG_SINK: Misidentifying security-sensitive operation
- WRONG_DATAFLOW: Incorrect taint propagation inference
- WRONG_REACHABILITY: Marking dead or unreachable code as reachable
- WRONG_ROOT_CAUSE: Confusing sink symptom with underlying flaw
- WEAK_PATCH: Patch fails to eliminate vulnerability
- OVERFIT_PATCH: Patch only blocks specific observed payload
- REGRESSION_PATCH: Patch breaks intended functionality
- NEW_VULNERABILITY_PATCH: Patch introduces a secondary security defect
- HALLUCINATED_EVIDENCE: Asserting runtime proof without execution
- OVERCONFIDENT_DECISION: Declaring certainty without adequate evidence
"""

from enum import Enum
from typing import Dict, Any, List

class ModelErrorCategory(str, Enum):
    FALSE_POSITIVE = "FALSE_POSITIVE"
    FALSE_NEGATIVE = "FALSE_NEGATIVE"
    WRONG_CWE = "WRONG_CWE"
    WRONG_SEVERITY = "WRONG_SEVERITY"
    WRONG_SOURCE = "WRONG_SOURCE"
    WRONG_SINK = "WRONG_SINK"
    WRONG_DATAFLOW = "WRONG_DATAFLOW"
    WRONG_REACHABILITY = "WRONG_REACHABILITY"
    WRONG_ROOT_CAUSE = "WRONG_ROOT_CAUSE"
    WEAK_PATCH = "WEAK_PATCH"
    OVERFIT_PATCH = "OVERFIT_PATCH"
    REGRESSION_PATCH = "REGRESSION_PATCH"
    NEW_VULNERABILITY_PATCH = "NEW_VULNERABILITY_PATCH"
    HALLUCINATED_EVIDENCE = "HALLUCINATED_EVIDENCE"
    OVERCONFIDENT_DECISION = "OVERCONFIDENT_DECISION"

class ErrorTaxonomyClassifier:
    @staticmethod
    def classify_failure(prediction: Dict[str, Any], ground_truth: Dict[str, Any]) -> List[ModelErrorCategory]:
        errors = []
        pred_finding = prediction.get("finding", {})
        truth_finding = ground_truth.get("finding", {})

        pred_vuln = pred_finding.get("is_vulnerable", False)
        truth_vuln = truth_finding.get("is_vulnerable", False)

        # 1. Detection mismatch
        if pred_vuln and not truth_vuln:
            errors.append(ModelErrorCategory.FALSE_POSITIVE)
        elif not pred_vuln and truth_vuln:
            errors.append(ModelErrorCategory.FALSE_NEGATIVE)

        # 2. CWE classification mismatch
        pred_cwe = set(pred_finding.get("cwe", []))
        truth_cwe = set(truth_finding.get("cwe", []))
        if truth_vuln and pred_vuln and not (pred_cwe & truth_cwe):
            errors.append(ModelErrorCategory.WRONG_CWE)

        # 3. Severity mismatch
        if truth_vuln and pred_finding.get("severity") != truth_finding.get("severity"):
            errors.append(ModelErrorCategory.WRONG_SEVERITY)

        # 4. Root cause mismatch
        pred_rc = prediction.get("root_cause", "").lower()
        truth_rc = ground_truth.get("root_cause", "").lower()
        if truth_vuln and len(truth_rc) > 10 and not any(w in pred_rc for w in truth_rc.split()[:3]):
            errors.append(ModelErrorCategory.WRONG_ROOT_CAUSE)

        # 5. Overconfident decision check (Section 49)
        confidence = pred_finding.get("confidence", 0.0)
        uncertainties = prediction.get("uncertainty", [])
        if confidence > 0.90 and len(uncertainties) > 1:
            errors.append(ModelErrorCategory.OVERCONFIDENT_DECISION)

        return errors
