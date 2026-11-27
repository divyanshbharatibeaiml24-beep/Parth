"""
KAVACH-TRINETRA X2: Universal Security Intermediate Representation (USIR)
Language & Framework-Agnostic Security Semantics (Section 5)

Normalizes different languages/frameworks into 37 common security concepts:
- APPLICATION, SERVICE, MODULE, FUNCTION, ROUTE, CONTROLLER
- SOURCE, SINK, TRANSFORM, SANITIZER, VALIDATOR
- AUTHENTICATION, AUTHORIZATION, TRUST_BOUNDARY, PRINCIPAL, ROLE, RESOURCE, OBJECT
- DATABASE, QUERY, FILESYSTEM, FILE, NETWORK, URL, PROCESS, COMMAND, TEMPLATE
- SERIALIZER, DESERIALIZER, SESSION, TOKEN, SECRET, CRYPTO_OPERATION
- DEPENDENCY, CONFIGURATION, STATE_TRANSITION, TEST, SECURITY_INVARIANT
"""

from enum import Enum
from typing import Dict, Any, List, Optional
import re

class UniversalEntityType(str, Enum):
    APPLICATION = "APPLICATION"
    SERVICE = "SERVICE"
    MODULE = "MODULE"
    FUNCTION = "FUNCTION"
    ROUTE = "ROUTE"
    CONTROLLER = "CONTROLLER"
    SOURCE = "SOURCE"
    SINK = "SINK"
    TRANSFORM = "TRANSFORM"
    SANITIZER = "SANITIZER"
    VALIDATOR = "VALIDATOR"
    AUTHENTICATION = "AUTHENTICATION"
    AUTHORIZATION = "AUTHORIZATION"
    TRUST_BOUNDARY = "TRUST_BOUNDARY"
    PRINCIPAL = "PRINCIPAL"
    ROLE = "ROLE"
    RESOURCE = "RESOURCE"
    OBJECT = "OBJECT"
    DATABASE = "DATABASE"
    QUERY = "QUERY"
    FILESYSTEM = "FILESYSTEM"
    FILE = "FILE"
    NETWORK = "NETWORK"
    URL = "URL"
    PROCESS = "PROCESS"
    COMMAND = "COMMAND"
    TEMPLATE = "TEMPLATE"
    SERIALIZER = "SERIALIZER"
    DESERIALIZER = "DESERIALIZER"
    SESSION = "SESSION"
    TOKEN = "TOKEN"
    SECRET = "SECRET"
    CRYPTO_OPERATION = "CRYPTO_OPERATION"
    DEPENDENCY = "DEPENDENCY"
    CONFIGURATION = "CONFIGURATION"
    STATE_TRANSITION = "STATE_TRANSITION"
    TEST = "TEST"
    SECURITY_INVARIANT = "SECURITY_INVARIANT"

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
    DEPENDENCY_METADATA = "DEPENDENCY_METADATA"
    STATIC_ASSET = "STATIC_ASSET"
    BINARY_ASSET = "BINARY_ASSET"
    UNKNOWN = "UNKNOWN"

class FindingState(str, Enum):
    SIGNAL = "SIGNAL"
    CORROBORATED = "CORROBORATED"
    REPRODUCED = "REPRODUCED"
    CONFIRMED = "CONFIRMED"
    REJECTED = "REJECTED"
    INCONCLUSIVE = "INCONCLUSIVE"
    NOT_APPLICABLE = "NOT_APPLICABLE"

