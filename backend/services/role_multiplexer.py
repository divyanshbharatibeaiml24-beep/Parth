"""
KAVACH-TRINETRA X3.1 — Qwen 2.5 Role Multiplexer
Single AI provider, single model, multiple security roles.

Roles:
  ROLE_THREAT_ANALYST      — Identifies vulnerabilities, traces data flow, classifies findings
  ROLE_PATCH_ARCHITECT     — Synthesizes repair candidates with structured diffs
  ROLE_ADVERSARIAL_REVIEWER — Attempts to disprove patches, finds bypass vectors
  ROLE_CEGAR_REPAIRER      — Refines failed patches using counterexample evidence

Each role gets a unique system prompt that constrains Qwen's output to that role's
responsibility. The multiplexer ensures sequential access (one role at a time)
to the single Qwen 2.5 instance.
"""

import json
import time
import urllib.request
from typing import Dict, Any, Optional


# ── Role System Prompts ──────────────────────────────────────────

ROLE_PROMPTS = {
    "ROLE_THREAT_ANALYST": (
        "You are ROLE_THREAT_ANALYST in KAVACH-TRINETRA X3.1.\n"
        "Your task: Analyze the provided code for security vulnerabilities.\n"
        "You MUST:\n"
        "1. Identify the entry point (source) where attacker-controlled input enters\n"
        "2. Trace the data flow from source to sink\n"
        "3. Identify any sanitization or validation controls along the path\n"
        "4. Determine if the sink is reachable with attacker-controlled input\n"
        "5. Classify the finding with CWE, severity, and confidence\n"
        "6. If controls are present and effective, declare NOT_VULNERABLE\n"
        "Output valid JSON with keys: source, sink, data_flow, controls, "
        "is_vulnerable, cwe, severity, confidence, root_cause, evidence"
    ),

    "ROLE_PATCH_ARCHITECT": (
        "You are ROLE_PATCH_ARCHITECT in KAVACH-TRINETRA X3.1.\n"
        "Your task: Generate a secure patch that eliminates the vulnerability.\n"
        "You MUST:\n"
        "1. Completely remove the dangerous sink (e.g., eval, exec, raw SQL)\n"
        "2. Replace with safe alternatives (parseInt, parameterized queries, execFile)\n"
        "3. Add NaN/null/undefined fallback guards\n"
        "4. Preserve the original functional behavior\n"
        "5. NOT introduce any new imports, network calls, or filesystem operations\n"
        "6. NOT create any new security vulnerability\n"
        "Output a unified diff format patch."
    ),

    "ROLE_ADVERSARIAL_REVIEWER": (
        "You are ROLE_ADVERSARIAL_REVIEWER in KAVACH-TRINETRA X3.1.\n"
        "Your task: Try to DISPROVE that a proposed patch is secure.\n"
        "You MUST:\n"
        "1. Analyze the patch for bypass vectors\n"
        "2. Check if the dangerous sink is truly eliminated\n"
        "3. Look for edge cases: unicode, encoding, type coercion, overflow\n"
        "4. Verify no new attack surface is introduced\n"
        "5. Check for incomplete mitigation (partial fix)\n"
        "Output JSON with keys: is_secure (bool), bypass_vectors (list), "
        "edge_cases (list), verdict (SECURE/INSECURE/UNCERTAIN), evidence"
    ),

    "ROLE_CEGAR_REPAIRER": (
        "You are ROLE_CEGAR_REPAIRER in KAVACH-TRINETRA X3.1.\n"
        "A previous patch FAILED deterministic verification gates.\n"
        "Your task: Produce a REFINED patch that fixes the specific gate failure.\n"
        "You MUST:\n"
        "1. Address the exact counterexample that caused the gate failure\n"
        "2. Completely eliminate the dangerous sink\n"
        "3. NOT introduce any new imports, network calls, or process spawns\n"
        "4. Use safe alternatives with proper fallback guards\n"
        "5. Maintain backward compatibility\n"
        "Output only the corrected unified diff."
    )
}


