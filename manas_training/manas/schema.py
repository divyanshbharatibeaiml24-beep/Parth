"""MANAS schemas (spec §26, §25, §63, §40).

The structured output schema below is the contract MANAS is fine-tuned to
produce. It deliberately separates *claims* from *evidence* and *uncertainty*
so the model can never present a bare assertion as proof.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field, asdict
from typing import Any, Dict, List, Optional

# ---------------------------------------------------------------------------
# Decision levels (spec §25). The model must pick exactly one.
# ---------------------------------------------------------------------------
DECISION_LEVELS = [
    "CONFIRMED_BY_EVIDENCE",
    "PROBABLE",
    "POSSIBLE",
    "INCONCLUSIVE",
    "NOT_VULNERABLE",
]

# Discipline markers (spec §63). Must appear verbatim where applicable.
EVIDENCE_MARKERS = {
    "static_only": "STATIC_EVIDENCE_ONLY",
    "patch_unvalidated": "PATCH_REQUIRES_VALIDATION",
}

# Reachability values (spec TASK H).
REACHABILITY = ["reachable", "conditionally_reachable", "unreachable", "unknown"]

# Repository roles (spec §32).
REPO_ROLES = [
    "PRODUCTION_CODE", "TEST_CODE", "DOCUMENTATION", "EXAMPLE_CODE",
    "GENERATED_CODE", "VENDOR_CODE", "BUILD_CODE", "CONFIGURATION",
    "INFRASTRUCTURE",
]

# Task IDs (spec §5, TASK A..Q).
TASK_IDS = [f"TASK_{c}" for c in "ABCDEFGHIJKLMNOPQ"]

TASK_DESCRIPTIONS: Dict[str, str] = {
    "TASK_A": "security_relevance: classify code as security-relevant / not security-relevant / uncertain",
    "TASK_B": "vulnerability_detection: vulnerable / not vulnerable / inconclusive",
    "TASK_C": "vulnerability_classification: class, CWE, severity, confidence",
    "TASK_D": "source_identification: attacker-controlled sources, origin, trust boundary",
    "TASK_E": "sink_identification: db/process/code/template/filesystem/network/deserialization/authz-sensitive sinks",
    "TASK_F": "data_flow_reasoning: source -> transformations -> validation/sanitization -> sink",
    "TASK_G": "control_analysis: do the controls actually prevent exploitation?",
    "TASK_H": "reachability_analysis: reachable / conditionally reachable / unreachable / unknown",
    "TASK_I": "security_impact: C/I/A, authn, authz, isolation, privacy, code execution",
    "TASK_J": "root_cause_analysis: underlying design/implementation defect (not the sink)",
    "TASK_K": "security_invariant_generation: what must always remain true",
    "TASK_L": "patch_generation: safe repair restoring the invariant",
    "TASK_M": "patch_comparison: compare candidate repairs, select best with reasons",
    "TASK_N": "test_generation: regression + security tests for a patch",
    "TASK_O": "adversarial_test_generation: tests that challenge the proposed fix",
    "TASK_P": "false_positive_rejection: explain why a suspicious pattern is safe/unsupported",
    "TASK_Q": "uncertainty_estimation: identify missing or ambiguous evidence",
}


# ---------------------------------------------------------------------------
# Structured analysis output (spec §26)
# ---------------------------------------------------------------------------
@dataclass
class RepositoryUnderstanding:
    application_type: str = ""
    languages: List[str] = field(default_factory=list)
    frameworks: List[str] = field(default_factory=list)
    security_boundaries: List[str] = field(default_factory=list)
    attack_surfaces: List[str] = field(default_factory=list)


@dataclass
class Analysis:
    artifact_role: str = ""
    entry_point: str = ""
    source: str = ""
    sink: str = ""
    data_flow: List[str] = field(default_factory=list)
    security_controls: List[str] = field(default_factory=list)
    reachability: str = "unknown"
    attacker_control: str = ""
    security_property: str = ""


@dataclass
class Finding:
    is_vulnerable: bool = False
    category: str = ""
    cwe: List[str] = field(default_factory=list)
    severity: str = ""          # informational | low | medium | high | critical
    confidence: float = 0.0     # 0.0..1.0
    decision: str = "INCONCLUSIVE"  # one of DECISION_LEVELS


@dataclass
class Patch:
    strategy: str = ""
    recommended: bool = True
    diff: str = ""
    explanation: str = ""
    alternatives: List[Dict[str, Any]] = field(default_factory=list)


@dataclass
class Validation:
    functional_tests: List[str] = field(default_factory=list)
    security_tests: List[str] = field(default_factory=list)
    negative_tests: List[str] = field(default_factory=list)
    adversarial_tests: List[str] = field(default_factory=list)


@dataclass
class SecurityAnalysis:
    """Full MANAS output contract (spec §26)."""
    repository_understanding: RepositoryUnderstanding = field(default_factory=RepositoryUnderstanding)
    analysis: Analysis = field(default_factory=Analysis)
    finding: Finding = field(default_factory=Finding)
    evidence: List[str] = field(default_factory=list)
    root_cause: str = ""
    security_impact: str = ""
    security_invariant: str = ""
    patch: Patch = field(default_factory=Patch)
    validation: Validation = field(default_factory=Validation)
    uncertainty: List[str] = field(default_factory=list)

    def to_json(self) -> str:
        return json.dumps(asdict(self), indent=2, ensure_ascii=False)

    # -- validation --------------------------------------------------------
    def validate(self) -> List[str]:
        """Return a list of contract violations (empty list = valid)."""
        errors: List[str] = []
        f = self.finding
        if f.decision not in DECISION_LEVELS:
            errors.append(f"finding.decision '{f.decision}' not in {DECISION_LEVELS}")
        if not 0.0 <= f.confidence <= 1.0:
            errors.append(f"finding.confidence {f.confidence} outside [0,1]")
        if self.analysis.reachability not in REACHABILITY:
            errors.append(f"analysis.reachability '{self.analysis.reachability}' not in {REACHABILITY}")
        if f.is_vulnerable and not self.root_cause:
            errors.append("vulnerable finding requires root_cause")
        if f.is_vulnerable and not self.security_invariant:
            errors.append("vulnerable finding requires security_invariant")
        if f.is_vulnerable and not self.evidence:
            errors.append("vulnerable finding requires evidence entries")
        # Decision consistency (§25 discipline)
        if f.decision == "NOT_VULNERABLE" and f.is_vulnerable:
            errors.append("decision NOT_VULNERABLE contradicts is_vulnerable=true")
        if f.decision == "INCONCLUSIVE" and not self.uncertainty:
            errors.append("INCONCLUSIVE requires uncertainty entries naming missing evidence")
        if f.decision == "CONFIRMED_BY_EVIDENCE" and not self.evidence:
            errors.append("CONFIRMED_BY_EVIDENCE requires evidence")
        # §63: static analysis alone must never be presented as runtime proof
        if f.decision == "CONFIRMED_BY_EVIDENCE":
            joined = " ".join(self.evidence).lower()
            if "runtime" not in joined and EVIDENCE_MARKERS["static_only"] not in joined \
                    and not any("runtime confirmation" in e.lower() for e in self.uncertainty):
                errors.append(
                    "CONFIRMED_BY_EVIDENCE must acknowledge runtime confirmation "
                    f"requirement or carry marker {EVIDENCE_MARKERS['static_only']}"
                )
        # §42: an unvalidated patch must carry the marker
        if self.patch.diff and EVIDENCE_MARKERS["patch_unvalidated"] not in \
                (self.patch.explanation + " " + " ".join(self.uncertainty)):
            errors.append(
                f"patch present but marker {EVIDENCE_MARKERS['patch_unvalidated']} missing "
                "from patch.explanation or uncertainty"
            )
        return errors


def parse_analysis_json(text: str) -> Optional[SecurityAnalysis]:
    """Best-effort parse of model output into SecurityAnalysis.

    Returns None when the text is not valid JSON of the expected shape.
    Tolerates fenced code blocks around the JSON.
    """
    m = re.search(r"```(?:json)?\s*(\{.*\})\s*```", text, re.DOTALL)
    candidate = m.group(1) if m else text
    start = candidate.find("{")
    end = candidate.rfind("}")
    if start == -1 or end <= start:
        return None
    try:
        raw = json.loads(candidate[start:end + 1])
    except json.JSONDecodeError:
        return None
    if not isinstance(raw, dict):
        return None
    try:
        ru = raw.get("repository_understanding", {}) or {}
        an = raw.get("analysis", {}) or {}
        fd = raw.get("finding", {}) or {}
        pa = raw.get("patch", {}) or {}
        va = raw.get("validation", {}) or {}
        return SecurityAnalysis(
            repository_understanding=RepositoryUnderstanding(**{
                k: ru.get(k, getattr(RepositoryUnderstanding(), k))
                for k in RepositoryUnderstanding.__dataclass_fields__}),
            analysis=Analysis(**{k: an.get(k, getattr(Analysis(), k))
                                 for k in Analysis.__dataclass_fields__}),
            finding=Finding(**{k: fd.get(k, getattr(Finding(), k))
                               for k in Finding.__dataclass_fields__}),
            evidence=list(raw.get("evidence", [])),
            root_cause=raw.get("root_cause", ""),
            security_impact=raw.get("security_impact", ""),
            security_invariant=raw.get("security_invariant", ""),
            patch=Patch(**{k: pa.get(k, getattr(Patch(), k))
                           for k in Patch.__dataclass_fields__}),
            validation=Validation(**{k: va.get(k, getattr(Validation(), k))
                                     for k in Validation.__dataclass_fields__}),
            uncertainty=list(raw.get("uncertainty", [])),
        )
    except (TypeError, ValueError):
        return None


# ---------------------------------------------------------------------------
# Training record schema
# ---------------------------------------------------------------------------
# Balance labels (spec §33): the dataset must contain substantial mass in
# every one of these buckets, not just "vulnerable".
BALANCE_LABELS = [
    "vulnerable", "secure", "hard_negative", "false_positive_case", "inconclusive",
]


@dataclass
class TrainingRecord:
    """One supervised example for one MANAS task."""
    example_id: str
    task: str                       # TASK_A..TASK_Q (§5)
    stage: str                      # curriculum stage name (§38)
    language: str
    framework: str
    context_level: int              # 1..5 (§4)
    repo_role: str                  # §32
    balance_label: str              # §33
    family_id: str                  # leakage-prevention group key (§34)
    system_prompt: str
    user_prompt: str
    completion: str                 # target output (usually strict JSON)
    vulnerability_class: str = ""
    cwe: List[str] = field(default_factory=list)
    difficulty: int = 1             # 1 easy .. 3 hard
    notes: str = ""

    def validate(self) -> List[str]:
        errors = []
        if self.task not in TASK_IDS:
            errors.append(f"unknown task {self.task}")
        if self.balance_label not in BALANCE_LABELS:
            errors.append(f"unknown balance_label {self.balance_label}")
        if self.repo_role not in REPO_ROLES:
            errors.append(f"unknown repo_role {self.repo_role}")
        if not 1 <= self.context_level <= 5:
            errors.append(f"context_level {self.context_level} outside 1..5")
        if not self.family_id:
            errors.append("family_id required for leakage prevention (§34)")
        if not self.completion.strip():
            errors.append("empty completion")
        return errors
