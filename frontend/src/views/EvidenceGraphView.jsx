import React, { useState } from 'react';
import { Network, CheckCircle2, ArrowRight, ShieldCheck, Database, FileText, Lock, ChevronRight } from 'lucide-react';

export default function EvidenceGraphView({ graphData }) {
  const [selectedNodeId, setSelectedNodeId] = useState('NODE-FND');

  const nodes = [
    { id: "NODE-TGT", type: "TARGET", label: "Target Codebase", value: "OWASP/NodeGoat", hash: "sha256:7f83b165...", details: "Ingested via git clone, master branch" },
    { id: "NODE-SRC", type: "SOURCE_HASH", label: "Canonical Source Hash", value: "e6a10c7b...", hash: "sha256:7f83b1657ff1fc...", details: "Deterministic tree hash of 124 files" },
    { id: "NODE-FND", type: "FINDING", label: "CWE-95 Eval Injection", value: "allocations.js:84", hash: "sha256:f124ba9842f1b...", details: "Fused from Eye 1 AST, Eye 2 trace, Eye 3 AFL++" },
    { id: "NODE-REP", type: "REPRODUCTION", label: "PRAHAAR Sandbox Replay", value: "Exit Code 0 (Exploit Verified)", hash: "sha256:4d8123e4a90f...", details: "Captured standard output exploit marker, awarded A1" },
    { id: "NODE-RTC", type: "ROOT_CAUSE", label: "MANAS Causal Model", value: "Local Qwen 2.5", hash: "sha256:c984ff1098de...", details: "Hypothesis: eval string interpolation replaced by parseInt" },
    { id: "NODE-PTC", type: "CANDIDATE_PATCH", label: "Patch B (Root-Cause)", value: "Safe Integer Arithmetic", hash: "sha256:88a12c4091a1...", details: "Released from escrow to Patch Arena twins" },
    { id: "NODE-ARN", type: "ARENA_TRIAL", label: "Patch Arena Twins", value: "5/5 Challenge Trials Pass", hash: "sha256:ba4190c102b4...", details: "Neutralized exploit, passed 5,000 mutations" },
    { id: "NODE-TST", type: "TESTS", label: "Regression Suite", value: "42/42 Pass (0 Regressions)", hash: "sha256:09fe821aa90...", details: "Protected test suite completely preserved (A2)" },
    { id: "NODE-MSC", type: "MISSION_CHECKS", label: "MSC 2.0 Invariants", value: "Auth & Latency Preserved", hash: "sha256:1a843bb0091...", details: "All 4 critical flows verified, latency delta +0.4%" },
    { id: "NODE-NET", type: "NETRA_JUDGMENT", label: "NETRA Judge A5", value: "UD: 0.008 <= 0.250", hash: "sha256:e771c9980a3...", details: "Assurance Ladder certified at A5 Mission Preserved" },
    { id: "NODE-PRM", type: "PRAMAAN", label: "Proof Capsule", value: "Cryptographically Sealed", hash: "sha256:55f019b88231...", details: "Merkle root computed and anchored to blockchain block" }
  ];

  const selectedNode = nodes.find(n => n.id === selectedNodeId) || nodes[2];

  const getNodeColor = (type) => {
    switch (type) {
      case 'TARGET':
      case 'SOURCE_HASH': return '#00D4FF';
      case 'FINDING': return '#FF3B6E';
      case 'REPRODUCTION': return '#FFA500';
      case 'ROOT_CAUSE': return '#00D4FF';
      case 'CANDIDATE_PATCH':
      case 'ARENA_TRIAL': return '#00FF88';
      case 'TESTS':
      case 'MISSION_CHECKS': return '#00FF88';
      case 'NETRA_JUDGMENT': return '#00FF88';
      case 'PRAMAAN': return '#A855F7';
      default: return '#00D4FF';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div className="section-label">Cryptographic Lineage Plane</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <Network size={24} color="#00D4FF" />
              <span>Evidence Graph & Provenance Chain</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              Machine-readable cryptographic provenance chain connecting Target ➔ Finding ➔ Reproduction ➔ Causal Reasoning ➔ Patch ➔ Arena ➔ NETRA ➔ PRAMAAN.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-cyan">{nodes.length} LINEAGE NODES</span>
            <span className="badge badge-violet">MERKLE ROOT ANCHORED</span>
          </div>
        </div>
      </div>

      {/* Interactive Lineage Flowchart View */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <div className="section-label">Interactive Lineage Walkway</div>
        <div style={{
          display: 'flex',
          gap: '10px',
          overflowX: 'auto',
          padding: '16px 4px',
          alignItems: 'center'
        }}>
          {nodes.map((node, i) => {
            const color = getNodeColor(node.type);
            const isSelected = node.id === selectedNodeId;
            return (
              <React.Fragment key={node.id}>
                <div
                  onClick={() => setSelectedNodeId(node.id)}
                  className="glass-card"
                  style={{
                    minWidth: '180px',
                    padding: '14px',
                    border: isSelected ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.08)',
                    background: isSelected ? 'rgba(0, 212, 255, 0.12)' : 'rgba(14, 23, 44, 0.7)',
                    boxShadow: isSelected ? `0 0 16px ${color}` : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    flexShrink: 0
                  }}
                >
                  <div style={{ fontSize: '0.62rem', fontFamily: 'JetBrains Mono', color: color, textTransform: 'uppercase', fontWeight: 700 }}>
                    {node.type}
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
                    {node.label}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {node.value}
                  </div>
                  <div style={{ fontSize: '0.62rem', fontFamily: 'JetBrains Mono', color: '#A855F7', marginTop: '8px' }}>
                    {node.hash.slice(0, 14)}...
                  </div>
                </div>

                {i < nodes.length - 1 && (
                  <ArrowRight size={18} color="#00D4FF" style={{ flexShrink: 0, opacity: 0.6 }} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Node Forensic Inspection Panel */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="section-label">Forensic Node Claims & Cryptographic Verification</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff' }}>
            {selectedNode.label} ({selectedNode.id})
          </h3>
          <span className="badge badge-cyan">{selectedNode.type}</span>
        </div>

        <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px', fontSize: '0.78rem', fontFamily: 'JetBrains Mono' }}>
          <div className="glass-card">
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b' }}>Authoritative Value</div>
            <div style={{ fontSize: '0.85rem', color: '#00D4FF', fontWeight: 700, marginTop: '2px' }}>
              {selectedNode.value}
            </div>
          </div>

          <div className="glass-card">
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b' }}>Cryptographic Hash</div>
            <div style={{ fontSize: '0.85rem', color: '#A855F7', marginTop: '2px', wordBreak: 'break-all' }}>
              {selectedNode.hash}
            </div>
          </div>

          <div className="glass-card" style={{ gridColumn: 'span 2' }}>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b' }}>Operational Context</div>
            <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '2px' }}>
              {selectedNode.details}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