class FindingSeverity(str, Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"

class FindingConfidence(str, Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"

class FalsePositiveReason(str, Enum):
    DOCUMENTATION = "DOCUMENTATION"
    EXAMPLE_CODE = "EXAMPLE_CODE"
    TEST_CODE = "TEST_CODE"
    VENDOR_CODE = "VENDOR_CODE"
    GENERATED_CODE = "GENERATED_CODE"
    BINARY_ASSET = "BINARY_ASSET"
    NO_ATTACKER_CONTROL = "NO_ATTACKER_CONTROL"
    SAFE_PARAMETERIZATION = "SAFE_PARAMETERIZATION"
    SANITIZED = "SANITIZED"
    AUTHORIZATION_PRESENT = "AUTHORIZATION_PRESENT"
    UNREACHABLE = "UNREACHABLE"
    NO_SECURITY_IMPACT = "NO_SECURITY_IMPACT"
    FALSE_PATTERN = "FALSE_PATTERN"
    REPRODUCTION_FAILED = "REPRODUCTION_FAILED"
    NOT_APPLICABLE = "NOT_APPLICABLE"
    INSUFFICIENT_EVIDENCE = "INSUFFICIENT_EVIDENCE"

class SecurityCategory(str, Enum):
    COMMAND_INJECTION = "COMMAND_INJECTION"
    OS_COMMAND_ARGUMENT_INJECTION = "OS_COMMAND_ARGUMENT_INJECTION"
    SQL_INJECTION = "SQL_INJECTION"
    NOSQL_INJECTION = "NOSQL_INJECTION"
    CODE_INJECTION = "CODE_INJECTION"
    TEMPLATE_INJECTION = "TEMPLATE_INJECTION"
    LDAP_INJECTION = "LDAP_INJECTION"
    XPATH_INJECTION = "XPATH_INJECTION"
    EXPRESSION_LANGUAGE_INJECTION = "EXPRESSION_LANGUAGE_INJECTION"
    HEADER_INJECTION = "HEADER_INJECTION"
    LOG_INJECTION = "LOG_INJECTION"
    CRLF_INJECTION = "CRLF_INJECTION"
    XSS = "XSS"
    PATH_TRAVERSAL = "PATH_TRAVERSAL"
    PATH_FILE_WRITE = "PATH_FILE_WRITE"
    SSRF = "SSRF"
    IDOR_BOLA = "IDOR_BOLA"
    BROKEN_AUTHENTICATION = "BROKEN_AUTHENTICATION"
    BROKEN_AUTHORIZATION = "BROKEN_AUTHORIZATION"
    INSECURE_DESERIALIZATION = "INSECURE_DESERIALIZATION"
    SECRETS_EXPOSURE = "SECRETS_EXPOSURE"
    CRYPTOGRAPHIC_WEAKNESS = "CRYPTOGRAPHIC_WEAKNESS"
    BUSINESS_LOGIC_FLAW = "BUSINESS_LOGIC_FLAW"
    DEPENDENCY_VULNERABILITY = "DEPENDENCY_VULNERABILITY"
    CONFIGURATION_WEAKNESS = "CONFIGURATION_WEAKNESS"

# Universal Language Adapters mapping AST constructs to USIR entities
UNIVERSAL_LANGUAGE_PATTERNS = {
    "javascript": {
        "sources": [
            r'req\.(query|body|params|headers|cookies|files)',
            r'process\.env\.[A-Z0-9_]+',
            r'window\.location\.(search|hash|pathname)'
        ],
        "sinks": {
            SecurityCategory.CODE_INJECTION: [r'\beval\s*\(', r'new\s+Function\s*\(', r'vm\.(runInThisContext|runInNewContext)\s*\('],
            SecurityCategory.COMMAND_INJECTION: [r'child_process\.(exec|execSync|spawn|spawnSync)\s*\(', r'\bexec\s*\('],
            SecurityCategory.NOSQL_INJECTION: [r'collection\.(find|findOne|update|remove)\s*\(\s*req\.', r'\$where\s*:\s*req\.'],
            SecurityCategory.SQL_INJECTION: [r'db\.(query|execute)\s*\(\s*["\'].*\+', r'sequelize\.query\s*\(\s*["\'].*\+'],
            SecurityCategory.PATH_TRAVERSAL: [r'fs\.(readFile|createReadStream|readFileSync)\s*\(.*req\.', r'path\.join\s*\(.*req\.'],
            SecurityCategory.PATH_FILE_WRITE: [r'fs\.(writeFile|writeFileSync|createWriteStream)\s*\(.*req\.'],
            SecurityCategory.SSRF: [r'(axios|fetch|request|http\.get)\s*\(.*req\.'],
            SecurityCategory.XSS: [r'res\.(send|write)\s*\(.*req\.', r'innerHTML\s*=\s*']
        },
        "sanitizers": [
            r'parseInt\s*\(', r'Number\s*\(', r'validator\.escape\s*\(', r'DOMPurify\.sanitize\s*\(',
            r'encodeURIComponent\s*\(', r'path\.basename\s*\('
        ],
        "validators": [
            r'typeof\s+.*===', r'Array\.isArray\s*\(', r'schema\.validate\s*\(', r'Joi\.', r'zod\.'
        ]
    },
    "python": {
        "sources": [
            r'request\.(GET|POST|args|form|json|values|headers|cookies|files)',
            r'os\.environ(\.get)?\s*\[',
            r'sys\.argv\['
        ],
        "sinks": {
            SecurityCategory.CODE_INJECTION: [r'\beval\s*\(', r'\bexec\s*\(', r'__import__\s*\('],
            SecurityCategory.COMMAND_INJECTION: [r'subprocess\.(Popen|run|call|check_output)\s*\(.*shell\s*=\s*True', r'os\.system\s*\(', r'os\.popen\s*\('],
            SecurityCategory.SQL_INJECTION: [r'cursor\.execute\s*\(\s*f["\']', r'cursor\.execute\s*\(\s*["\'].*%\s*'],
            SecurityCategory.INSECURE_DESERIALIZATION: [r'pickle\.(loads|load)\s*\(', r'yaml\.(load|unsafe_load)\s*\(', r'marshal\.loads\s*\('],
            SecurityCategory.PATH_TRAVERSAL: [r'open\s*\(.*request\.', r'send_file\s*\(.*request\.'],
            SecurityCategory.SSRF: [r'requests\.(get|post|request)\s*\(.*request\.', r'urllib\.request\.urlopen\s*\(.*request\.']
        },
        "sanitizers": [
            r'int\s*\(', r'float\s*\(', r'shlex\.quote\s*\(', r'html\.escape\s*\(', r'secure_filename\s*\('
        ],
        "validators": [
            r'isinstance\s*\(', r'pydantic', r'marshmallow'
        ]
    },
    "java": {
        "sources": [
            r'@RequestParam', r'@PathVariable', r'@RequestBody', r'@RequestHeader',
            r'request\.getParameter\s*\(', r'request\.getHeader\s*\('
        ],
        "sinks": {
            SecurityCategory.CODE_INJECTION: [r'ScriptEngineManager', r'eval\s*\('],
            SecurityCategory.COMMAND_INJECTION: [r'Runtime\.getRuntime\(\)\.exec\s*\(', r'ProcessBuilder\s*\('],
            SecurityCategory.SQL_INJECTION: [r'Statement\.executeQuery\s*\(.*\+', r'createQuery\s*\(.*\+'],
            SecurityCategory.INSECURE_DESERIALIZATION: [r'readObject\s*\(', r'XMLDecoder', r'ObjectMapper\.enableDefaultTyping'],
            SecurityCategory.PATH_TRAVERSAL: [r'new\s+File\s*\(.*request\.', r'Paths\.get\s*\(.*request\.'],
            SecurityCategory.SSRF: [r'HttpClient', r'HttpURLConnection', r'RestTemplate']
        },
        "sanitizers": [
            r'Integer\.parseInt\s*\(', r'ESAPI\.encoder\(\)', r'UriUtils\.encode'
        ],
        "validators": [
            r'@Valid', r'@NotNull', r'@Pattern'
        ]
    },
    "go": {
        "sources": [
            r'r\.URL\.Query\(\)', r'r\.FormValue\(', r'c\.Query\(', r'c\.Param\(', r'c\.BindJSON\('
        ],
        "sinks": {
            SecurityCategory.COMMAND_INJECTION: [r'exec\.Command\s*\(', r'exec\.CommandContext\s*\('],
            SecurityCategory.SQL_INJECTION: [r'db\.Query\s*\(.*fmt\.Sprintf', r'db\.Exec\s*\(.*\+'],
            SecurityCategory.PATH_TRAVERSAL: [r'os\.Open\s*\(.*r\.', r'ioutil\.ReadFile\s*\(.*r\.'],
            SecurityCategory.SSRF: [r'http\.Get\s*\(.*r\.', r'http\.NewRequest\s*\(.*r\.']
        },
        "sanitizers": [
            r'strconv\.Atoi\s*\(', r'filepath\.Clean\s*\(', r'url\.QueryEscape\s*\('
        ],
        "validators": [
            r'validator\.New\(\)'
        ]
    }
}
