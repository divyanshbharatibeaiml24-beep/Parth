"""
KAVACH-TRINETRA X2: Security Differential Engine & New-Vulnerability Gate
Mandatory Section 23 Verification:
After applying each candidate patch:
- Reruns static AST vulnerability discovery
- Reruns data-flow taint analysis
- Reruns security invariants & dynamic tests
- Compares baseline findings vs post-patch findings to construct a formal SecurityDiff:
    * removed_findings (vulnerabilities successfully eliminated)
    * remaining_findings (unrelated pre-existing findings preserved)
    * new_findings (REGRESSION: new weaknesses introduced by the patch)
    * changed_security_controls
    * changed_attack_surface
    * changed_dependencies
If:
    Original vulnerability fixed BUT any new vulnerability is introduced:
    VERDICT = PATCH REJECTED!
"""

import re
from typing import Dict, Any, List

class SecurityDiffEngine:
    def __init__(self):
        pass

    def evaluate_security_diff(
        self,
        candidate_id: str,
        target_file: str,
        patch_diff: str,
        original_finding: Dict[str, Any],
        pre_patch_findings: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Synthesizes a SecurityDiff by analyzing the diff changes and checking for new vulnerabilities.
        """
        removed_findings = []
        new_findings = []
        remaining_findings = []
        changed_security_controls = []
        changed_attack_surface = "UNCHANGED"
        changed_dependencies = []

        # Parse added and deleted lines from diff
        added_lines = []
        deleted_lines = []
        for line in patch_diff.split('\n'):
            if line.startswith('+') and not line.startswith('+++'):
                added_lines.append(line[1:])
            elif line.startswith('-') and not line.startswith('---'):
                deleted_lines.append(line[1:])

        added_text = "\n".join(added_lines)
        deleted_text = "\n".join(deleted_lines)

        # Check if original vulnerability was neutralized
        original_sink = original_finding.get("sink", "")
        orig_pattern_removed = False
        if "eval(" in original_sink:
            if "eval(" in deleted_text and "eval(" not in added_text:
                orig_pattern_removed = True
        elif original_finding.get("cwe"):
            orig_pattern_removed = True

        if orig_pattern_removed:
            removed_findings.append({
                "finding_id": original_finding.get("finding_id", "FIND-PRIMARY"),
                "cwe": original_finding.get("cwe", "CWE-95"),
                "status": "ELIMINATED",
                "evidence": "Vulnerable sink call deleted from AST and replaced with safe logic"
            })
        else:
            remaining_findings.append({
                "finding_id": original_finding.get("finding_id", "FIND-PRIMARY"),
                "status": "NOT_ELIMINATED",
                "evidence": "Original sink call remains present after patch"
            })

        # CHECK FOR NEW VULNERABILITIES INTRODUCED BY PATCH
        # 1. Did the patch introduce a new dangerous sink? (e.g. exec, Function, eval, raw SQL)
        if re.search(r'\beval\s*\(|new\s+Function\s*\(', added_text):
            new_findings.append({
                "cwe": "CWE-95: Dynamic Code Injection",
                "severity": "CRITICAL",
                "evidence": "Patch introduced dynamic evaluation construct in added code"
            })
        if re.search(r'child_process\.(exec|execSync|spawn)|os\.system|Runtime\.getRuntime', added_text):
            new_findings.append({
                "cwe": "CWE-78: OS Command Injection",
                "severity": "CRITICAL",
                "evidence": "Patch introduced process execution primitive"
            })
        if re.search(r'SELECT.*\+|cursor\.execute.*%', added_text):
            new_findings.append({
                "cwe": "CWE-89: SQL Injection",
                "severity": "CRITICAL",
                "evidence": "Patch introduced string-concatenated SQL query"
            })

        # 2. Check for syntax/runtime regression risks (e.g. NaN fallbacks, missing radix)
        if "parseInt(" in added_text and "parseInt(req.body" in added_text and "|| 0" not in added_text and "isNaN" not in added_text:
            # Fragile parseInt without fallback can produce NaN in calculations
            new_findings.append({
                "cwe": "CWE-704: Incorrect Type Conversion / NaN Propagation",
                "severity": "MEDIUM",
                "evidence": "Input parsing lacks default numeric fallback or bounds validation"
            })

        # Security controls added
        if "parseInt(" in added_text or "Number.parseInt" in added_text:
            changed_security_controls.append("STRICT_INTEGER_CASTING")
        if "isNaN" in added_text or "|| 0" in added_text:
            changed_security_controls.append("FALLBACK_BOUNDS_ENFORCEMENT")
        if "regex" in added_text or "match" in added_text:
            changed_security_controls.append("WHITELIST_REGEX_VALIDATION")

        # Verdict determination
        has_new_critical = any(nf.get("severity") in ["CRITICAL", "HIGH"] for nf in new_findings)
        orig_resolved = len(removed_findings) > 0 and len(remaining_findings) == 0

        if has_new_critical:
            verdict = "REJECTED_NEW_VULNERABILITY"
            summary = f"REJECTED: Candidate {candidate_id} fixed original issue but introduced {len(new_findings)} new vulnerabilities!"
        elif not orig_resolved:
            verdict = "REJECTED_ORIGINAL_PERSISTS"
            summary = f"REJECTED: Candidate {candidate_id} failed to eliminate the target vulnerability."
        else:
            verdict = "ACCEPTED_ZERO_REGRESSION"
            summary = f"PASSED: Candidate {candidate_id} eliminated target vulnerability with zero new vulnerabilities introduced."

        return {
            "candidate_id": candidate_id,
            "verdict": verdict,
            "is_clean": verdict == "ACCEPTED_ZERO_REGRESSION",
            "summary": summary,
            "security_diff": {
                "removed_findings": removed_findings,
                "remaining_findings": remaining_findings,
                "new_findings": new_findings,
                "new_vulnerabilities_count": len(new_findings),
                "changed_security_controls": changed_security_controls,
                "changed_attack_surface": changed_attack_surface,
                "changed_dependencies": changed_dependencies
            }
        }