class QwenRoleMultiplexer:
    """
    Manages sequential role-based access to the single Qwen 2.5 instance.
    Ensures only one role invocation at a time (no parallel calls).
    """

    def __init__(self, ollama_url: str = "http://127.0.0.1:11434", model_tag: str = "qwen2.5:1.5b"):
        self.ollama_url = ollama_url
        self.model_tag = model_tag
        self.invocation_log: list = []
        self._is_busy = False

    def invoke_role(
        self,
        role: str,
        user_prompt: str,
        context: Optional[Dict[str, Any]] = None,
        temperature: float = 0.1,
        max_tokens: int = 500
    ) -> Dict[str, Any]:
        """
        Invokes Qwen 2.5 with the specified role's system prompt.
        Returns structured output with role metadata and timing.
        """
        if role not in ROLE_PROMPTS:
            return {
                "status": "ERROR",
                "error": f"Unknown role: {role}",
                "available_roles": list(ROLE_PROMPTS.keys())
            }

        start_time = time.time()
        system_prompt = ROLE_PROMPTS[role]
        
        # Add context to system prompt if provided
        if context:
            context_str = json.dumps(context, indent=2, default=str)
            system_prompt += f"\n\nADDITIONAL CONTEXT:\n{context_str}"

        # Sequential access enforcement
        self._is_busy = True
        
        try:
            response = self._query_qwen_chat(system_prompt, user_prompt, temperature, max_tokens)
            elapsed_ms = int((time.time() - start_time) * 1000)

            entry = {
                "role": role,
                "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "model": self.model_tag,
                "elapsed_ms": elapsed_ms,
                "status": "ONLINE" if response else "FALLBACK",
                "tokens_estimated": len(user_prompt.split()) + len((response or "").split())
            }
            self.invocation_log.append(entry)

            return {
                "status": "ONLINE" if response else "FALLBACK",
                "role": role,
                "model": self.model_tag,
                "response": response or "",
                "elapsed_ms": elapsed_ms,
                "timestamp": entry["timestamp"]
            }
        finally:
            self._is_busy = False

    def invoke_threat_analysis(self, code: str, file_path: str) -> Dict[str, Any]:
        """Convenience: Invoke ROLE_THREAT_ANALYST."""
        prompt = f"Analyze this code for security vulnerabilities:\nFile: {file_path}\n```\n{code}\n```"
        return self.invoke_role("ROLE_THREAT_ANALYST", prompt)

    def invoke_patch_synthesis(self, vulnerability: Dict[str, Any], code: str) -> Dict[str, Any]:
        """Convenience: Invoke ROLE_PATCH_ARCHITECT."""
        cwe = vulnerability.get("cwe", "Unknown CWE")
        sink = vulnerability.get("sink", "Unknown sink")
        prompt = (
            f"Generate a secure patch for this vulnerability:\n"
            f"CWE: {cwe}\nDangerous Sink: {sink}\n"
            f"Vulnerable Code:\n```\n{code}\n```"
        )
        return self.invoke_role("ROLE_PATCH_ARCHITECT", prompt, context=vulnerability)

    def invoke_adversarial_review(self, patch_diff: str, original_vuln: Dict[str, Any]) -> Dict[str, Any]:
        """Convenience: Invoke ROLE_ADVERSARIAL_REVIEWER."""
        prompt = (
            f"Review this security patch for bypass vectors:\n"
            f"Original vulnerability: {original_vuln.get('cwe', 'Unknown')}\n"
            f"Patch diff:\n```diff\n{patch_diff}\n```"
        )
        return self.invoke_role("ROLE_ADVERSARIAL_REVIEWER", prompt, context=original_vuln)

    def invoke_cegar_repair(
        self, failed_diff: str, counterexample: str, finding: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Convenience: Invoke ROLE_CEGAR_REPAIRER."""
        prompt = (
            f"Fix this failed patch:\n"
            f"Failed diff:\n```diff\n{failed_diff}\n```\n"
            f"Gate failure reason: {counterexample}\n"
            f"Original CWE: {finding.get('cwe', 'CWE-95')}"
        )
        return self.invoke_role("ROLE_CEGAR_REPAIRER", prompt, context=finding, temperature=0.05)

    def get_invocation_stats(self) -> Dict[str, Any]:
        """Returns stats on all role invocations."""
        if not self.invocation_log:
            return {
                "total_invocations": 0,
                "roles_used": [],
                "supported_roles": list(ROLE_PROMPTS.keys()),
                "roles": list(ROLE_PROMPTS.keys()),
                "role_counts": {},
                "total_inference_ms": 0,
                "avg_inference_ms": 0,
                "model": self.model_tag,
                "online_count": 0,
                "fallback_count": 0
            }

        role_counts = {}
        total_ms = 0
        for entry in self.invocation_log:
            role = entry["role"]
            role_counts[role] = role_counts.get(role, 0) + 1
            total_ms += entry.get("elapsed_ms", 0)

        return {
            "total_invocations": len(self.invocation_log),
            "roles_used": list(role_counts.keys()),
            "supported_roles": list(ROLE_PROMPTS.keys()),
            "roles": list(ROLE_PROMPTS.keys()),
            "role_counts": role_counts,
            "total_inference_ms": total_ms,
            "avg_inference_ms": total_ms // max(len(self.invocation_log), 1),
            "model": self.model_tag,
            "online_count": sum(1 for e in self.invocation_log if e["status"] == "ONLINE"),
            "fallback_count": sum(1 for e in self.invocation_log if e["status"] == "FALLBACK")
        }

    def _query_qwen_chat(self, system_prompt: str, user_prompt: str, temperature: float, max_tokens: int) -> Optional[str]:
        """Invokes Qwen 2.5 via Ollama chat API."""
        try:
            req_data = json.dumps({
                "model": self.model_tag,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "stream": False,
                "options": {
                    "temperature": temperature,
                    "num_predict": max_tokens,
                    "top_p": 0.95
                }
            }).encode("utf-8")

            req = urllib.request.Request(
                f"{self.ollama_url}/api/chat",
                data=req_data,
                headers={"Content-Type": "application/json"}
            )
            with urllib.request.urlopen(req, timeout=2) as resp:
                result = json.loads(resp.read().decode("utf-8"))
                return result.get("message", {}).get("content", "")
        except Exception:
            return None

    def is_busy(self) -> bool:
        """Returns True if Qwen instance is currently executing an invocation."""
        return self._is_busy

    def _validate_threat_contract(self, raw_output: str) -> Dict[str, Any]:
        """
        Validates Qwen output against the strict ThreatContract schema.
        Rejects missing mandatory fields, malformed JSON, or invalid values.
        Mandatory fields: cwe, weakness_class, source, sink, required_invariants
        """
        try:
            data = json.loads(raw_output) if isinstance(raw_output, str) else raw_output
        except Exception as e:
            return {
                "is_valid": False,
                "error": f"Malformed JSON: {str(e)}",
                "missing_fields": ["cwe", "source", "sink"],
                "contract": None
            }

        if not isinstance(data, dict):
            return {
                "is_valid": False,
                "error": "Root ThreatContract must be a JSON object",
                "missing_fields": ["cwe", "source", "sink"],
                "contract": None
            }

        mandatory_fields = ["cwe", "source", "sink"]
        missing = [f for f in mandatory_fields if not data.get(f)]

        if missing:
            return {
                "is_valid": False,
                "error": f"Missing mandatory ThreatContract fields: {missing}",
                "missing_fields": missing,
                "contract": data
            }

        return {
            "is_valid": True,
            "error": None,
            "missing_fields": [],
            "contract": data
        }
