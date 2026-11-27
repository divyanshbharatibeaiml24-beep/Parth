import React from 'react';
import {
  LayoutDashboard,
  Dna,
  Eye,
  FileWarning,
  Flame,
  BrainCircuit,
  Hammer,
  Swords,
  ShieldCheck,
  ScrollText,
  Network,
  Award,
  Blocks,
  Atom,
  ShieldAlert,
  GitBranch,
  UserCheck,
  FileSpreadsheet
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'mission-control', label: 'Mission Control', icon: LayoutDashboard, badge: 'A5' },
  { id: 'software-genome', label: 'Software Genome', icon: Dna, badge: 'Genome' },
  { id: 'three-eye-discovery', label: 'Three-Eye Discovery', icon: Eye, badge: '3-Eyes' },
  { id: 'finding-dossiers', label: 'Finding Dossiers', icon: FileWarning, badge: 'Dossier' },
  { id: 'prahaar', label: 'PRAHAAR Repro', icon: Flame, badge: 'A1 Lab' },
  { id: 'manas', label: 'MANAS Reasoner', icon: BrainCircuit, badge: 'Qwen 2.5' },
  { id: 'patch-forge', label: 'Patch Forge', icon: Hammer, badge: '4 Twins' },
  { id: 'patch-arena', label: 'Patch Arena', icon: Swords, badge: 'Arena' },
  { id: 'netra-assurance', label: 'NETRA Assurance', icon: ShieldCheck, badge: 'Ladder' },
  { id: 'mission-contract', label: 'Mission Contract', icon: ScrollText, badge: 'MSC 2.0' },
  { id: 'evidence-graph', label: 'Evidence Graph', icon: Network, badge: 'Lineage' },
  { id: 'pramaan', label: 'PRAMAAN Capsule', icon: Award, badge: 'Merkle' },
  { id: 'blockchain-ledger', label: 'Evidence Ledger', icon: Blocks, badge: 'Ledger' },
  { id: 'quantum-pqc', label: 'Quantum / PQC', icon: Atom, badge: 'Qiskit' },
  { id: 'immune-memory', label: 'Immune Memory', icon: ShieldAlert, badge: 'Vaccine' },
  { id: 'security-report', label: 'Final Report (Excel/CSV)', icon: FileSpreadsheet, badge: 'Export' },
];

export default function Sidebar({
  activeView,
  setActiveView,
  systemStatus,
  currentRun,
  targets,
  selectedTargetId,
  setSelectedTargetId,
  autonomyMode,
  setAutonomyMode
}) {
  return (
    <aside style={{
      width: '260px',
      minWidth: '260px',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      bottom: 0,
      background: 'rgba(4, 9, 20, 0.98)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(0, 212, 255, 0.16)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 50,
      overflow: 'hidden'
    }}>
      {/* Branding */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(0, 212, 255, 0.12)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.25), rgba(168, 85, 247, 0.25))',
            border: '1px solid #00D4FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 14px rgba(0, 212, 255, 0.35)',
            flexShrink: 0
          }}>
            <ShieldCheck size={18} color="#00D4FF" />
          </div>
          <div>
            <h1 style={{ fontSize: '0.98rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              KAVACH-TRINETRA <span style={{ color: '#00D4FF' }}>X2</span>
            </h1>
            <div style={{ fontSize: '0.58rem', color: '#94a3b8', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Self-Healing Cyber Fabric
            </div>
          </div>
        </div>

        {/* Current Target Pill */}
        <div style={{
          marginTop: '10px',
          background: 'rgba(12, 20, 40, 0.85)',
          border: '1px solid rgba(0, 212, 255, 0.22)',
          borderRadius: '6px',
          padding: '5px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.72rem',
          fontFamily: 'JetBrains Mono',
          color: '#00D4FF'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', overflow: 'hidden' }}>
            <GitBranch size={12} color="#00D4FF" style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {targets.find(t => t.id === selectedTargetId)?.name || 'OWASP/NodeGoat'}
            </span>
          </div>
          <span style={{ fontSize: '0.58rem', color: '#00FF88', background: 'rgba(0, 255, 136, 0.1)', padding: '1px 4px', borderRadius: '3px', flexShrink: 0 }}>
            TARGET
          </span>
        </div>
      </div>

      {/* Global Navigation (15 destinations) with sleek scroll */}
      <nav style={{
        flex: 1,
        padding: '8px 8px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px'
      }}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                borderRadius: '6px',
                border: isActive ? '1px solid rgba(0, 212, 255, 0.45)' : '1px solid transparent',
                background: isActive ? 'rgba(0, 212, 255, 0.14)' : 'transparent',
                color: isActive ? '#00D4FF' : '#94a3b8',
                fontSize: '0.76rem',
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.12s ease',
                textAlign: 'left',
                boxShadow: isActive ? '0 0 12px rgba(0, 212, 255, 0.15)' : 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Icon size={14} color={isActive ? '#00D4FF' : '#64748b'} style={{ flexShrink: 0 }} />
                <span>{item.label}</span>
              </div>
              <span style={{
                fontSize: '0.58rem',
                fontFamily: 'JetBrains Mono',
                padding: '1px 5px',
                borderRadius: '3px',
                background: isActive ? 'rgba(0, 212, 255, 0.22)' : 'rgba(255, 255, 255, 0.05)',
                color: isActive ? '#fff' : '#64748b'
              }}>
                {item.badge}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Telemetry Strip & Operator */}
      <div style={{ padding: '10px 14px', borderTop: '1px solid rgba(0, 212, 255, 0.12)', background: 'rgba(2, 5, 14, 0.95)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', fontSize: '0.62rem', fontFamily: 'JetBrains Mono' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#00FF88' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00FF88' }}></span>
            <span>Runner: DKR</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#00FF88' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00FF88' }}></span>
            <span>DB: PG-REC</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#00FF88' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00FF88' }}></span>
            <span>AI: Qwen2.5</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#A855F7' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#A855F7' }}></span>
            <span>Qiskit: 2.5</span>
          </div>
        </div>

        <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <UserCheck size={11} color="#00D4FF" />
            <span style={{ fontSize: '0.62rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>OPERATOR_01</span>
          </div>
          <span style={{ fontSize: '0.55rem', color: '#00FF88', background: 'rgba(0, 255, 136, 0.1)', padding: '1px 4px', borderRadius: '3px' }}>
            ONLINE
          </span>
        </div>
      </div>
    </aside>
  );
}
