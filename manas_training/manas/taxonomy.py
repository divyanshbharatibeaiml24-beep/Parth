"""Vulnerability taxonomy semantics (spec §6), cross-language concept map
(spec §15), and curriculum stages (spec §38).

Everything here is expressed as *security properties*, not repository names,
filenames, or API names. The cross-language map teaches that equivalent
concepts (process execution, database query execution, ...) share semantics
across ecosystems.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, List


@dataclass(frozen=True)
class VulnClass:
    key: str
    cwe: List[str]
    security_property: str          # the invariant the class violates
    typical_sink_concept: str       # concept-level sink (§15), not an API name
    impact: List[str]
    typical_source_concept: str = "attacker-controlled external input"
    needs_auth: bool = False        # whether an authenticated principal is usual
    business_logic: bool = False    # exploitable without any dangerous API (§10)


VULN_CLASSES: Dict[str, VulnClass] = {
    "sql_injection": VulnClass(
        key="sql_injection", cwe=["CWE-89"],
        security_property="User-controlled values must never alter SQL syntax or structure.",
        typical_sink_concept="DATABASE_QUERY_EXECUTION",
        impact=["confidentiality", "integrity"],
    ),
    "nosql_injection": VulnClass(
        key="nosql_injection", cwe=["CWE-943"],
        security_property="User-controlled values must never alter query operators or document structure.",
        typical_sink_concept="DATABASE_QUERY_EXECUTION",
        impact=["confidentiality", "integrity", "authentication"],
    ),
    "os_command_injection": VulnClass(
        key="os_command_injection", cwe=["CWE-78"],
        security_property="User input must never determine the structure or arguments of an executed OS command.",
        typical_sink_concept="PROCESS_EXECUTION",
        impact=["code_execution", "integrity"],
    ),
    "code_injection": VulnClass(
        key="code_injection", cwe=["CWE-94", "CWE-95"],
        security_property="Untrusted data must never be evaluated or compiled as code.",
        typical_sink_concept="DYNAMIC_CODE_EVALUATION",
        impact=["code_execution", "integrity"],
    ),
    "template_injection": VulnClass(
        key="template_injection", cwe=["CWE-1336"],
        security_property="Untrusted data must never be rendered as template syntax in an engine that evaluates expressions.",
        typical_sink_concept="TEMPLATE_RENDERING",
        impact=["code_execution", "confidentiality"],
    ),
    "xss": VulnClass(
        key="xss", cwe=["CWE-79"],
        security_property="Untrusted data must not execute as script or alter markup semantics in a rendering context.",
        typical_sink_concept="BROWSER_HTML_RENDERING",
        impact=["confidentiality", "integrity"],
    ),
    "path_traversal": VulnClass(
        key="path_traversal", cwe=["CWE-22"],
        security_property="User-controlled paths must resolve inside an explicitly authorized root after canonicalization.",
        typical_sink_concept="FILESYSTEM_ACCESS",
        impact=["confidentiality", "integrity"],
    ),
    "arbitrary_file_read": VulnClass(
        key="arbitrary_file_read", cwe=["CWE-22", "CWE-73"],
        security_property="User-controlled paths must not select files outside the intended resource set.",
        typical_sink_concept="FILESYSTEM_ACCESS",
        impact=["confidentiality"],
    ),
    "unsafe_file_upload": VulnClass(
        key="unsafe_file_upload", cwe=["CWE-434"],
        security_property="Uploaded content must not become executable or overwrite protected resources.",
        typical_sink_concept="FILESYSTEM_WRITE",
        impact=["code_execution", "integrity"],
    ),
    "ssrf": VulnClass(
        key="ssrf", cwe=["CWE-918"],
        security_property="User-controlled URLs must not enable requests to unauthorized network destinations.",
        typical_sink_concept="OUTBOUND_HTTP_REQUEST",
        impact=["confidentiality", "integrity"],
    ),
    "open_redirect": VulnClass(
        key="open_redirect", cwe=["CWE-601"],
        security_property="Redirect targets must be constrained to trusted destinations.",
        typical_sink_concept="HTTP_REDIRECT",
        impact=["confidentiality"],
    ),
    "unsafe_deserialization": VulnClass(
        key="unsafe_deserialization", cwe=["CWE-502"],
        security_property="Untrusted serialized data must not instantiate attacker-chosen executable behavior.",
        typical_sink_concept="DESERIALIZATION",
        impact=["code_execution", "integrity"],
    ),
    "ldap_injection": VulnClass(
        key="ldap_injection", cwe=["CWE-90"],
        security_property="User-controlled values must never alter LDAP filter or DN structure.",
        typical_sink_concept="DIRECTORY_QUERY",
        impact=["authentication", "confidentiality"],
    ),
    "xpath_injection": VulnClass(
        key="xpath_injection", cwe=["CWE-643"],
        security_property="User-controlled values must never alter XPath expression structure.",
        typical_sink_concept="XML_QUERY",
        impact=["confidentiality", "authentication"],
    ),
    "auth_bypass": VulnClass(
        key="auth_bypass", cwe=["CWE-287", "CWE-306"],
        security_property="Authentication state must never be accepted without cryptographic and procedural verification.",
        typical_sink_concept="SESSION_DECISION",
        impact=["authentication"],
    ),
    "idor": VulnClass(
        key="idor", cwe=["CWE-639"],
        security_property="A principal must not access resources outside its authorization scope, regardless of identifier knowledge.",
        typical_sink_concept="RESOURCE_ACCESS_DECISION",
        impact=["confidentiality", "integrity"],
        needs_auth=True,
    ),
    "missing_authorization": VulnClass(
        key="missing_authorization", cwe=["CWE-862"],
        security_property="Every protected action must enforce authorization for the acting principal.",
        typical_sink_concept="RESOURCE_ACCESS_DECISION",
        impact=["authorization"],
        needs_auth=True,
    ),
    "tenant_isolation_failure": VulnClass(
        key="tenant_isolation_failure", cwe=["CWE-283"],
        security_property="Data access must be constrained to the acting tenant's scope.",
        typical_sink_concept="RESOURCE_ACCESS_DECISION",
        impact=["confidentiality", "isolation"],
        needs_auth=True,
    ),
    "privilege_escalation": VulnClass(
        key="privilege_escalation", cwe=["CWE-269"],
        security_property="A principal's privileges must change only through verified, authorized transitions.",
        typical_sink_concept="PRIVILEGE_TRANSITION",
        impact=["authorization"],
        needs_auth=True,
    ),
    "csrf": VulnClass(
        key="csrf", cwe=["CWE-352"],
        security_property="State-changing requests must prove they originate from the authenticated user's own session intent.",
        typical_sink_concept="STATE_CHANGING_ENDPOINT",
        impact=["integrity", "authorization"],
        needs_auth=True,
    ),
    "session_fixation": VulnClass(
        key="session_fixation", cwe=["CWE-384"],
        security_property="Session identifiers must be regenerated at every authentication-state transition.",
        typical_sink_concept="SESSION_CREATION",
        impact=["authentication"],
    ),
    "weak_cryptography": VulnClass(
        key="weak_cryptography", cwe=["CWE-327", "CWE-328"],
        security_property="Security-relevant data must be protected with modern, correctly-parameterized primitives.",
        typical_sink_concept="CRYPTOGRAPHIC_OPERATION",
        impact=["confidentiality"],
    ),
    "weak_randomness": VulnClass(
        key="weak_randomness", cwe=["CWE-338"],
        security_property="Security-relevant values (tokens, secrets, IDs with safety impact) must use CSPRNG sources.",
        typical_sink_concept="TOKEN_GENERATION",
        impact=["authentication", "confidentiality"],
    ),
    "insecure_password_storage": VulnClass(
        key="insecure_password_storage", cwe=["CWE-916", "CWE-256"],
        security_property="Passwords must be stored only as salted, memory-hard adaptive hashes.",
        typical_sink_concept="CREDENTIAL_STORAGE",
        impact=["confidentiality", "authentication"],
    ),
    "hardcoded_secret": VulnClass(
        key="hardcoded_secret", cwe=["CWE-798"],
        security_property="Secrets must never be embedded in source or configuration committed to the repository.",
        typical_sink_concept="CREDENTIAL_STORAGE",
        impact=["confidentiality"],
    ),
    "security_misconfiguration": VulnClass(
        key="security_misconfiguration", cwe=["CWE-16"],
        security_property="Deployed configuration must not weaken security controls below the application's requirements.",
        typical_sink_concept="RUNTIME_CONFIGURATION",
        impact=["confidentiality", "integrity", "availability"],
    ),
    "insecure_cors": VulnClass(
        key="insecure_cors", cwe=["CWE-942"],
        security_property="Cross-origin access must be granted only to explicitly trusted origins.",
        typical_sink_concept="CROSS_ORIGIN_POLICY",
        impact=["confidentiality"],
    ),
    "tls_validation_disabled": VulnClass(
        key="tls_validation_disabled", cwe=["CWE-295"],
        security_property="Certificate validation must never be disabled for security-relevant connections.",
        typical_sink_concept="OUTBOUND_TLS_CONNECTION",
        impact=["confidentiality", "integrity"],
    ),
    "debug_mode_exposure": VulnClass(
        key="debug_mode_exposure", cwe=["CWE-489", "CWE-209"],
        security_property="Debug and diagnostic facilities must never be exposed to untrusted actors in production.",
        typical_sink_concept="RUNTIME_CONFIGURATION",
        impact=["confidentiality"],
    ),
    "information_exposure": VulnClass(
        key="information_exposure", cwe=["CWE-200"],
        security_property="Responses must not disclose secrets, internals, or data beyond the actor's authorization.",
        typical_sink_concept="RESPONSE_CONSTRUCTION",
        impact=["confidentiality"],
    ),
    "race_condition": VulnClass(
        key="race_condition", cwe=["CWE-362"],
        security_property="Security-relevant check-then-act sequences must be atomic.",
        typical_sink_concept="SHARED_STATE_MUTATION",
        impact=["integrity", "authorization"],
        business_logic=True,
    ),
    "business_logic_flaw": VulnClass(
        key="business_logic_flaw", cwe=["CWE-840"],
        security_property="Business state transitions must enforce their preconditions, sequence, and authorization.",
        typical_sink_concept="STATE_TRANSITION",
        impact=["integrity", "authorization"],
        business_logic=True,
    ),
    "workflow_bypass": VulnClass(
        key="workflow_bypass", cwe=["CWE-840"],
        security_property="Required workflow steps must not be skippable by input manipulation.",
        typical_sink_concept="STATE_TRANSITION",
        impact=["authorization", "integrity"],
        business_logic=True,
    ),
    "unsafe_dependency": VulnClass(
        key="unsafe_dependency", cwe=["CWE-1104", "CWE-1357"],
        security_property="Dependency versions must not include known-vulnerable, reachable functionality.",
        typical_sink_concept="DEPENDENCY_RESOLUTION",
        impact=["code_execution", "confidentiality"],
    ),
    "xxe": VulnClass(
        key="xxe", cwe=["CWE-611"],
        security_property="XML parsers processing untrusted input must not resolve external entities.",
        typical_sink_concept="XML_PARSING",
        impact=["confidentiality", "availability"],
    ),
    "insecure_defaults": VulnClass(
        key="insecure_defaults", cwe=["CWE-1188"],
        security_property="Insecure settings must never be the default state of shipped functionality.",
        typical_sink_concept="RUNTIME_CONFIGURATION",
        impact=["confidentiality", "integrity"],
    ),
}


# ---------------------------------------------------------------------------
# Cross-language semantic transfer (spec §15): many surface APIs, few concepts
# ---------------------------------------------------------------------------
CONCEPT_TO_APIS: Dict[str, Dict[str, List[str]]] = {
    "PROCESS_EXECUTION": {
        "java": ["Runtime.getRuntime().exec", "ProcessBuilder"],
        "python": ["subprocess.run", "subprocess.Popen", "os.system", "os.popen"],
        "javascript": ["child_process.exec", "child_process.spawn", "child_process.execSync"],
        "go": ["exec.Command", "exec.CommandContext"],
        "c": ["system(", "popen(", "execv("],
        "cpp": ["system(", "_popen("],
        "csharp": ["Process.Start"],
        "ruby": ["system(", "IO.popen", "backticks"],
        "php": ["shell_exec", "exec(", "proc_open", "passthru"],
    },
    "DATABASE_QUERY_EXECUTION": {
        "java": ["Statement.execute", "createQuery", "PreparedStatement"],
        "python": ["cursor.execute", "session.execute"],
        "javascript": ["collection.find", "query(", "pool.query"],
        "go": ["db.Query", "db.Exec"],
        "csharp": ["SqlCommand", "CommandText"],
        "ruby": ["where(", "find_by_sql"],
        "php": ["mysqli_query", "PDO::query"],
    },
    "DYNAMIC_CODE_EVALUATION": {
        "java": ["ScriptEngine.eval"],
        "python": ["eval(", "exec("],
        "javascript": ["eval(", "Function(", "vm.runInContext"],
        "go": [],  # no native eval; reflect-based patterns
        "csharp": ["CSharpCodeProvider", "Roslyn CompileAssembly"],
        "php": ["eval("],
        "ruby": ["eval(", "instance_eval"],
    },
    "OUTBOUND_HTTP_REQUEST": {
        "java": ["HttpURLConnection", "RestTemplate", "HttpClient"],
        "python": ["requests.get", "urllib.request.urlopen", "httpx.get"],
        "javascript": ["fetch(", "axios(", "http.get"],
        "go": ["http.Get", "http.NewRequest"],
        "csharp": ["HttpClient.GetAsync", "WebRequest"],
        "ruby": ["Net::HTTP.get"],
        "php": ["curl_exec", "file_get_contents"],
    },
    "DESERIALIZATION": {
        "java": ["ObjectInputStream.readObject", "XMLDecoder"],
        "python": ["pickle.loads", "yaml.load", "marshal.loads"],
        "javascript": ["JSON.parse (safe)", "node-serialize unserialize"],
        "csharp": ["BinaryFormatter.Deserialize", "JsonConvert (config-dependent)"],
        "ruby": ["Marshal.load", "YAML.load"],
        "php": ["unserialize("],
    },
    "FILESYSTEM_ACCESS": {
        "java": ["new File(", "Files.readAllBytes", "FileInputStream"],
        "python": ["open(", "os.path.join", "shutil"],
        "javascript": ["fs.readFile", "fs.createReadStream", "path.join"],
        "go": ["os.Open", "ioutil.ReadFile", "os.ReadFile"],
        "csharp": ["File.ReadAllText", "FileStream"],
        "ruby": ["File.read", "File.open"],
        "php": ["fopen", "file_get_contents", "include"],
    },
    "BROWSER_HTML_RENDERING": {
        "java": ["JEditorPane.setText", "response.getWriter().println"],
        "python": ["Markup(", "render_template_string", "innerHTML-equivalents"],
        "javascript": ["innerHTML", "dangerouslySetInnerHTML", "document.write"],
        "go": ["template.HTML(", "html/template (auto-escapes)"],
        "csharp": ["HtmlString(", "Response.Write"],
        "ruby": ["html_safe", "raw "],
        "php": ["echo ", "print "],
    },
    "SESSION_DECISION": {
        "java": ["request.getSession", "SecurityContext"],
        "python": ["session[", "request.user"],
        "javascript": ["req.session", "req.isAuthenticated"],
        "go": ["session.Get", "context.Value"],
        "csharp": ["HttpContext.User", "Session["],
        "ruby": ["session["],
        "php": ["$_SESSION"],
    },
}

# Concept-level sink inventory (spec TASK E).
SINK_CONCEPTS = list(CONCEPT_TO_APIS.keys()) + [
    "TEMPLATE_RENDERING", "FILESYSTEM_WRITE", "HTTP_REDIRECT",
    "DIRECTORY_QUERY", "XML_QUERY", "XML_PARSING", "RESOURCE_ACCESS_DECISION",
    "PRIVILEGE_TRANSITION", "STATE_CHANGING_ENDPOINT", "SESSION_CREATION",
    "CRYPTOGRAPHIC_OPERATION", "TOKEN_GENERATION", "CREDENTIAL_STORAGE",
    "RUNTIME_CONFIGURATION", "CROSS_ORIGIN_POLICY", "OUTBOUND_TLS_CONNECTION",
    "RESPONSE_CONSTRUCTION", "SHARED_STATE_MUTATION", "STATE_TRANSITION",
    "DEPENDENCY_RESOLUTION", "ARCHIVE_EXTRACTION",
]

# ---------------------------------------------------------------------------
# Curriculum stages (spec §38)
# ---------------------------------------------------------------------------
CURRICULUM_STAGES: List[Dict] = [
    {"stage": 1,  "name": "code-understanding",        "tasks": ["TASK_A"],                         "skill": "read code, identify roles/roles of artifacts"},
    {"stage": 2,  "name": "source-sink-semantics",    "tasks": ["TASK_D", "TASK_E"],               "skill": "map attacker sources and security-sensitive sinks as concepts"},
    {"stage": 3,  "name": "dataflow-reasoning",       "tasks": ["TASK_F", "TASK_H"],               "skill": "trace propagation, transformations, sanitization"},
    {"stage": 4,  "name": "security-controls",        "tasks": ["TASK_G"],                         "skill": "judge whether controls actually neutralize the flow"},
    {"stage": 5,  "name": "classification",           "tasks": ["TASK_B", "TASK_C"],               "skill": "decide vulnerability, class, CWE, severity, confidence"},
    {"stage": 6,  "name": "false-positive-rejection", "tasks": ["TASK_P", "TASK_Q"],               "skill": "distinguish dangerous syntax from actual weakness; state missing evidence"},
    {"stage": 7,  "name": "authn-authz-reasoning",    "tasks": ["TASK_B", "TASK_I"],               "skill": "object-level authorization, ownership, tenant scope; real authn behavior"},
    {"stage": 8,  "name": "config-dependency",        "tasks": ["TASK_B", "TASK_C"],               "skill": "configuration applicability and dependency reachability"},
    {"stage": 9,  "name": "root-cause",               "tasks": ["TASK_J"],                         "skill": "separate symptom/sink from root cause"},
    {"stage": 10, "name": "invariants",               "tasks": ["TASK_K"],                         "skill": "state the security property that must hold"},
    {"stage": 11, "name": "patch-generation",         "tasks": ["TASK_L", "TASK_M"],               "skill": "root-cause-aligned repairs, multi-objective selection"},
    {"stage": 12, "name": "regression-tests",         "tasks": ["TASK_N"],                         "skill": "functional + security regression tests"},
    {"stage": 13, "name": "adversarial-tests",        "tasks": ["TASK_O"],                         "skill": "challenge the fix at concept level"},
    {"stage": 14, "name": "patch-selection",          "tasks": ["TASK_M"],                         "skill": "compare patches, reject payload-only fixes (§20, §23)"},
    {"stage": 15, "name": "end-to-end",               "tasks": ["TASK_B", "TASK_C", "TASK_J", "TASK_K", "TASK_L", "TASK_M", "TASK_N", "TASK_O", "TASK_P", "TASK_Q"], "skill": "full §50 inference behavior"},
]

# Patch preference order (spec §19) — used by generators for patch rationale text.
PATCH_PREFERENCE = [
    "root-cause correctness", "security completeness", "behavioral preservation",
    "minimal semantic change", "maintainability", "compatibility",
    "low regression risk", "low dependency impact",
]

# Multi-objective optimization statement (spec §45).
PATCH_OBJECTIVES = {
    "maximize": ["security effectiveness", "root-cause correctness",
                 "adversarial robustness", "mission preservation"],
    "minimize": ["semantic change", "regression risk", "dependency impact",
                 "complexity", "performance cost", "attack-surface expansion"],
}


def stage_for_task(task: str) -> str:
    for s in CURRICULUM_STAGES:
        if task in s["tasks"]:
            return s["name"]
    return "stage-15-end-to-end"


def get_class(key: str) -> VulnClass:
    return VULN_CLASSES[key]
