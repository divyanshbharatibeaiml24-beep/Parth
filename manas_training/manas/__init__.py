"""MANAS — Universal Software Security Reasoning Model (training package).

Repository-agnostic security-reasoning training artifacts per the
KAVACH-TRINETRA X2 MANAS specification. This package contains NO
repository-specific rules, NO benchmark mappings, and NO keyword
classifiers — only schema definitions, task definitions, a synthetic
multi-language security-reasoning corpus generator, leakage controls,
curriculum stages, LoRA fine-tuning, and an evaluation harness.

Modules:
    schema      — record/finding/patch schemas (spec §26) and validation
    taxonomy    — vulnerability-class semantics (spec §6) and curriculum stages (§38)
    generators  — synthetic multi-language vuln/secure/hard-negative corpus
    build_dataset — dataset assembly, splits, leakage prevention (§33, §34)
    train       — LoRA fine-tuning entry point (§36)
    evaluate    — task metrics, error taxonomy, calibration (§40, §41)
    benchmark   — held-out benchmark harness (evaluator-side ground truth, §35)

Ground rules enforced throughout (spec §0, §35, §61):
  * No "if repository == NodeGoat" style special cases anywhere.
  * NodeGoat / WebGoat are consumed ONLY by the evaluator with ground truth;
    MANAS itself never sees benchmark identifiers or expected answers.
"""

__version__ = "0.1.0"

from .schema import SecurityAnalysis, Finding, PatchProposal  # noqa: F401
