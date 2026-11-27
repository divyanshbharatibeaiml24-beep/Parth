import React from 'react';
import { Radio, Layers, ChevronDown } from 'lucide-react';

const QUICK_PILLS = [
  { id: 'mission-control', label: 'Mission Control' },
  { id: 'software-genome', label: 'Software Genome' },
  { id: 'three-eye-discovery', label: 'Three-Eye Discovery' },
  { id: 'finding-dossiers', label: 'Finding Dossiers' },
  { id: 'prahaar', label: 'PRAHAAR Repro' },
  { id: 'manas', label: 'MANAS Reasoner' },
  { id: 'patch-forge', label: 'Patch Forge' },
  { id: 'patch-arena', label: 'Patch Arena' },
  { id: 'netra-assurance', label: 'NETRA Judge' },
  { id: 'pramaan', label: 'PRAMAAN Capsule' },
  { id: 'quantum-pqc', label: 'Quantum/PQC' },
];

export default function TopToolbar({
  activeView,
  setActiveView,
  isWsConnected,
  lastEventSeq
}) {
  return (
    <div style={{
      padding: '8px 28px',
      background: 'rgba(6, 12, 26, 0.75)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(0, 212, 255, 0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '16px',
      overflowX: 'auto'
    }}>
      {/* Quick Pills */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', padding: '4px 0' }}>
        <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginRight: '4px', whiteSpace: 'nowrap' }}>
          Quick Nav:
        </span>
        {QUICK_PILLS.map((pill) => {
          const isActive = activeView === pill.id;
          return (
            <button
              key={pill.id}
              onClick={() => setActiveView(pill.id)}
              className={`btn-pill ${isActive ? 'active' : ''}`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Module Dropdown & Live Event Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', whiteSpace: 'nowrap' }}>
        <div style={{ position: 'relative' }}>
          <select
            value={activeView}
            onChange={(e) => setActiveView(e.target.value)}
            style={{
              background: 'rgba(12, 20, 40, 0.9)',
              border: '1px solid rgba(0, 212, 255, 0.3)',
              borderRadius: '8px',
              padding: '6px 28px 6px 12px',
              color: '#00D4FF',
              fontSize: '0.78rem',
              fontWeight: 600,
              fontFamily: 'JetBrains Mono',
              outline: 'none',
              cursor: 'pointer',
              appearance: 'none',
              WebkitAppearance: 'none'
            }}
          >
            <option value="mission-control">01. Mission Control (Interactive Pipeline)</option>
            <option value="software-genome">02. Software Genome (Target Map)</option>
            <option value="three-eye-discovery">03. Three-Eye Discovery (Static, Dynamic, Fuzz)</option>
            <option value="finding-dossiers">04. Finding Dossiers (Vulnerability Records)</option>
            <option value="prahaar">05. PRAHAAR (Controlled Reproduction Lab)</option>
            <option value="manas">06. MANAS (Evidence-Grounded Reasoner)</option>
            <option value="patch-forge">07. Patch Forge (Candidates & Diffs)</option>
            <option value="patch-arena">08. Patch Arena (Counterfactual Trials)</option>
            <option value="netra-assurance">09. NETRA Assurance (A0-A5 & Debt)</option>
            <option value="mission-contract">10. Mission Contract (MSC 2.0 Invariants)</option>
            <option value="evidence-graph">11. Evidence Graph (Provenance Lineage)</option>
            <option value="pramaan">12. PRAMAAN Proof Capsule (Cryptographic Seal)</option>
            <option value="blockchain-ledger">13. Evidence Ledger (Tamper Audit)</option>
            <option value="quantum-pqc">14. Quantum Security & PQC Engine (Qiskit 2.5)</option>
            <option value="immune-memory">15. Cyber Immune Memory (Verified Vaccines)</option>
          </select>
          <ChevronDown size={14} color="#00D4FF" style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
        </div>

        {/* Live WS Status */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(3, 7, 18, 0.7)',
          padding: '5px 10px',
          borderRadius: '6px',
          border: '1px solid rgba(0, 255, 136, 0.25)',
          fontSize: '0.68rem',
          fontFamily: 'JetBrains Mono',
          color: '#00FF88'
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00FF88', boxShadow: '0 0 8px #00FF88' }}></span>
          <span>STREAMING (seq: {lastEventSeq || 0})</span>
        </div>
      </div>
    </div>
  );
}
