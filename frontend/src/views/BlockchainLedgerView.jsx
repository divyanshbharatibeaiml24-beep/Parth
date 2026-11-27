import React, { useState } from 'react';
import { Blocks, ShieldCheck, CheckCircle2, AlertTriangle, RefreshCw, Lock, Link, AlertOctagon } from 'lucide-react';

export default function BlockchainLedgerView({ blocksData, onAuditLedger }) {
  const [auditResult, setAuditResult] = useState(null);
  const [isAuditing, setIsAuditing] = useState(false);

  const blocks = blocksData || [
    {
      index: 0,
      timestamp: "2026-10-01T00:00:00Z",
      previous_hash: "0000000000000000000000000000000000000000000000000000000000000000",
      merkle_root: "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      quantum_nonce: "QN-0x4F92A1",
      assurance_level: "A0_GENESIS",
      run_id: "RUN-GENESIS-000",
      target_name: "GENESIS_ANCHOR_SYSTEM",
      payload_summary: "KAVACH-TRINETRA X2 Genesis Ledger Anchor initialized with PRAMAAN seal.",
      block_hash: "sha256:7f01c90184b2...",
      verified: true
    },
    {
      index: 1,
      timestamp: "2026-10-05T12:35:00Z",
      previous_hash: "sha256:7f01c90184b2...",
      merkle_root: "sha256:55f019b88231...",
      quantum_nonce: "QN-0x1101-9B84E1A0",
      assurance_level: "A5",
      run_id: "RUN-20261005-A5",
      target_name: "TARGET-REPOSITORY",
      payload_summary: "Patch B promoted with A5 Assurance for CWE-95 Eval Injection.",
      block_hash: "sha256:e88a10982bb1...",
      verified: true
    }
  ];

  const handleAudit = async () => {
    setIsAuditing(true);
    try {
      const res = await onAuditLedger();
      setAuditResult(res);
    } catch (e) {
      setAuditResult({ audit_status: "AUDIT_FAILED", chain_valid: false, reason: e.message });
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div className="section-label" style={{ color: '#A855F7' }}>SECTION 43 IMMUTABLE AUDIT TRAIL</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <Blocks size={24} color="#A855F7" />
              <span>Tamper-Evident Evidence Ledger</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              Append-only tamper-evident SHA-256 hash-chained ledger anchoring every PRAMAAN Proof Capsule, test result, and NETRA judgment.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              onClick={handleAudit}
              disabled={isAuditing}
              className="btn-primary"
              style={{ background: 'linear-gradient(135deg, #A855F7, #6B21A8)', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <RefreshCw size={14} className={isAuditing ? 'animate-spin' : ''} />
              {isAuditing ? "Auditing Hash Links..." : "Audit Ledger Integrity"}
            </button>
          </div>
        </div>

        {/* Audit Result Display */}
        {auditResult && (
          <div style={{
            marginTop: '16px',
            padding: '12px 16px',
            borderRadius: '6px',
            background: auditResult.chain_valid ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 59, 110, 0.1)',
            border: `1px solid ${auditResult.chain_valid ? '#00FF88' : '#FF3B6E'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            {auditResult.chain_valid ? <CheckCircle2 color="#00FF88" size={20} /> : <AlertOctagon color="#FF3B6E" size={20} />}
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: auditResult.chain_valid ? '#00FF88' : '#FF3B6E' }}>
                {auditResult.audit_status} — {auditResult.chain_valid ? "ALL BLOCKS VERIFIED CRYPTOGRAPHICALLY SECURE" : "INTEGRITY VIOLATION DETECTED"}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '2px' }}>
                Verified {auditResult.total_blocks_checked} blocks. Merkle linkages verified.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Ledger Block Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {blocks.map((b, idx) => (
          <div key={idx} className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #A855F7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderBottom: '1px solid rgba(168, 85, 247, 0.2)', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="badge badge-purple" style={{ fontSize: '0.85rem' }}>Block #{b.index}</span>
                <span className="badge badge-green">{b.assurance_level}</span>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Target: <strong style={{ color: '#fff' }}>{b.target_name}</strong></span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'JetBrains Mono' }}>
                {b.timestamp}
              </div>
            </div>

            <div style={{ marginTop: '14px', fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.5 }}>
              {b.payload_summary}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginTop: '16px', fontSize: '0.75rem', fontFamily: 'JetBrains Mono' }}>
              <div className="glass-card" style={{ padding: '10px' }}>
                <div style={{ color: '#64748b', fontSize: '0.65rem', textTransform: 'uppercase' }}>Block Hash (SHA-256)</div>
                <div style={{ color: '#00D4FF', marginTop: '4px', wordBreak: 'break-all' }}>{b.block_hash}</div>
              </div>
              <div className="glass-card" style={{ padding: '10px' }}>
                <div style={{ color: '#64748b', fontSize: '0.65rem', textTransform: 'uppercase' }}>Previous Hash</div>
                <div style={{ color: '#94a3b8', marginTop: '4px', wordBreak: 'break-all' }}>{b.previous_hash}</div>
              </div>
              <div className="glass-card" style={{ padding: '10px' }}>
                <div style={{ color: '#64748b', fontSize: '0.65rem', textTransform: 'uppercase' }}>Evidence Merkle Root</div>
                <div style={{ color: '#00FF88', marginTop: '4px', wordBreak: 'break-all' }}>{b.merkle_root}</div>
              </div>
              <div className="glass-card" style={{ padding: '10px' }}>
                <div style={{ color: '#64748b', fontSize: '0.65rem', textTransform: 'uppercase' }}>Quantum Hadamard Entropy Nonce</div>
                <div style={{ color: '#A855F7', marginTop: '4px' }}>{b.quantum_nonce}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
