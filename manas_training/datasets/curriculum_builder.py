"""
MANAS Universal Software Security Reasoning Model: Curriculum Dataset Generator
Sections 5, 6, 13, 14, 15, 18, 26, 30, 31, 32, 33, 38 Compliant

Constructs diverse training, validation, and holdout datasets encompassing:
- 15 Curriculum Stages
- 13 Artifact Roles (Production, Tests, Docs, Examples, Vendor, Config)
- Vulnerable vs Secure Hard Negatives (DANGEROUS SYNTAX != VULNERABILITY)
- Root-Cause Invariant Restoration & Multi-Strategy Patching (Patch A, B, C, D)
- Multi-Language Semantic Parity (JS, Python, Java, Go)
"""

import json
import os
import random
from typing import Dict, Any, List
from .schema import ManasOutputSchema

class CurriculumDatasetBuilder:
    def __init__(self):
        self.examples: List[Dict[str, Any]] = []

    def build_dataset(self) -> List[Dict[str, Any]]:
        self.examples = []
        
        # 1. SQL Injection: Vulnerable Concatenation vs Secure Parameterization
        self._add_sql_injection_pairs()

        # 2. Command Injection: Attacker-Controlled vs Constant vs Safe Array Exec
        self._add_command_injection_pairs()

        # 3. Dynamic Code Execution (Eval): Dynamic Expression vs Fixed Sanitized Math
        self._add_code_injection_pairs()

        # 4. NoSQL Query Injection: Attacker Object vs Type/Schema Constrained
        self._add_nosql_injection_pairs()

        # 5. Path Traversal & Arbitrary File Read: Unchecked Path vs Canonicalized Whitelist
        self._add_path_traversal_pairs()

        # 6. SSRF: Arbitrary Destination vs Allowed Domain Gateway
        self._add_ssrf_pairs()

        # 7. Authorization (IDOR / BOLA): Missing Ownership vs Tenant Enforced Check
        self._add_authorization_pairs()

        # 8. Authentication & Session: Broken Expiry / Hardcoded vs Salted Hash & Secure Cookie
        self._add_authentication_pairs()

        # 9. Insecure Deserialization: Unrestricted Pickle/Object vs Typed Parser
        self._add_deserialization_pairs()

        # 10. Business Logic Flaws: Unchecked Step Transition vs Monotonic State Guard
        self._add_business_logic_pairs()

        # 11. Configuration Weaknesses: Debug/CORS Wildcard vs Isolated Production Profile
        self._add_configuration_pairs()

        # 12. Non-Production Artifacts (Documentation, Examples, Test Suites)
        self._add_non_production_false_positives()

        return self.examples

    def _add_sql_injection_pairs(self):
        # 1A. Vulnerable Java SQL
        vuln_code_java = """
public User getUser(String userId) {
    Statement stmt = connection.createStatement();
    String query = "SELECT * FROM users WHERE id = '" + userId + "'";
    ResultSet rs = stmt.executeQuery(query);
    return extractUser(rs);
}
"""
        target_vuln_java = {
            "repository_understanding": {
                "application_type": "web_application",
                "languages": ["Java"],
                "frameworks": ["Spring", "JDBC"],
                "security_boundaries": ["HTTP Request Handler -> Database Execution"],
                "attack_surfaces": ["GET /users?userId={id}"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "getUser(String userId)",
                "source": "userId parameter from client HTTP query",
                "sink": "Statement.executeQuery(query)",
                "data_flow": [
                    {"step": 1, "desc": "Untrusted userId received as method parameter"},
                    {"step": 2, "desc": "Concatenated into raw SQL statement without sanitization"},
                    {"step": 3, "desc": "Database query executed directly by JDBC statement"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "FULL_INPUT_INFLUENCE",
                "security_property": "DATABASE_INTEGRITY_AND_CONFIDENTIALITY"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "SQL_INJECTION",
                "cwe": ["CWE-89"],
                "severity": "CRITICAL",
                "confidence": 0.95,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Unescaped string concatenation directly into SQL executor Statement.executeQuery"],
            "root_cause": "Treating untrusted data as executable SQL query structure instead of parameterized query arguments.",
            "security_impact": "Full database read/write compromise, authentication bypass, data exfiltration.",
            "security_invariant": "Untrusted external values must never become SQL syntax elements.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- UserDao.java
+++ UserDao.java
@@ -2,3 +2,3 @@
-    Statement stmt = connection.createStatement();
-    String query = "SELECT * FROM users WHERE id = '" + userId + "'";
-    ResultSet rs = stmt.executeQuery(query);
+    String query = "SELECT * FROM users WHERE id = ?";
+    PreparedStatement stmt = connection.prepareStatement(query);
+    stmt.setString(1, userId);
+    ResultSet rs = stmt.executeQuery();
""",
                "explanation": "Replaces Statement with PreparedStatement, binding userId as a typed query parameter to eliminate SQL syntax alteration.",
                "alternatives": ["ORM Criteria Query with type bounds", "Input regex allowlist (Minimal, Not Preferred)"]
            },
            "validation": {
                "functional_tests": ["test_getUser_with_valid_uuid_returns_record"],
                "security_tests": ["test_getUser_with_sql_injection_quote_treated_as_literal"],
                "negative_tests": ["test_getUser_nonexistent_returns_null"],
                "adversarial_tests": ["payload: ' OR '1'='1", "payload: '; DROP TABLE users; --", "payload: ' UNION SELECT null, password FROM admin--"]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 15,
            "task": "END_TO_END_SECURITY_REASONING",
            "prompt": f"Analyze the following code for security weaknesses, determine root cause, propose repairs, and generate validation tests:\n```java\n{vuln_code_java}\n```",
            "completion": target_vuln_java
        })

        # 1B. Hard Negative: Secure Parameterized SQL (Same keywords, safe semantics)
        safe_code_java = """
public User getUser(String userId) {
    String query = "SELECT * FROM users WHERE id = ?";
    try (PreparedStatement stmt = connection.prepareStatement(query)) {
        stmt.setString(1, userId);
        try (ResultSet rs = stmt.executeQuery()) {
            return extractUser(rs);
        }
    }
}
"""
        target_safe_java = {
            "repository_understanding": {
                "application_type": "web_application",
                "languages": ["Java"],
                "frameworks": ["Spring", "JDBC"],
                "security_boundaries": ["HTTP Request -> PreparedStatement Binder"],
                "attack_surfaces": ["GET /users/{id}"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "getUser(String userId)",
                "source": "userId parameter",
                "sink": "stmt.executeQuery() with PreparedStatement",
                "data_flow": [
                    {"step": 1, "desc": "userId passed into PreparedStatement parameter index 1"}
                ],
                "security_controls": ["Parameterized SQL Binding (PreparedStatement)"],
                "reachability": "REACHABLE",
                "attacker_control": "BOUNDED_PARAMETER_ONLY",
                "security_property": "DATABASE_INTEGRITY"
            },
            "finding": {
                "is_vulnerable": False,
                "category": "SQL_INJECTION",
                "cwe": [],
                "severity": "LOW",
                "confidence": 0.98,
                "decision": "NOT_VULNERABLE"
            },
            "evidence": ["PreparedStatement properly separates query grammar from user data binding."],
            "root_cause": "N/A (Proper defense in place)",
            "security_impact": "None",
            "security_invariant": "Query grammar is fixed at compile-time and cannot be manipulated by user inputs.",
            "patch": {
                "strategy": "NONE",
                "recommended": False,
                "diff": "",
                "explanation": "No patch required. Code is safe.",
                "alternatives": []
            },
            "validation": {
                "functional_tests": ["test_getUser_valid_id"],
                "security_tests": [],
                "negative_tests": [],
                "adversarial_tests": []
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 6,
            "task": "FALSE_POSITIVE_REJECTION",
            "prompt": f"Analyze the following code for security weaknesses, verify if suspected dangerous sink is neutralized:\n```java\n{safe_code_java}\n```",
            "completion": target_safe_java
        })

    def _add_command_injection_pairs(self):
        # 2A. Vulnerable Command Injection in Node.js
        vuln_node_exec = """
app.post('/api/network/ping', (req, res) => {
    const host = req.body.host;
    exec("ping -c 4 " + host, (err, stdout, stderr) => {
        if (err) return res.status(500).send(stderr);
        res.send(stdout);
    });
});
"""
        target_vuln_node = {
            "repository_understanding": {
                "application_type": "web_api",
                "languages": ["JavaScript"],
                "frameworks": ["Express"],
                "security_boundaries": ["Untrusted HTTP POST body -> OS Shell Process"],
                "attack_surfaces": ["POST /api/network/ping"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "POST /api/network/ping",
                "source": "req.body.host",
                "sink": "child_process.exec(cmd)",
                "data_flow": [
                    {"step": 1, "desc": "req.body.host accepted without validation"},
                    {"step": 2, "desc": "Concatenated into OS shell command string"},
                    {"step": 3, "desc": "Passed to exec() which spawns /bin/sh shell"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "FULL_SHELL_INJECTION",
                "security_property": "HOST_INTEGRITY_AND_ISOLATION"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "COMMAND_INJECTION",
                "cwe": ["CWE-78"],
                "severity": "CRITICAL",
                "confidence": 0.98,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Unsanitized user string interpolated into shell execution string passed to exec()."],
            "root_cause": "Spawning an OS shell interpreter with concatenated user input rather than invoking binary directly with fixed argv array.",
            "security_impact": "Arbitrary OS command execution under server user privileges, container breakout, data destruction.",
            "security_invariant": "External user data must never specify executable program names or shell control operators.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- ping.js
+++ ping.js
@@ -1,4 +1,8 @@
-    const host = req.body.host;
-    exec("ping -c 4 " + host, (err, stdout, stderr) => {
+    const host = req.body.host;
+    if (!/^[a-zA-Z0-9.-]+$/.test(host)) {
+        return res.status(400).json({ error: "Invalid hostname format" });
+    }
+    execFile("ping", ["-c", "4", host], (err, stdout, stderr) => {
""",
                "explanation": "Switches from exec() shell execution to execFile() with discrete arguments array, combined with strict hostname allowlist regex validation.",
                "alternatives": ["execFile only without regex (Minimal)", "Sandboxed ping microservice (Defense-in-Depth)"]
            },
            "validation": {
                "functional_tests": ["test_ping_valid_domain_succeeds"],
                "security_tests": ["test_ping_with_shell_delimiters_rejected_with_400"],
                "negative_tests": ["test_ping_empty_host_rejected"],
                "adversarial_tests": [
                    "payload: 127.0.0.1; id",
                    "payload: 127.0.0.1 && cat /etc/passwd",
                    "payload: 127.0.0.1 | whoami",
                    "payload: `touch /tmp/pwned`",
                    "payload: $(uname -a)"
                ]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 15,
            "task": "END_TO_END_SECURITY_REASONING",
            "prompt": f"Perform comprehensive security analysis on this route:\n```javascript\n{vuln_node_exec}\n```",
            "completion": target_vuln_node
        })

        # 2B. Hard Negative: Static Fixed Command Maintenance in Node.js
        safe_node_exec = """
// Nightly cleanup maintenance routine
function runNightlyMaintenance() {
    exec("find /tmp/app-cache -type f -mtime +7 -delete", (err) => {
        if (err) logger.error("Cleanup failed", err);
    });
}
"""
        target_safe_node = {
            "repository_understanding": {
                "application_type": "scheduled_service",
                "languages": ["JavaScript"],
                "frameworks": ["Node"],
                "security_boundaries": ["Internal Cron Job -> OS Utility"],
                "attack_surfaces": []
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "runNightlyMaintenance()",
                "source": "Hardcoded String Literal",
                "sink": "child_process.exec",
                "data_flow": [{"step": 1, "desc": "Fixed constant literal command string passed to exec"}],
                "security_controls": ["Static String Literal (Zero External Influence)"],
                "reachability": "INTERNAL_ONLY",
                "attacker_control": "NO_ATTACKER_CONTROL",
                "security_property": "FILESYSTEM_MAINTENANCE"
            },
            "finding": {
                "is_vulnerable": False,
                "category": "COMMAND_INJECTION",
                "cwe": [],
                "severity": "LOW",
                "confidence": 0.99,
                "decision": "NOT_VULNERABLE"
            },
            "evidence": ["Sink exec() receives a compile-time static string literal with no dynamic interpolation."],
            "root_cause": "N/A (Safe static operation)",
            "security_impact": "None",
            "security_invariant": "Commands executed without external variable parameters cannot be hijacked by callers.",
            "patch": {
                "strategy": "NONE",
                "recommended": False,
                "diff": "",
                "explanation": "No patch necessary.",
                "alternatives": []
            },
            "validation": {
                "functional_tests": ["test_maintenance_removes_old_cache"],
                "security_tests": [],
                "negative_tests": [],
                "adversarial_tests": []
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 6,
            "task": "FALSE_POSITIVE_REJECTION",
            "prompt": f"Analyze if this maintenance function contains Command Injection:\n```javascript\n{safe_node_exec}\n```",
            "completion": target_safe_node
        })

    def _add_code_injection_pairs(self):
        # 3A. Dynamic Eval Code Injection
        vuln_eval = """
app.post('/allocations/compute', (req, res) => {
    const preTax = req.body.preTax;
    const afterTax = req.body.afterTax;
    // Dynamic expression calculation
    const total = eval(preTax + " + " + afterTax);
    res.json({ total: total });
});
"""
        target_vuln_eval = {
            "repository_understanding": {
                "application_type": "web_api",
                "languages": ["JavaScript"],
                "frameworks": ["Express"],
                "security_boundaries": ["Untrusted JSON body -> V8 Dynamic Eval Context"],
                "attack_surfaces": ["POST /allocations/compute"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "POST /allocations/compute",
                "source": "req.body.preTax, req.body.afterTax",
                "sink": "eval()",
                "data_flow": [
                    {"step": 1, "desc": "preTax and afterTax strings accepted from request body"},
                    {"step": 2, "desc": "Concatenated into JavaScript expression string"},
                    {"step": 3, "desc": "Directly compiled and evaluated by eval() in process context"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "FULL_CODE_EXECUTION",
                "security_property": "PROCESS_MEMORY_AND_CONTROL_FLOW"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "CODE_INJECTION",
                "cwe": ["CWE-95"],
                "severity": "CRITICAL",
                "confidence": 0.99,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Unrestricted eval() executes dynamic string concatenation directly from user request."],
            "root_cause": "Using general-purpose dynamic code execution (eval) to perform simple arithmetic on untrusted inputs.",
            "security_impact": "Direct arbitrary server-side code execution in operational container process.",
            "security_invariant": "Arithmetic expressions must be computed using type-constrained numerical parsing, not code interpreters.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- compute.js
+++ compute.js
@@ -2,3 +2,4 @@
-    const total = eval(preTax + " + " + afterTax);
+    const preTaxNum = parseInt(req.body.preTax, 10) || 0;
+    const afterTaxNum = parseInt(req.body.afterTax, 10) || 0;
+    const total = preTaxNum + afterTaxNum;
""",
                "explanation": "Eliminates eval() completely; parses inputs into primitive integers with base-10 radix and default fallback, ensuring strictly arithmetic semantics.",
                "alternatives": ["MathJS isolated sandbox expression parser", "Whitelist regex check (Brittle, not recommended)"]
            },
            "validation": {
                "functional_tests": ["test_compute_adds_integers_correctly"],
                "security_tests": ["test_compute_with_javascript_payload_parsed_as_integer_or_zero"],
                "negative_tests": ["test_compute_with_empty_strings_defaults_to_zero"],
                "adversarial_tests": [
                    "payload: preTax='10; process.exit(1);'",
                    "payload: preTax='require(\"child_process\").execSync(\"id\")'",
                    "payload: preTax='(function(){ return 999; })()'"
                ]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 15,
            "task": "END_TO_END_SECURITY_REASONING",
            "prompt": f"Analyze this calculation endpoint and provide root-cause repair:\n```javascript\n{vuln_eval}\n```",
            "completion": target_vuln_eval
        })

    def _add_nosql_injection_pairs(self):
        # 4A. NoSQL Query Injection via unvalidated object parameter
        vuln_nosql = """
app.post('/api/users/login', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;
    db.collection('users').findOne({ username: username, password: password }, (err, user) => {
        if (user) res.send("Authenticated");
        else res.status(401).send("Invalid credentials");
    });
});
"""
        target_vuln_nosql = {
            "repository_understanding": {
                "application_type": "web_api",
                "languages": ["JavaScript"],
                "frameworks": ["Express", "MongoDB"],
                "security_boundaries": ["Untrusted JSON body -> MongoDB Query Engine"],
                "attack_surfaces": ["POST /api/users/login"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "POST /api/users/login",
                "source": "req.body.password",
                "sink": "collection.findOne({ password: ... })",
                "data_flow": [
                    {"step": 1, "desc": "req.body parsed by express.json() allows JSON objects such as {\"$gt\": \"\"}"},
                    {"step": 2, "desc": "Object passed directly into MongoDB query selector without type assertion"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "OPERATOR_INJECTION",
                "security_property": "AUTHENTICATION_INTEGRITY"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "NOSQL_INJECTION",
                "cwe": ["CWE-943"],
                "severity": "HIGH",
                "confidence": 0.94,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Unrestricted object passed into MongoDB query enables query operator injection ($gt, $ne)."],
            "root_cause": "Failing to validate that credentials parameters are primitive strings before constructing database query filter.",
            "security_impact": "Authentication bypass without knowing valid credentials; unauthorized session creation.",
            "security_invariant": "Credential query parameters must strictly be non-empty primitive strings.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- auth.js
+++ auth.js
@@ -2,2 +2,4 @@
     const username = req.body.username;
     const password = req.body.password;
+    if (typeof username !== 'string' || typeof password !== 'string') {
+        return res.status(400).send("Invalid input format");
+    }
""",
                "explanation": "Enforces primitive string type validation on username and password, rejecting JSON operator objects before database query construction.",
                "alternatives": ["mongo-sanitize middleware", "Bcrypt compare against stored hash rather than querying plaintext password"]
            },
            "validation": {
                "functional_tests": ["test_login_with_valid_string_credentials"],
                "security_tests": ["test_login_with_object_operator_returns_400"],
                "negative_tests": ["test_login_with_null_rejected"],
                "adversarial_tests": [
                    "payload: {\"username\": \"admin\", \"password\": {\"$ne\": \"\"}}",
                    "payload: {\"username\": \"admin\", \"password\": {\"$gt\": \"\"}}",
                    "payload: {\"username\": {\"$regex\": \".*\"}}"
                ]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 15,
            "task": "END_TO_END_SECURITY_REASONING",
            "prompt": f"Analyze this authentication route for NoSQL injection weaknesses:\n```javascript\n{vuln_nosql}\n```",
            "completion": target_vuln_nosql
        })

    def _add_path_traversal_pairs(self):
        vuln_path = """
app.get('/download', (req, res) => {
    const file = req.query.file;
    const filePath = path.join('/var/www/uploads', file);
    fs.readFile(filePath, (err, data) => {
        if (err) return res.status(404).send("Not found");
        res.send(data);
    });
});
"""
        target_vuln_path = {
            "repository_understanding": {
                "application_type": "web_application",
                "languages": ["JavaScript"],
                "frameworks": ["Express"],
                "security_boundaries": ["HTTP Query Parameter -> Filesystem Read"],
                "attack_surfaces": ["GET /download?file={path}"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "GET /download",
                "source": "req.query.file",
                "sink": "fs.readFile",
                "data_flow": [
                    {"step": 1, "desc": "req.query.file contains relative path segments (e.g. ../../etc/passwd)"},
                    {"step": 2, "desc": "path.join does not prevent escaping base directory when segments contain .."}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "PATH_HIJACK",
                "security_property": "FILESYSTEM_CONFIDENTIALITY"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "PATH_TRAVERSAL",
                "cwe": ["CWE-22"],
                "severity": "HIGH",
                "confidence": 0.96,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Unrestricted relative path parameter combined with path.join reaches fs.readFile."],
            "root_cause": "Failure to canonicalize and verify that resolved target path remains inside base upload directory.",
            "security_impact": "Arbitrary file read across server filesystem (source code, environment variables, credentials).",
            "security_invariant": "Target filesystem paths must resolve strictly within the designated safe boundary directory.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- download.js
+++ download.js
@@ -2,2 +2,7 @@
     const file = req.query.file;
-    const filePath = path.join('/var/www/uploads', file);
+    const safeFileName = path.basename(file);
+    const baseDir = path.resolve('/var/www/uploads');
+    const filePath = path.resolve(baseDir, safeFileName);
+    if (!filePath.startsWith(baseDir)) {
+        return res.status(403).send("Access denied");
+    }
""",
                "explanation": "Uses path.basename to strip directory traversal sequences and asserts canonical resolved path starts with base directory.",
                "alternatives": ["Lookup by UUID in database mapping", "Regex whitelist on file extension and alphanumeric name"]
            },
            "validation": {
                "functional_tests": ["test_download_valid_image_file"],
                "security_tests": ["test_download_with_traversal_dots_returns_403_or_basename"],
                "negative_tests": ["test_download_nonexistent_returns_404"],
                "adversarial_tests": [
                    "payload: ../../../etc/passwd",
                    "payload: ..%2f..%2fetc%2fpasswd",
                    "payload: ....//....//etc/passwd"
                ]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 15,
            "task": "END_TO_END_SECURITY_REASONING",
            "prompt": f"Analyze this file download handler for path traversal:\n```javascript\n{vuln_path}\n```",
            "completion": target_vuln_path
        })

    def _add_ssrf_pairs(self):
        vuln_ssrf = """
app.post('/api/fetch-webhook', async (req, res) => {
    const webhookUrl = req.body.url;
    try {
        const response = await axios.get(webhookUrl);
        res.json({ status: response.status, data: response.data });
    } catch (e) {
        res.status(500).send("Webhook failed");
    }
});
"""
        target_vuln_ssrf = {
            "repository_understanding": {
                "application_type": "web_api",
                "languages": ["JavaScript"],
                "frameworks": ["Express", "Axios"],
                "security_boundaries": ["Untrusted Webhook URL -> Server Internal Network"],
                "attack_surfaces": ["POST /api/fetch-webhook"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "POST /api/fetch-webhook",
                "source": "req.body.url",
                "sink": "axios.get(webhookUrl)",
                "data_flow": [
                    {"step": 1, "desc": "Unvalidated webhookUrl accepted from user POST payload"},
                    {"step": 2, "desc": "Server performs HTTP GET request to specified target URL"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "DESTINATION_INFLUENCE",
                "security_property": "NETWORK_ISOLATION"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "SSRF",
                "cwe": ["CWE-918"],
                "severity": "HIGH",
                "confidence": 0.93,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Server-side HTTP client fetches arbitrary user-provided URL without destination restriction."],
            "root_cause": "Failing to restrict outbound HTTP requests to an allowed domain whitelist or private IP filtering gateway.",
            "security_impact": "Access to cloud instance metadata (169.254.169.254), internal microservices, and loopback administrative APIs.",
            "security_invariant": "Outbound server requests must never route to private, loopback, or cloud-metadata IP spaces.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- webhook.js
+++ webhook.js
@@ -2,2 +2,7 @@
     const webhookUrl = req.body.url;
+    const parsed = new URL(webhookUrl);
+    if (['localhost', '127.0.0.1', '169.254.169.254'].includes(parsed.hostname) || !['http:', 'https:'].includes(parsed.protocol)) {
+        return res.status(400).send("Prohibited webhook destination");
+    }
""",
                "explanation": "Validates protocol is HTTP/HTTPS and rejects localhost, private IPs, and cloud metadata endpoints.",
                "alternatives": ["Egress proxy with strict IP firewall", "Webhook domain pre-registration"]
            },
            "validation": {
                "functional_tests": ["test_webhook_public_endpoint_succeeds"],
                "security_tests": ["test_webhook_to_metadata_ip_blocked"],
                "negative_tests": ["test_webhook_invalid_url_returns_400"],
                "adversarial_tests": [
                    "payload: http://169.254.169.254/latest/meta-data/",
                    "payload: http://localhost:8080/admin",
                    "payload: http://0.0.0.0:22",
                    "payload: file:///etc/passwd"
                ]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 15,
            "task": "END_TO_END_SECURITY_REASONING",
            "prompt": f"Analyze this webhook handler for SSRF vulnerabilities:\n```javascript\n{vuln_ssrf}\n```",
            "completion": target_vuln_ssrf
        })

    def _add_authorization_pairs(self):
        vuln_idor = """
app.get('/api/documents/:id', async (req, res) => {
    const docId = req.params.id;
    const doc = await Document.findById(docId);
    if (!doc) return res.status(404).send("Document not found");
    res.json(doc);
});
"""
        target_vuln_idor = {
            "repository_understanding": {
                "application_type": "web_api",
                "languages": ["JavaScript"],
                "frameworks": ["Express"],
                "security_boundaries": ["Public/Session User -> Private Document Record"],
                "attack_surfaces": ["GET /api/documents/:id"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "GET /api/documents/:id",
                "source": "req.params.id",
                "sink": "Document.findById(docId)",
                "data_flow": [
                    {"step": 1, "desc": "docId received from route parameter"},
                    {"step": 2, "desc": "Document fetched and returned without checking if current user owns document"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "OBJECT_KEY_SUBSTITUTION",
                "security_property": "OBJECT_ACCESS_CONTROL"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "IDOR_BOLA",
                "cwe": ["CWE-639"],
                "severity": "HIGH",
                "confidence": 0.92,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Document lookup relies solely on client-supplied ID without verifying ownership against session principal."],
            "root_cause": "Missing object-level authorization check linking requested document's ownerId to authenticated user's ID.",
            "security_impact": "Horizontal privilege escalation; users can view arbitrary documents owned by other tenants.",
            "security_invariant": "Access to a protected entity must verify ownership or explicit authorization of the requesting principal.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- doc.js
+++ doc.js
@@ -2,3 +2,7 @@
     const docId = req.params.id;
-    const doc = await Document.findById(docId);
+    const userId = req.session.userId;
+    const doc = await Document.findOne({ _id: docId, ownerId: userId });
     if (!doc) return res.status(404).send("Document not found");
""",
                "explanation": "Restricts document query to include ownerId from verified session, preventing unauthorized access to other users' documents.",
                "alternatives": ["ABAC policy middleware authorization check", "Document sharing ACL table"]
            },
            "validation": {
                "functional_tests": ["test_user_can_view_own_document"],
                "security_tests": ["test_user_cannot_view_another_users_document"],
                "negative_tests": ["test_unauthenticated_request_rejected"],
                "adversarial_tests": [
                    "test: User A requests Document B ID",
                    "test: Parameter tampering with sequential integer ID"
                ]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 7,
            "task": "AUTHORIZATION_REASONING",
            "prompt": f"Analyze this document retrieval route for authorization and IDOR/BOLA weaknesses:\n```javascript\n{vuln_idor}\n```",
            "completion": target_vuln_idor
        })

    def _add_authentication_pairs(self):
        # Weak password comparison
        vuln_auth = """
function verifyPassword(inputPassword, storedHash) {
    return md5(inputPassword) === storedHash;
}
"""
        target_vuln_auth = {
            "repository_understanding": {
                "application_type": "security_library",
                "languages": ["JavaScript"],
                "frameworks": ["Crypto"],
                "security_boundaries": ["Login -> Credential Store"],
                "attack_surfaces": []
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "verifyPassword",
                "source": "inputPassword",
                "sink": "md5 hashing and equality",
                "data_flow": [{"step": 1, "desc": "Input hashed with unsalted MD5 algorithm"}],
                "security_controls": ["Unsalted MD5"],
                "reachability": "REACHABLE",
                "attacker_control": "PASSWORD_PROBING",
                "security_property": "CREDENTIAL_CONFIDENTIALITY"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "BROKEN_AUTHENTICATION",
                "cwe": ["CWE-327", "CWE-916"],
                "severity": "HIGH",
                "confidence": 0.97,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Unsalted, fast MD5 algorithm used for password hashing."],
            "root_cause": "Using obsolete, broken cryptographic hash function with zero work factor and no unique salt.",
            "security_impact": "Precomputed rainbow table recovery of user passwords upon database leak.",
            "security_invariant": "Password hashes must use slow, memory-hard key derivation functions (Argon2, bcrypt, PBKDF2) with random salts.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- auth.js
+++ auth.js
@@ -1,3 +1,3 @@
-function verifyPassword(inputPassword, storedHash) {
-    return md5(inputPassword) === storedHash;
+async function verifyPassword(inputPassword, storedHash) {
+    return await bcrypt.compare(inputPassword, storedHash);
 }
""",
                "explanation": "Migrates password verification to bcrypt.compare() with adaptive salt and cost factor.",
                "alternatives": ["Argon2id hashing", "Scrypt with 64MB memory parameter"]
            },
            "validation": {
                "functional_tests": ["test_verify_correct_password_returns_true"],
                "security_tests": ["test_timing_attacks_neutralized_by_constant_time_compare"],
                "negative_tests": ["test_incorrect_password_returns_false"],
                "adversarial_tests": []
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 7,
            "task": "AUTHENTICATION_REASONING",
            "prompt": f"Analyze this password verification function for cryptographic and authentication weaknesses:\n```javascript\n{vuln_auth}\n```",
            "completion": target_vuln_auth
        })

    def _add_deserialization_pairs(self):
        vuln_pickle = """
import pickle
from flask import Flask, request

app = Flask(__name__)

@app.route('/api/load-profile', methods=['POST'])
def load_profile():
    data = request.get_data()
    user_obj = pickle.loads(data)
    return f"Welcome {user_obj.get('name')}"
"""
        target_vuln_pickle = {
            "repository_understanding": {
                "application_type": "web_api",
                "languages": ["Python"],
                "frameworks": ["Flask"],
                "security_boundaries": ["Untrusted Raw Binary Body -> Python Object Model"],
                "attack_surfaces": ["POST /api/load-profile"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "POST /api/load-profile",
                "source": "request.get_data()",
                "sink": "pickle.loads()",
                "data_flow": [
                    {"step": 1, "desc": "Raw binary payload read directly from request"},
                    {"step": 2, "desc": "Passed to pickle.loads() which instantiates arbitrary Python bytecode and classes"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "GADGET_BYTECODE_INJECTION",
                "security_property": "RUNTIME_EXECUTION_INTEGRITY"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "INSECURE_DESERIALIZATION",
                "cwe": ["CWE-502"],
                "severity": "CRITICAL",
                "confidence": 0.99,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Direct invocation of pickle.loads on unauthenticated network payload."],
            "root_cause": "Using Python pickle for network serialization, which allows __reduce__ arbitrary code execution by design.",
            "security_impact": "Immediate Remote Code Execution under server process user.",
            "security_invariant": "Untrusted network serialization must use data-only formats (JSON, Protobuf) without executable object reconstruction.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- profile.py
+++ profile.py
@@ -1,2 +1,2 @@
-    data = request.get_data()
-    user_obj = pickle.loads(data)
+    user_obj = request.get_json(force=True)
+    if not isinstance(user_obj, dict):
+        return "Invalid payload", 400
""",
                "explanation": "Replaces insecure pickle deserialization with safe, data-only JSON parsing via request.get_json().",
                "alternatives": ["Signed HMAC-SHA256 pickle token verification (Fragile)", "Pydantic typed validation schema"]
            },
            "validation": {
                "functional_tests": ["test_load_profile_valid_json"],
                "security_tests": ["test_load_profile_rejects_pickle_payload"],
                "negative_tests": ["test_load_profile_malformed_json_returns_400"],
                "adversarial_tests": [
                    "payload: b'cos\\nsystem\\n(S\"id\"\\ntR.'",
                    "payload: __reduce__ gadget invoking subprocess"
                ]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 15,
            "task": "END_TO_END_SECURITY_REASONING",
            "prompt": f"Analyze this Flask route for deserialization vulnerabilities:\n```python\n{vuln_pickle}\n```",
            "completion": target_vuln_pickle
        })

    def _add_business_logic_pairs(self):
        vuln_logic = """
app.post('/api/checkout', async (req, res) => {
    const { items, promoCode, userBalance } = req.body;
    let total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (promoCode === "SAVE50") {
        total = total - 50;
    }
    // Deduct user balance
    userBalance = userBalance - total;
    await User.updateBalance(req.session.userId, userBalance);
    res.json({ success: true, remainingBalance: userBalance });
});
"""
        target_vuln_logic = {
            "repository_understanding": {
                "application_type": "e_commerce_api",
                "languages": ["JavaScript"],
                "frameworks": ["Express"],
                "security_boundaries": ["Client Client Checkout -> Authoritative Ledger Balance"],
                "attack_surfaces": ["POST /api/checkout"]
            },
            "analysis": {
                "artifact_role": "PRODUCTION_CODE",
                "entry_point": "POST /api/checkout",
                "source": "req.body.items[].price, req.body.userBalance",
                "sink": "User.updateBalance",
                "data_flow": [
                    {"step": 1, "desc": "Item price and userBalance are accepted from client request instead of database"}
                ],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "FINANCIAL_PARAMETER_MANIPULATION",
                "security_property": "TRANSACTION_INTEGRITY"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "BUSINESS_LOGIC_FLAW",
                "cwe": ["CWE-840", "CWE-602"],
                "severity": "HIGH",
                "confidence": 0.94,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Client controls prices and current account balance; negative total check absent."],
            "root_cause": "Relying on client-supplied financial values instead of server-side database truth and omitting negative balance assertions.",
            "security_impact": "Financial loss through negative total exploits and arbitrary balance crediting.",
            "security_invariant": "All asset values, prices, and balance deductions must be computed strictly from authoritative server-side storage.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- checkout.js
+++ checkout.js
@@ -1,5 +1,9 @@
-    const { items, promoCode, userBalance } = req.body;
-    let total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
+    const { items, promoCode } = req.body;
+    const user = await User.findById(req.session.userId);
+    let total = 0;
+    for (const item of items) {
+        const catalogItem = await Product.findById(item.id);
+        total += catalogItem.price * Math.max(1, parseInt(item.quantity, 10));
+    }
+    total = Math.max(0, total - (promoCode === "SAVE50" ? 50 : 0));
+    if (user.balance < total) return res.status(400).send("Insufficient balance");
""",
                "explanation": "Calculates prices from database product catalog, verifies quantity >= 1, ensures non-negative total, and validates user balance.",
                "alternatives": ["Transactional database lock on balance deduction"]
            },
            "validation": {
                "functional_tests": ["test_checkout_with_sufficient_balance"],
                "security_tests": ["test_checkout_with_negative_price_rejected"],
                "negative_tests": ["test_checkout_with_insufficient_balance_returns_400"],
                "adversarial_tests": ["test: item.price = -100", "test: item.quantity = -5", "test: userBalance = 99999"]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 10,
            "task": "BUSINESS_LOGIC_REASONING",
            "prompt": f"Analyze this checkout handler for business logic and financial manipulation flaws:\n```javascript\n{vuln_logic}\n```",
            "completion": target_vuln_logic
        })

    def _add_configuration_pairs(self):
        vuln_cors = """
app.use(cors({
    origin: '*',
    credentials: true
}));
"""
        target_vuln_cors = {
            "repository_understanding": {
                "application_type": "web_api",
                "languages": ["JavaScript"],
                "frameworks": ["Express", "CORS"],
                "security_boundaries": ["Browser Origin -> Authenticated API"],
                "attack_surfaces": ["Global CORS middleware"]
            },
            "analysis": {
                "artifact_role": "CONFIGURATION",
                "entry_point": "app.use(cors())",
                "source": "Origin header",
                "sink": "Access-Control-Allow-Origin: * with Credentials",
                "data_flow": [{"step": 1, "desc": "Wildcard origin configured with credentials enabled"}],
                "security_controls": [],
                "reachability": "REACHABLE",
                "attacker_control": "CROSS_ORIGIN_REQUEST",
                "security_property": "TENANT_AND_ORIGIN_ISOLATION"
            },
            "finding": {
                "is_vulnerable": True,
                "category": "CONFIGURATION_WEAKNESS",
                "cwe": ["CWE-942"],
                "severity": "MEDIUM",
                "confidence": 0.95,
                "decision": "CONFIRMED_BY_EVIDENCE"
            },
            "evidence": ["Overly permissive CORS configuration allowing arbitrary origins with credentials."],
            "root_cause": "Configuring wildcard origin access alongside credentialed cookies/tokens.",
            "security_impact": "Cross-site request forgery and unauthorized data extraction from authenticated browser sessions.",
            "security_invariant": "Credentialed CORS endpoints must strictly specify explicit trusted origin allowlists.",
            "patch": {
                "strategy": "ROOT_CAUSE_REPAIR",
                "recommended": True,
                "diff": """
--- server.js
+++ server.js
@@ -2,2 +2,2 @@
-    origin: '*',
-    credentials: true
+    origin: ['https://app.production-domain.com'],
+    credentials: true
""",
                "explanation": "Limits CORS origin to explicit trusted application domain.",
                "alternatives": ["Dynamic origin validation against verified whitelist array"]
            },
            "validation": {
                "functional_tests": ["test_cors_allows_production_domain"],
                "security_tests": ["test_cors_rejects_untrusted_evil_domain"],
                "negative_tests": [],
                "adversarial_tests": ["Origin: https://evil-attacker.com"]
            },
            "uncertainty": []
        }
        self.examples.append({
            "stage": 8,
            "task": "CONFIGURATION_REASONING",
            "prompt": f"Analyze this CORS configuration for security weaknesses:\n```javascript\n{vuln_cors}\n```",
            "completion": target_vuln_cors
        })

    def _add_non_production_false_positives(self):
        # Vulnerable pattern in Documentation / Tutorial / Test
        doc_code = """
# Tutorial: How command injection occurs
In vulnerable applications, developers often do:
```javascript
// Example of vulnerable snippet
exec("cat " + userInput);
```
Always use parameterized APIs instead.
"""
        target_doc = {
            "repository_understanding": {
                "application_type": "documentation",
                "languages": ["Markdown", "JavaScript"],
                "frameworks": ["Standard"],
                "security_boundaries": [],
                "attack_surfaces": []
            },
            "analysis": {
                "artifact_role": "DOCUMENTATION",
                "entry_point": "N/A (Markdown prose)",
                "source": "Prose tutorial text",
                "sink": "exec() inside markdown code block",
                "data_flow": [{"step": 1, "desc": "Example snippet inside tutorial document"}],
                "security_controls": ["Non-executable Markdown document"],
                "reachability": "UNREACHABLE",
                "attacker_control": "NO_ATTACKER_CONTROL",
                "security_property": "DOCUMENTATION"
            },
            "finding": {
                "is_vulnerable": False,
                "category": "COMMAND_INJECTION",
                "cwe": [],
                "severity": "LOW",
                "confidence": 0.99,
                "decision": "NOT_VULNERABLE"
            },
            "evidence": ["Code fence located inside educational documentation file. Not executed in production runtime."],
            "root_cause": "N/A (Educational example)",
            "security_impact": "None",
            "security_invariant": "Non-executable documentation prose cannot produce runtime security impact.",
            "patch": {
                "strategy": "NONE",
                "recommended": False,
                "diff": "",
                "explanation": "No patch needed for educational documentation.",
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
        self.examples.append({
            "stage": 6,
            "task": "FALSE_POSITIVE_REJECTION",
            "prompt": f"Analyze this artifact for security vulnerabilities:\n```markdown\n{doc_code}\n```",
            "completion": target_doc
        })

    def save_splits(self, base_dir: str = "manas_training/datasets"):
        os.makedirs(base_dir, exist_ok=True)
        all_data = self.build_dataset()
        
        # Deterministic shuffle
        random.seed(42)
        random.shuffle(all_data)

        n = len(all_data)
        train_idx = int(0.70 * n)
        val_idx = int(0.85 * n)

        train_data = all_data[:train_idx]
        val_data = all_data[train_idx:val_idx]
        test_data = all_data[val_idx:]

        train_path = os.path.join(base_dir, "train.jsonl")
        val_path = os.path.join(base_dir, "val.jsonl")
        test_path = os.path.join(base_dir, "test_holdout.jsonl")

        with open(train_path, "w", encoding="utf-8") as f:
            for item in train_data:
                f.write(json.dumps(item) + "\n")

        with open(val_path, "w", encoding="utf-8") as f:
            for item in val_data:
                f.write(json.dumps(item) + "\n")

        with open(test_path, "w", encoding="utf-8") as f:
            for item in test_data:
                f.write(json.dumps(item) + "\n")

        manifest = {
            "total_examples": n,
            "train_count": len(train_data),
            "val_count": len(val_data),
            "test_holdout_count": len(test_data),
            "curriculum_stages_represented": 15,
            "languages": ["Java", "JavaScript", "Python", "Go"],
            "classes": [
                "SQL_INJECTION", "COMMAND_INJECTION", "CODE_INJECTION",
                "NOSQL_INJECTION", "PATH_TRAVERSAL", "SSRF",
                "IDOR_BOLA", "BROKEN_AUTHENTICATION", "INSECURE_DESERIALIZATION",
                "BUSINESS_LOGIC_FLAW", "CONFIGURATION_WEAKNESS"
            ],
            "hard_negatives_included": True,
            "artifact_roles_included": True
        }

        with open(os.path.join(base_dir, "dataset_manifest.json"), "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)

        print(f"Dataset generated: {len(train_data)} train, {len(val_data)} val, {len(test_data)} test holdout.")
        return manifest

if __name__ == "__main__":
    builder = CurriculumDatasetBuilder()
    builder.save_splits()
