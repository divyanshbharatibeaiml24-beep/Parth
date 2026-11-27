"""
MANAS Universal Software Security Reasoning Model: Dataset Schema (Section 26)
Enforces the mandatory machine-readable JSON structure for model training & evaluation:

{
  "repository_understanding": {
    "application_type": "",
    "languages": [],
    "frameworks": [],
    "security_boundaries": [],
    "attack_surfaces": []
  },
  "analysis": {
    "artifact_role": "",
    "entry_point": "",
    "source": "",
    "sink": "",
    "data_flow": [],
    "security_controls": [],
    "reachability": "",
    "attacker_control": "",
    "security_property": ""
  },
  "finding": {
    "is_vulnerable": false,
    "category": "",
    "cwe": [],
    "severity": "",
    "confidence": 0.0,
    "decision": ""
  },
  "evidence": [],
  "root_cause": "",
  "security_impact": "",
  "security_invariant": "",
  "patch": {
    "strategy": "",
    "recommended": true,
    "diff": "",
    "explanation": "",
    "alternatives": []
  },
  "validation": {
    "functional_tests": [],
    "security_tests": [],
    "negative_tests": [],
    "adversarial_tests": []
  },
  "uncertainty": []
}
"""

import json
from enum import Enum
from typing import Dict, Any, List, Optional, Tuple

class DecisionType(str, Enum):
    CONFIRMED_BY_EVIDENCE = "CONFIRMED_BY_EVIDENCE"
    PROBABLE = "PROBABLE"
    POSSIBLE = "POSSIBLE"
    INCONCLUSIVE = "INCONCLUSIVE"
    NOT_VULNERABLE = "NOT_VULNERABLE"

class SeverityType(str, Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"
    INFO = "INFO"

class UncertaintyFlag(str, Enum):
    STATIC_EVIDENCE_ONLY = "STATIC_EVIDENCE_ONLY"
    PATCH_REQUIRES_VALIDATION = "PATCH_REQUIRES_VALIDATION"
    INCOMPLETE_CONTROL_FLOW = "INCOMPLETE_CONTROL_FLOW"
    DYNAMIC_EXECUTION_UNVERIFIED = "DYNAMIC_EXECUTION_UNVERIFIED"

class ArtifactRole(str, Enum):
    PRODUCTION_CODE = "PRODUCTION_CODE"
    TEST_CODE = "TEST_CODE"
    BUILD_CODE = "BUILD_CODE"
    CONFIGURATION = "CONFIGURATION"
    INFRASTRUCTURE = "INFRASTRUCTURE"
    DOCUMENTATION = "DOCUMENTATION"
    EXAMPLE_CODE = "EXAMPLE_CODE"
    GENERATED_CODE = "GENERATED_CODE"
    VENDOR_CODE = "VENDOR_CODE"
    UNKNOWN = "UNKNOWN"

class ManasOutputSchema:
    REQUIRED_ROOT_KEYS = [
        "repository_understanding",
        "analysis",
        "finding",
        "evidence",
        "root_cause",
        "security_impact",
        "security_invariant",
        "patch",
        "validation",
        "uncertainty"
    ]

    VALID_ARTIFACT_ROLES = [
        "PRODUCTION_CODE", "TEST_CODE", "BUILD_CODE", "CONFIGURATION",
        "INFRASTRUCTURE", "DOCUMENTATION", "EXAMPLE_CODE", "GENERATED_CODE",
        "VENDOR_CODE", "DEPENDENCY_METADATA", "STATIC_ASSET", "BINARY_ASSET", "UNKNOWN"
    ]

    VALID_DECISIONS = [
        "CONFIRMED_BY_EVIDENCE", "PROBABLE", "POSSIBLE", "INCONCLUSIVE", "NOT_VULNERABLE"
    ]

    VALID_REACHABILITY = [
        "REACHABLE", "CONDITIONALLY_REACHABLE", "UNREACHABLE", "UNKNOWN"
    ]

    @classmethod
    def validate(cls, data: Any) -> Tuple[bool, List[str]]:
        errors = []
        if not isinstance(data, dict):
            return False, ["Output must be a valid JSON dictionary."]

        # Check required keys
        for key in cls.REQUIRED_ROOT_KEYS:
            if key not in data:
                errors.append(f"Missing required root key: '{key}'")

        if errors:
            return False, errors

        # Validate finding object
        finding = data.get("finding", {})
        if not isinstance(finding, dict):
            errors.append("'finding' must be a dictionary.")
        else:
            if "is_vulnerable" not in finding or not isinstance(finding["is_vulnerable"], bool):
                errors.append("'finding.is_vulnerable' must be boolean.")
            if "cwe" not in finding or not isinstance(finding["cwe"], list):
                errors.append("'finding.cwe' must be a list of CWE identifiers.")
            if finding.get("decision") not in cls.VALID_DECISIONS:
                errors.append(f"'finding.decision' must be one of {cls.VALID_DECISIONS}")

        # Validate analysis object
        analysis = data.get("analysis", {})
        if not isinstance(analysis, dict):
            errors.append("'analysis' must be a dictionary.")
        else:
            role = analysis.get("artifact_role")
            if role and role not in cls.VALID_ARTIFACT_ROLES:
                errors.append(f"'analysis.artifact_role' '{role}' is not in valid roles.")
            reachability = analysis.get("reachability")
            if reachability and reachability not in cls.VALID_REACHABILITY:
                errors.append(f"'analysis.reachability' '{reachability}' is not valid.")

        # Validate patch object
        patch = data.get("patch", {})
        if not isinstance(patch, dict):
            errors.append("'patch' must be a dictionary.")

        # Validate validation object
        validation = data.get("validation", {})
        if not isinstance(validation, dict):
            errors.append("'validation' must be a dictionary.")

        return len(errors) == 0, errors

    @classmethod
    def create_empty(cls) -> Dict[str, Any]:
        return {
            "repository_understanding": {
                "application_type": "UNKNOWN",
                "languages": [],
                "frameworks": [],
                "security_boundaries": [],
                "attack_surfaces": []
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "UNKNOWN",
                "source": "UNKNOWN",
                "sink": "UNKNOWN",
                "data_flow": [],
                "security_controls": [],
                "reachability": "UNKNOWN",
                "attacker_control": "UNKNOWN",
                "security_property": "UNKNOWN"
            },
            "finding": {
                "is_vulnerable": False,
                "category": "NONE",
                "cwe": [],
                "severity": "LOW",
                "confidence": 0.0,
                "decision": "NOT_VULNERABLE"
            },
            "evidence": [],
            "root_cause": "",
            "security_impact": "",
            "security_invariant": "",
            "patch": {
                "strategy": "NONE",
                "recommended": False,
                "diff": "",
                "explanation": "",
                "alternatives": []
            },
            "validation": {
                "functional_tests": [],
                "security_tests": [],
                "negative_tests": [],
                "adversarial_tests": []
            },
            "uncertainty": []
        }
