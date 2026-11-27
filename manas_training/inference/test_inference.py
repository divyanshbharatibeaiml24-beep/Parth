import json
from manas_training.inference.manas_engine import ManasReasoningEngine

def run_tests():
    engine = ManasReasoningEngine()

    # 1. Path traversal sample
    snippet_1 = """
    app.get('/download', (req, res) => {
        const filename = req.query.file;
        const filePath = path.join('/var/www/uploads', filename);
        const data = fs.readFileSync(filePath);
        res.send(data);
    });
    """
    res1 = engine.analyze(snippet_1, file_path="app/routes/download.js")
    print("\n--- TEST 1: Path Traversal ---")
    print(f"Is Vulnerable: {res1['finding']['is_vulnerable']}")
    print(f"CWE: {res1['finding']['cwe']}")
    print(f"Decision: {res1['finding']['decision']}")
    print(f"Invariant: {res1['security_invariant']}")
    print(f"Uncertainty: {res1['uncertainty']}")

    # 2. Hard negative: Internal command execution with static args
    snippet_2 = """
    function cleanupTemp() {
        const out = child_process.execSync('/usr/bin/find /tmp/app -name "*.tmp" -delete');
        return out.toString();
    }
    """
    res2 = engine.analyze(snippet_2, file_path="app/tasks/cleanup.js")
    print("\n--- TEST 2: Hard Negative (Internal Process Execution) ---")
    print(f"Is Vulnerable: {res2['finding']['is_vulnerable']}")
    print(f"Decision: {res2['finding']['decision']}")
    print(f"Evidence: {res2['evidence']}")

    # 3. Documentation sample (Section 32)
    snippet_3 = """
    // Example vulnerable usage in README / tutorial docs:
    // const preTax = eval(req.body.preTax);
    """
    res3 = engine.analyze(snippet_3, file_path="docs/security_examples.md")
    print("\n--- TEST 3: Documentation File Exemption ---")
    print(f"Role: {res3['analysis']['artifact_role']}")
    print(f"Is Vulnerable: {res3['finding']['is_vulnerable']}")
    print(f"Decision: {res3['finding']['decision']}")

if __name__ == "__main__":
    run_tests()
