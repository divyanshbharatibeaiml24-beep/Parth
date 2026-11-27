import React, { useState } from 'react';
import { Hammer, GitCommit, ShieldCheck, AlertTriangle, Lock, FileCode, CheckCircle2 } from 'lucide-react';

export default function PatchForgeView({ candidatesData }) {
  const [selectedCandidateId, setSelectedCandidateId] = useState('CAND-PATCH-B');
  const candidates = candidatesData || [];

  const selectedCandidate = candidates.find(c => c.id === selectedCandidateId) || candidates[1] || {
    id: "CAND-PATCH-B",
    label: "Patch B — Root-Cause Repair (Optimal)",
    strategy: "Complete eval elimination with NaN & range validation",
    diff: "--- a/app/routes/allocations.js\n+++ b/app/routes/allocations.js\n@@ -83,5 +83,11 @@\n     var preTax = req.body.preTax;\n     var afterTax = req.body.afterTax;\n-    var total = eval(preTax + ' + ' + afterTax);\n+    var preTaxNum = Number.parseInt(preTax, 10);\n+    var afterTaxNum = Number.parseInt(afterTax, 10);\n+    if (Number.isNaN(preTaxNum) || Number.isNaN(afterTaxNum) || preTaxNum < 0 || afterTaxNum < 0) {\n+        return res.status(400).json({ error: 'Allocation percentages must be non-negative integers' });\n+    }\n+    var total = preTaxNum + afterTaxNum;\n",
    diff_hash: "sha256:88a12c4091a1...",
    target_file: "app/routes/allocations.js",
    lines_added: 6,
    lines_deleted: 1,
    build_status: "PASS",
    escrow_status: "HELD_IN_ESCROW",
    risk_profile: "ZERO_REGRESSION_TARGET",
    theoretical_survivability: 0.99
  };

  const renderDiff = (diffText) => {
    if (!diffText) return null;
    return diffText.split('\n').map((line, idx) => {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        return <span key={idx} className="diff-add">{line}</span>;
      }
      if (line.startsWith('-') && !line.startsWith('---')) {
        return <span key={idx} className="diff-del">{line}</span>;
      }
      return <span key={idx} className="diff-ctx">{line}</span>;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="section-label">Candidate Synthesis & Quarantine</div>
            <div className="page-title" style={{ marginTop: '2px', fontSize: '1.25rem' }}>
              <Hammer size={20} color="#00D4FF" />
              <span>Patch Forge & Repair Escrow</span>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '4px' }}>
              Synthesizes competing repair hypotheses into quarantined patch twins. No candidate is trusted merely because it compiles!
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-amber">ALL HELD IN ESCROW</span>
            <span className="badge badge-cyan">4 CANDIDATES</span>
          </div>
        </div>

        {/* Anti-Trust Banner */}
        <div style={{
          marginTop: '10px',
          background: 'rgba(0, 212, 255, 0.08)',
          border: '1px solid rgba(0, 212, 255, 0.25)',
          borderRadius: '6px',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <Lock size={15} color="#00D4FF" style={{ flexShrink: 0 }} />
          <div style={{ fontSize: '0.72rem', color: '#f1f5f9' }}>
            <strong>ZERO-TRUST PROMOTION RULE: </strong>
            Generating a patch does not earn assurance. Every candidate must enter the isolated Counterfactual Patch Arena to battle regressions, adversarial mutations, and Mission Contract constraints.
          </div>
        </div>
      </div>

      {/* Candidates List Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
        {candidates.map((cand) => {
          const isSelected = selectedCandidate.id === cand.id;
          return (
            <div
              key={cand.id}
              onClick={() => setSelectedCandidateId(cand.id)}
              className="glass-card"
              style={{
                padding: '14px',
                border: isSelected ? '2px solid #00D4FF' : '1px solid rgba(255,255,255,0.08)',
                background: isSelected ? 'rgba(0, 212, 255, 0.12)' : 'rgba(14, 23, 44, 0.65)',
                boxShadow: isSelected ? '0 0 20px rgba(0, 212, 255, 0.2)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: '#00D4FF', fontWeight: 700 }}>
                  {cand.id}
                </span>
                <span className="badge badge-green" style={{ fontSize: '0.62rem' }}>
                  BUILD {cand.build_status}
                </span>
              </div>

              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff' }}>
                {cand.label}
              </div>

              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '6px', lineHeight: 1.3 }}>
                {cand.strategy}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', fontSize: '0.68rem', fontFamily: 'JetBrains Mono' }}>
                <span style={{ color: '#00FF88' }}>+{cand.lines_added} lines</span>
                <span style={{ color: '#FF3B6E' }}>-{cand.lines_deleted} lines</span>
                <span style={{ color: '#A855F7' }}>Escrow: HELD</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Candidate Diff Viewer */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="section-label">Semantic Code Diff & Risk Verification</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
              {selectedCandidate.label}
            </h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.72rem', fontFamily: 'JetBrains Mono', flexWrap: 'wrap' }}>
            <span style={{ color: '#64748b' }}>Target:</span>
            <span style={{ color: '#00D4FF' }}>{selectedCandidate.target_file}</span>
            <span style={{ color: '#64748b' }}>Diff Hash:</span>
            <span style={{ color: '#A855F7' }}>{selectedCandidate.diff_hash?.slice(0, 16)}...</span>

            <button
              onClick={() => {
                navigator.clipboard.writeText(selectedCandidate.diff);
                alert('Copied unified diff to clipboard!');
              }}
              className="btn-secondary"
              style={{ fontSize: '0.7rem', padding: '4px 8px' }}
            >
              Copy Diff
            </button>

            <button
              onClick={() => {
                const blob = new Blob([selectedCandidate.diff], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `kavach_${selectedCandidate.id.toLowerCase()}.patch`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="btn-primary"
              style={{ fontSize: '0.7rem', padding: '4px 10px' }}
            >
              Download .patch
            </button>
          </div>
        </div>

        <div style={{
          background: 'rgba(2, 6, 16, 0.95)',
          borderRadius: '8px',
          border: '1px solid rgba(0, 212, 255, 0.2)',
          padding: '14px',
          fontFamily: 'JetBrains Mono',
          fontSize: '0.78rem',
          lineHeight: '1.6',
          overflowX: 'auto',
          maxHeight: '360px',
          overflowY: 'auto'
        }}>
          {renderDiff(selectedCandidate.diff)}
        </div>
      </div>
    </div>
  );
}
