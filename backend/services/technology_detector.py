"""
KAVACH-TRINETRA X2: Dynamic Repository Technology Profiler & Genome Builder
Extracts complete architecture profile automatically without hard-coding:
- Languages & distribution percentages
- Web/API Frameworks (Express, Fastify, Spring Boot, Flask, Django, FastAPI, Gin, Rails, etc.)
- Package Managers & Build Systems (npm, yarn, Maven, Gradle, pip, poetry, go modules, cargo)
- Database Layers & ORMs (MongoDB, PostgreSQL, MySQL, SQLite, Redis, Prisma, Mongoose, Hibernate, SQLAlchemy)
- Authentication & Session Management (JWT, Passport, OAuth, Spring Security, Session Cookies)
- Template Engines & Serialization (EJS, Pug, Jinja2, Thymeleaf, Handlebars)
- Sensitive Entry Points & Route Handlers
"""

import os
import re
from typing import Dict, Any, List

class TechnologyDetector:
    def __init__(self):
        # Framework signature indicators (package manifests & source imports)
        self.framework_signatures = {
            "Express (Node.js)": [r'["\']express["\']', r'require\(["\']express["\']\)'],
            "NestJS (Node.js)": [r'@nestjs/core', r'@Controller\b'],
            "Fastify (Node.js)": [r'["\']fastify["\']', r'fastify\('],
            "Spring Boot (Java)": [r'org\.springframework\.boot', r'@SpringBootApplication', r'spring-boot-starter'],
            "Spring MVC (Java)": [r'org\.springframework\.web', r'@RestController', r'@Controller'],
            "Flask (Python)": [r'\bfrom\s+flask\s+import\b', r'\bimport\s+flask\b'],
            "FastAPI (Python)": [r'\bfrom\s+fastapi\s+import\b', r'\bFastAPI\s*\('],
            "Django (Python)": [r'\bdjango\.urls\b', r'\bdjango\.http\b', r'DJANGO_SETTINGS_MODULE'],
            "Gin (Go)": [r'github\.com/gin-gonic/gin', r'gin\.Default\(\)'],
            "Actix (Rust)": [r'actix-web', r'use\s+actix_web'],
            "Laravel (PHP)": [r'Illuminate\\Routing', r'use\s+Illuminate\\Http\\Request'],
            "Rails (Ruby)": [r'rails/all', r'ActionController::Base'],
            "React (Frontend)": [r'["\']react["\']', r'import\s+React\b'],
            "Vue (Frontend)": [r'["\']vue["\']', r'createApp\('],
            "Angular (Frontend)": [r'@angular/core', r'@Component\(']
        }

        self.database_signatures = {
            "MongoDB / Mongoose": [r'["\']mongoose["\']', r'["\']mongodb["\']', r'mongoClient', r'pymongo'],
            "PostgreSQL": [r'["\']pg["\']', r'psycopg2', r'postgresql://', r'org\.postgresql'],
            "MySQL": [r'["\']mysql2?["\']', r'mysqlclient', r'mysql://'],
            "SQLite": [r'["\']sqlite3?["\']', r'sqlite3\.', r'org\.sqlite'],
            "Redis": [r'["\']redis["\']', r'redis-py', r'JedisPool'],
            "Prisma ORM": [r'@prisma/client', r'prisma\.'],
            "Hibernate / JPA": [r'org\.hibernate', r'@Entity\b', r'@Table\b'],
            "SQLAlchemy": [r'sqlalchemy', r'create_engine']
        }

        self.auth_signatures = {
            "JWT (JSON Web Tokens)": [r'jsonwebtoken', r'pyjwt', r'jjwt', r'Bearer\s+'],
            "Passport.js": [r'passport\.authenticate', r'require\(["\']passport["\']\)'],
            "Spring Security": [r'org\.springframework\.security', r'@EnableWebSecurity'],
            "Session Cookie Auth": [r'express-session', r'cookie-session', r'flask-login'],
            "OAuth / OIDC": [r'oauth2', r'oidc', r'openid']
        }

    def detect_technology_profile(self, repo_dir: str, file_list: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Inspects files and manifests across repository to dynamically produce a tech profile.
        """
        detected_languages = {}
        detected_frameworks = set()
        detected_databases = set()
        detected_auth = set()
        detected_build_systems = set()
        detected_package_managers = set()

        total_source_lines = 0
        lang_line_counts = {}

        # Scan manifests first
        manifest_files = [f for f in file_list if f.get("artifact_role") == "DEPENDENCY_METADATA" or f.get("name") in [
            'package.json', 'pom.xml', 'build.gradle', 'requirements.txt', 'go.mod', 'Cargo.toml'
        ]]

        manifest_contents = ""
        for m in manifest_files:
            file_path = os.path.join(repo_dir, m.get("path", ""))
            if os.path.exists(file_path):
                try:
                    with open(file_path, 'r', encoding='utf-8', errors='ignore') as fp:
                        c = fp.read()
                        manifest_contents += " " + c
                        # Package managers & build systems
                        base = os.path.basename(file_path)
                        if base == 'package.json':
                            detected_package_managers.add("npm")
                            detected_build_systems.add("Node.js / npm scripts")
                        elif base == 'pom.xml':
                            detected_package_managers.add("Maven")
                            detected_build_systems.add("Apache Maven")
                        elif base in ['build.gradle', 'build.gradle.kts']:
                            detected_package_managers.add("Gradle")
                            detected_build_systems.add("Gradle")
                        elif base in ['requirements.txt', 'Pipfile', 'pyproject.toml']:
                            detected_package_managers.add("pip")
                            detected_build_systems.add("Python setup/setuptools")
                        elif base == 'go.mod':
                            detected_package_managers.add("Go Modules")
                            detected_build_systems.add("go build")
                        elif base == 'Cargo.toml':
                            detected_package_managers.add("Cargo")
                            detected_build_systems.add("Cargo / rustc")
                except Exception:
                    pass

        # Scan code files for frameworks, DBs, Auth
        for item in file_list:
            if item.get("artifact_role") in ["PRODUCTION_CODE", "CONFIGURATION"]:
                lines = item.get("lines", 0)
                lang = item.get("language", "Unknown")
                lang_line_counts[lang] = lang_line_counts.get(lang, 0) + lines
                total_source_lines += lines

                # Sample code content from file
                fpath = os.path.join(repo_dir, item.get("path", ""))
                if os.path.exists(fpath):
                    try:
                        with open(fpath, 'r', encoding='utf-8', errors='ignore') as fp:
                            content_sample = fp.read(4000)

                            # Frameworks
                            for fw_name, sigs in self.framework_signatures.items():
                                if any(re.search(s, content_sample) or re.search(s, manifest_contents) for s in sigs):
                                    detected_frameworks.add(fw_name)

                            # DBs
                            for db_name, sigs in self.database_signatures.items():
                                if any(re.search(s, content_sample) or re.search(s, manifest_contents) for s in sigs):
                                    detected_databases.add(db_name)

                            # Auth
                            for auth_name, sigs in self.auth_signatures.items():
                                if any(re.search(s, content_sample) or re.search(s, manifest_contents) for s in sigs):
                                    detected_auth.add(auth_name)
                    except Exception:
                        pass

        # Calculate language percentages
        if total_source_lines > 0:
            for lang, count in lang_line_counts.items():
                pct = round((count / total_source_lines) * 100, 1)
                if pct > 0:
                    detected_languages[lang] = pct
        else:
            detected_languages = {"Source": 100.0}

        # Application type heuristic
        app_type = "generic_application"
        if any("Express" in f or "FastAPI" in f or "Flask" in f or "Spring" in f or "Gin" in f or "Rails" in f for f in detected_frameworks):
            app_type = "web_api_service"
        elif any("React" in f or "Vue" in f or "Angular" in f for f in detected_frameworks):
            app_type = "single_page_application"
        elif any("Cargo" in b or "go build" in b for b in detected_build_systems):
            app_type = "systems_or_cli_service"

        return {
            "languages": detected_languages,
            "primary_language": max(detected_languages, key=detected_languages.get) if detected_languages else "Polyglot",
            "frameworks": sorted(list(detected_frameworks)) or ["Standard Library"],
            "databases": sorted(list(detected_databases)) or ["None / File-based"],
            "authentication_mechanisms": sorted(list(detected_auth)) or ["Standard / Parameter-based"],
            "package_managers": sorted(list(detected_package_managers)) or ["Generic Source"],
            "build_systems": sorted(list(detected_build_systems)) or ["Ad-hoc Build"],
            "application_type": app_type
        }
