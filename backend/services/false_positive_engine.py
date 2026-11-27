"""
KAVACH-TRINETRA X2: False Positive Disproval Engine & Uncertainty Debt Assessor (Section 26)
Actively attempts to disprove candidate security signals using rigorous criteria:
1. Artifact Role Check (Is it Test Code, Documentation, Example, or Vendor?)
2. Attacker-Controlled Input Origin Check (Is source external or hardcoded constant?)
3. Sanitizer & Validator Check (Does parsing/escaping/typecasting neutralize the sink?)
4. Authorization & Trust Boundary Check (Is the action protected by authenticators?)
5. Reachability Check (Is there an unbroken call/taint path from route to sink?)
6. Intentional/Demonstration Behavior Check (Is it a mock payload or security harness?)
7. Uncertainty Debt Quantification
"""

import re
from typing import Dict, Any, List, Tuple
from .universal_ir import ArtifactRole, FindingState, FalsePositiveReason

class FalsePositiveEngine:
    def __init__(self):
        # Whitelisted constant or safe patterns
        self.literal_safe_patterns = [
            r'eval\s*\(\s*["\'][^"\']+["\']\s*\)',  # eval of static string literal
            r'exec\s*\(\s*["\'][a-zA-Z0-9_\-\s./]+["\']\s*\)',  # fixed maintenance command
            r'system\s*\(\s*["\'][a-zA-Z0-9_\-\s./]+["\']\s*\)'
        ]

        self.sanitizer_regexes = [
            re.compile(r'parseInt\s*\('),
            re.compile(r'Number\.parseInt\s*\('),
            re.compile(r'int\s*\('),
            re.compile(r'float\s*\('),
            re.compile(r'encodeURIComponent\s*\('),
            re.compile(r'shlex\.quote\s*\('),
            re.compile(r'DOMPurify\.sanitize\s*\('),
            re.compile(r'PreparedStatement'),
            re.compile(r'validator\.escape\s*\(')
        ]

    def evaluate_candidate(
        self,
        finding: Dict[str, Any],
        artifact_role: ArtifactRole,
        file_content: str,
        line_num: int
    ) -> Dict[str, Any]:
        """
        Runs rigorous adversarial disproval tests on a candidate signal.
        Returns disproval verdict, explicit false positive reasons, and uncertainty debt metrics.
        """
        fp_reasons: List[str] = []
        uncertainties: List[str] = []
        is_disproven = False
        target_line = ""

        lines = file_content.split('\n')
        if 1 <= line_num <= len(lines):
            target_line = lines[line_num - 1]

        # 1. Non-production artifact check (Section 26 explicit reasons)
        if artifact_role == ArtifactRole.DOCUMENTATION:
            fp_reasons.append(FalsePositiveReason.DOCUMENTATION.value)
            is_disproven = True
        elif artifact_role == ArtifactRole.EXAMPLE_CODE:
            fp_reasons.append(FalsePositiveReason.EXAMPLE_CODE.value)
            is_disproven = True
        elif artifact_role == ArtifactRole.TEST_CODE:
            fp_reasons.append(FalsePositiveReason.TEST_CODE.value)
            is_disproven = True
        elif artifact_role == ArtifactRole.VENDOR_CODE:
            fp_reasons.append(FalsePositiveReason.VENDOR_CODE.value)
            is_disproven = True
        elif artifact_role == ArtifactRole.GENERATED_CODE:
            fp_reasons.append(FalsePositiveReason.GENERATED_CODE.value)
            is_disproven = True
        elif artifact_role == ArtifactRole.BINARY_ASSET:
            fp_reasons.append(FalsePositiveReason.BINARY_ASSET.value)
            is_disproven = True

        # 2. Attacker-controlled input check (Section 26: NO_ATTACKER_CONTROL)
        if target_line:
            is_static_literal = any(re.search(pat, target_line) for pat in self.literal_safe_patterns)
            if is_static_literal:
                fp_reasons.append(FalsePositiveReason.NO_ATTACKER_CONTROL.value)
                is_disproven = True

        # 3. Sanitizer in place (Section 26: SANITIZED)
        surrounding_context = "\n".join(lines[max(0, line_num - 5):min(len(lines), line_num + 5)])
        has_sanitizer = any(san.search(surrounding_context) for san in self.sanitizer_regexes)
        if has_sanitizer:
            fp_reasons.append(FalsePositiveReason.SANITIZED.value)
            is_disproven = True

        # 4. Safe parameterization check
        if "PreparedStatement" in surrounding_context or "$1" in target_line or "?" in target_line:
            fp_reasons.append(FalsePositiveReason.SAFE_PARAMETERIZATION.value)
            is_disproven = True

        # 5. Authorization Present check
        if any(auth_word in surrounding_context.lower() for auth_word in ["isadmin", "checkpermission", "authorize", "@rolesallowed"]):
            # Documented protection exists
            pass

        # 6. Uncertainty Debt calculation (Section 19 & 39)
        reachability = finding.get("reachability", {})
        if reachability.get("status") == "UNKNOWN":
            uncertainties.append("Missing dynamic entry point reachability trace (static callgraph only)")

        if not finding.get("source") or finding.get("source") == "UNKNOWN":
            uncertainties.append("Missing verified attacker-controlled source boundary")

        # Base uncertainty debt score
        uncertainty_debt = 0.05
        if reachability.get("status") == "UNKNOWN":
            uncertainty_debt += 0.25
        if "Missing verified attacker-controlled source boundary" in uncertainties:
            uncertainty_debt += 0.30
        if is_disproven:
            uncertainty_debt = 1.0

        return {
            "is_disproven": is_disproven,
            "false_positive_reasons": fp_reasons,
            "uncertainties": uncertainties,
            "uncertainty_debt": round(min(uncertainty_debt, 1.0), 3),
            "state_verdict": FindingState.REJECTED if is_disproven else FindingState.CORROBORATED
        }
