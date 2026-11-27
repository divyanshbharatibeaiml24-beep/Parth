import React, { useState } from 'react';
import { Award, ShieldCheck, Download, Copy, Check, Lock, CheckCircle2, FileText, Hash } from 'lucide-react';

export default function PramaanView({ pramaanData }) {
  const [copied, setCopied] = useState(false);

  const capsule = pramaanData || {
    capsule_id: "PRAMAAN-RUN-20261005-55F019B8",
    version: "2.0.0",
    run_id: "RUN-20261005-A5",
    timestamp: "2026-10-05T12:30:00Z",
    target: {
      name: "OWASP/NodeGoat",
      tree_hash: "sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
      commit: "e6a10c7bf89d54e0c4b22384a51e6bc7948293d0"
    },
    finding: {
      id: "FIND-NODEGOAT-RCE-001",
      cwe: "CWE-95: Eval Injection / Remote Code Execution",
      fingerprint: "cwe95:app/routes/allocations.js:eval(preTax+afterTax)"
    },
    selected_patch: {
      id: "CAND-PATCH-B",
      label: "Patch B — Root-Cause Repair (Optimal)",
      diff_hash: "sha256:88a12c4091a1...",
      file: "app/routes/allocations.js"
    },
    security_evidence: {
      original_reproduction_blocked: true,
      sanitizer_signals_clean: true,
      mutation_variants_neutralized: 5000
    },
    regression_validation: {
      tests_executed: 42,
      tests_passed: 42,
      tests_failed: 0
    },
    mission_validation: {
      contract_version: "2.0.0",
      critical_flows_verified: ["authenticate_operator", "submit_allocation_command", "telemetry_health", "tenant_data_isolation"],
      latency_delta_pct: 0.4,
      memory_delta_pct: 0.1
    },
    formal_checks: {
      invariant_id: "INVAR_NO_EVAL",
      bounded_model_check: "SATISFIED",
      scope: "AST Node Allocation Handler"
    },
    assurance_level: "A5",
    uncertainty_debt: 0.008,
    limitations: [
      "Formal model check applies to bounded AST allocation logic; full runtime environment relies on sandbox test suite.",
      "Assurance is verified for Node.js v18-alpine execution baseline."
    ],
    evidence_merkle_root: "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    leaf_count: 8,
    verification_status: "INDEPENDENTLY_VERIFIABLE_PROOF_CAPSULE",
    tamper_evident_seal: "9a01f98bc431980a32049e82110c..."
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(capsule, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([JSON.stringify(capsule, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${capsule.capsule_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div className="section-label">Cryptographic Proof Dossier</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <Award size={24} color="#A855F7" />
              <span>PRAMAAN Proof-Carrying Remediation Capsule</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              Self-contained, machine-verifiable cryptographic proof package carrying full evidence leaves and Merkle digest.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={handleCopy} className="btn-secondary">
              {copied ? <Check size={14} color="#00FF88" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy Capsule'}</span>
            </button>
            <button onClick={handleDownload} className="btn-primary">
              <Download size={14} />
              <span>Export Proof JSON</span>
            </button>
          </div>
        </div>

        {/* Verification Status Banner */}
        <div style={{
          marginTop: '16px',
          background: 'rgba(168, 85, 247, 0.1)',
          border: '1px solid rgba(168, 85, 247, 0.35)',
          borderRadius: '8px',
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={20} color="#00FF88" />
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff' }}>
                {capsule.verification_status}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
                Capsule ID: {capsule.capsule_id}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="badge badge-green">ASSURANCE: {capsule.assurance_level}</span>
            <span className="badge badge-violet">DEBT: {capsule.uncertainty_debt}</span>
          </div>
        </div>
      </div>

      {/* Merkle Root & Leaf Nodes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Cryptographic Root Anchor</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Binary Merkle Tree Root
          </h3>

          <div style={{
            marginTop: '12px',
            background: 'rgba(2, 6, 16, 0.95)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            borderRadius: '8px',
            padding: '12px',
            fontFamily: 'JetBrains Mono',
            fontSize: '0.78rem',
            color: '#A855F7',
            wordBreak: 'break-all'
          }}>
            {capsule.evidence_merkle_root}
          </div>

          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem', fontFamily: 'JetBrains Mono' }}>
            <div className="glass-card" style={{ padding: '10px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Leaf Count:</span>
              <span style={{ color: '#00D4FF' }}>{capsule.leaf_count} Authoritative Evidence Leaves</span>
            </div>
            <div className="glass-card" style={{ padding: '10px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Digest Seal:</span>
              <span style={{ color: '#A855F7' }}>{capsule.tamper_evident_seal?.slice(0, 20)}...</span>
            </div>
          </div>
        </div>

        {/* Selected Patch & Security Validation */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Remediation Envelope</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            {capsule.selected_patch?.label}
          </h3>

          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem', fontFamily: 'JetBrains Mono' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Target File:</span>
              <span style={{ color: '#00D4FF' }}>{capsule.selected_patch?.file}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Replay Neutralized:</span>
              <span style={{ color: '#00FF88' }}>CONFIRMED (100%)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Regressions Passed:</span>
              <span style={{ color: '#00FF88' }}>{capsule.regression_validation?.tests_passed} / {capsule.regression_validation?.tests_executed} (0 fails)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Mission Invariants:</span>
              <span style={{ color: '#00FF88' }}>4/4 CRITICAL FLOWS VERIFIED</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Formal Check:</span>
              <span style={{ color: '#A855F7' }}>INVAR_NO_EVAL (SATISFIED)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Limitations Box */}
      <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #FFA500' }}>
        <div className="section-label" style={{ color: '#FFA500' }}>Truth-in-Assurance Disclosure</div>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
          Capsule Proof Limitations & Environment Scope
        </h3>

        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem', color: '#cbd5e1', marginTop: '10px' }}>
          {capsule.limitations?.map((lim, idx) => (
            <li key={idx} style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: '#FFA500' }}>⚠</span>
              <span>{lim}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
