import React, { useState } from 'react';
import {
  Eye,
  Activity,
  Flame,
  BrainCircuit,
  Swords,
  ShieldCheck,
  Award,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Layers,
  Cpu,
  Lock,
  GitBranch,
  XCircle
} from 'lucide-react';

export default function TrinetraFlowPipeline({ runState, onNavigateToStage }) {
  const [activeTab, setActiveTab] = useState('trinetra'); // 'trinetra' | 'comparison'

  const stages = [
    {
      id: 'step-scanner',
      navTarget: 'three-eye-discovery',
      stepNum: '01',
      title: 'Scanner (Eye 1)',
      subtitle: 'Static AST & Pattern Analysis',
      outputTag: 'SIGNAL',
      outputColor: '#FFA500',
      ladder: 'A0 — Signal Observed',
      icon: Eye,
      details: 'Eye 1 AST parser detects unsafe eval() call at app/routes/contributions.js:32 (CWE-95). Confidence: 65%.',
      artifact: 'Finding: FIND-NODEGOAT-RCE-001 (Preliminary Signal)',
      status: 'SIGNAL EMITTED'
    },
    {
      id: 'step-dataflow',
      navTarget: 'evidence-graph',
      stepNum: '02',
      title: 'Data-Flow Analysis (Eye 2)',
      subtitle: 'DAST & Taint Reachability Engine',
      outputTag: 'CORROBORATION',
      outputColor: '#00D4FF',
      ladder: 'A2 — Corroborated',
      icon: Activity,
      details: 'Tracks tainted user input req.body.preTax through untrusted HTTP parameters to dangerous execution sink eval().',
      artifact: 'Evidence: Taint Graph Path Verified (Reachable execution)',
      status: 'TAINT CORROBORATED'
    },
    {
      id: 'step-prahaar',
      navTarget: 'prahaar',
      stepNum: '03',
      title: 'PRAHAAR Sandbox',
      subtitle: 'Dynamic Controlled Exploitation Lab',
      outputTag: 'REPRODUCED',
      outputColor: '#FF3B6E',
      ladder: 'A1 — Reproduced',
      icon: Flame,
      details: 'Ephemeral container spins up, executes live proof-of-concept payload (child_process.execSync), capturing RCE stack trace.',
      artifact: 'Proof: Ephemeral Container Exit Code 0 (A1 Certified)',
      status: 'EXPLOIT REPRODUCED'
    },
    {
      id: 'step-manas',
      navTarget: 'patch-forge',
      stepNum: '04',
      title: 'MANAS Causal Reasoner',
      subtitle: 'Knowledge Firewall + Local Qwen 2.5',
      outputTag: 'PATCH A / B / C / D',
      outputColor: '#A855F7',
      ladder: 'A3 — Candidates Forged',
      icon: BrainCircuit,
      details: 'Builds causal DAG, invokes local qwen2.5:1.5b via Ollama, and synthesizes 4 counterfactual candidates in escrow.',
      artifact: 'Twins: Patch A (Minimal), Patch B (Qwen 2.5 Survivor), Patch C (Defense-in-Depth), Patch D (Control)',
      status: '4 TWINS FORGED'
    },
    {
      id: 'step-arena',
      navTarget: 'patch-arena',
      stepNum: '05',
      title: 'PATCH ARENA',
      subtitle: 'Counterfactual Isolation Gauntlets',
      outputTag: 'REGRESSION + ADVERSARIAL + MSC',
      outputColor: '#00FF88',
      ladder: 'A4 — Arena Survived',
      icon: Swords,
      details: 'Candidates run in parallel twin sandboxes across 5 gauntlets: Replay Attack, Unit/E2E Regressions, Fuzz Mutations, MSC 2.0 Invariants, and Latency.',
      artifact: 'Result: Patch B passes 5/5 trials. Patches A, C, D rejected or eliminated.',
      status: 'PATCH B PROMOTED'
    },
    {
      id: 'step-netra',
      navTarget: 'netra-assurance',
      stepNum: '06',
      title: 'NETRA Assurance Judge',
      subtitle: 'Deterministic A0-A5 Ladder & Debt Gate',
      outputTag: 'A0 → A1 → A2 → A3 → A4 → A5',
      outputColor: '#00D4FF',
      ladder: 'A5 — Full Mission Assurance',
      icon: ShieldCheck,
      details: 'Computes UD = 0.30*C_conflict + 0.20*G_repro + 0.20*G_coverage + 0.15*G_mission + 0.15*I_inconclusive. UD = 0.000 <= 0.250.',
      artifact: 'Formal Proof: Zero-Regression Certification Granted',
      status: 'A5 LADDER CERTIFIED'
    },
    {
      id: 'step-pramaan',
      navTarget: 'pramaan',
      stepNum: '07',
      title: 'PRAMAAN Evidence Seal',
      subtitle: 'Cryptographic Capsule & Ledger Block',
      outputTag: 'PRAMAAN CAPSULE',
      outputColor: '#A855F7',
      ladder: 'Cryptographic Anchor',
      icon: Award,
      details: 'Generates SHA-256 Merkle root, anchors Proof Block #14 on blockchain, runs IBM Qiskit 4-qubit Hadamard quantum nonce, and mints vaccine.',
      artifact: 'Anchors: Merkle Root d9a1f4... · Dilithium3 PQC · Vaccine VAC-NODEGOAT-EVAL-001',
      status: 'IMMUTABLE PROOF ANCHORED'
    },
  ];

  return (
    <div className="glass-panel" style={{ padding: '16px 20px', border: '1px solid rgba(0, 212, 255, 0.28)' }}>
      {/* Header and Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00D4FF', boxShadow: '0 0 6px #00D4FF' }}></span>
            <span>Autonomous Assurance Pipeline Topology</span>
          </div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#fff', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>TRINETRA Multi-Gate Assurance vs Naive Pipeline</span>
            <span className="badge badge-green" style={{ fontSize: '0.62rem' }}>DETERMINISTIC A0-A5</span>
          </h2>
        </div>

        {/* View Toggle */}
        <div style={{ display: 'flex', gap: '4px', background: 'rgba(3, 7, 18, 0.8)', padding: '3px', borderRadius: '6px', border: '1px solid rgba(0, 212, 255, 0.2)' }}>
          <button
            onClick={() => setActiveTab('trinetra')}
            style={{
              padding: '4px 10px',
              fontSize: '0.68rem',
              fontWeight: 700,
              fontFamily: 'JetBrains Mono',
              borderRadius: '4px',
              border: 'none',
              background: activeTab === 'trinetra' ? '#00D4FF' : 'transparent',
              color: activeTab === 'trinetra' ? '#030712' : '#94a3b8',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            TRINETRA Assurance Fabric (7 Gates)
          </button>
          <button
            onClick={() => setActiveTab('comparison')}
            style={{
              padding: '4px 10px',
              fontSize: '0.68rem',
              fontWeight: 700,
              fontFamily: 'JetBrains Mono',
              borderRadius: '4px',
              border: 'none',
              background: activeTab === 'comparison' ? 'rgba(255, 59, 110, 0.2)' : 'transparent',
              color: activeTab === 'comparison' ? '#FF3B6E' : '#94a3b8',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            Architectural Contrast Analysis
          </button>
        </div>
      </div>

      {activeTab === 'trinetra' ? (
        /* TRINETRA 7-GATE DETERMINISTIC FLOW */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{
            fontSize: '0.72rem',
            color: '#94a3b8',
            fontFamily: 'JetBrains Mono',
            background: 'rgba(0, 212, 255, 0.05)',
            border: '1px solid rgba(0, 212, 255, 0.15)',
            padding: '6px 12px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}>
            <span>
              <strong style={{ color: '#00D4FF' }}>TRINETRA Principle:</strong> No patch is promoted until it survives dynamic reproduction, counterfactual trial gauntlets, and zero-debt mathematical verification.
            </span>
            <span style={{ color: '#00FF88', fontWeight: 700 }}>
              UD Threshold ≤ 0.250 (Enforced)
            </span>
          </div>

          {/* 7 Connected Stages Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '8px',
            marginTop: '4px'
          }}>
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <div
                  key={stage.id}
                  onClick={() => onNavigateToStage(stage.navTarget)}
                  className="glass-card"
                  style={{
                    padding: '10px 12px',
                    border: '1px solid rgba(0, 212, 255, 0.18)',
                    borderLeft: `4px solid ${stage.outputColor}`,
                    background: 'rgba(10, 18, 36, 0.85)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '6px',
                    transition: 'all 0.2s ease',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = stage.outputColor}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(0, 212, 255, 0.18)'}
                >
                  {/* Top line: Step number & Ladder Level */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.62rem', fontFamily: 'JetBrains Mono', color: '#64748b', fontWeight: 800 }}>
                        {stage.stepNum}
                      </span>
                      <Icon size={14} color={stage.outputColor} />
                      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#fff' }}>
                        {stage.title}
                      </span>
                    </div>

                    <span style={{
                      fontSize: '0.58rem',
                      fontFamily: 'JetBrains Mono',
                      fontWeight: 700,
                      color: stage.outputColor,
                      background: 'rgba(0,0,0,0.3)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: `1px solid ${stage.outputColor}40`
                    }}>
                      {stage.ladder}
                    </span>
                  </div>

                  {/* Output Signal Tag */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                    <span style={{ fontSize: '0.58rem', color: '#64748b', fontFamily: 'JetBrains Mono', textTransform: 'uppercase' }}>
                      Emits:
                    </span>
                    <span style={{
                      fontSize: '0.68rem',
                      fontFamily: 'JetBrains Mono',
                      fontWeight: 800,
                      color: stage.outputColor,
                      letterSpacing: '0.04em'
                    }}>
                      ↓ {stage.outputTag}
                    </span>
                  </div>

                  {/* Details text */}
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8', lineHeight: 1.35 }}>
                    {stage.details}
                  </div>

                  {/* Bottom Line: Verified Artifact & Action */}
                  <div style={{
                    marginTop: '4px',
                    paddingTop: '4px',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.6rem',
                    fontFamily: 'JetBrains Mono'
                  }}>
                    <span style={{ color: '#00FF88', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      ✓ {stage.status}
                    </span>
                    <span style={{ color: '#00D4FF', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: 700 }}>
                      Inspect <ArrowRight size={10} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* ARCHITECTURAL COMPARISON: NAIVE VS TRINETRA */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px', marginTop: '6px' }}>
          {/* Naive / Unsafe Shortcut Flow */}
          <div className="glass-card" style={{ padding: '14px', border: '1px solid rgba(255, 59, 110, 0.3)', background: 'rgba(25, 10, 20, 0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <XCircle size={16} color="#FF3B6E" />
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#FF3B6E' }}>Naive / Unsafe Shortcut Flow</span>
              </div>
              <span className="badge badge-red" style={{ fontSize: '0.58rem' }}>HIGH REGRESSION RISK</span>
            </div>

            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '10px' }}>
              Traditional automated vulnerability repair uses direct single-turn LLM generation without rigorous dynamic reproduction or counterfactual challenge gauntlets:
            </div>

            <div style={{
              background: 'rgba(4, 6, 14, 0.95)',
              border: '1px solid rgba(255, 59, 110, 0.2)',
              borderRadius: '6px',
              padding: '12px',
              fontFamily: 'JetBrains Mono',
              fontSize: '0.74rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              color: '#FF3B6E'
            }}>
              <div>Scanner (Static regex alert)</div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>Vulnerability (Flagged finding)</div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>Qwen patch (Raw LLM suggestion)</div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>Patch B (Blind acceptance)</div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div style={{ color: '#FF3B6E', fontWeight: 800 }}>Blind A5 (False confidence — unproven)</div>
            </div>

            <div style={{ fontSize: '0.66rem', color: '#f87171', marginTop: '10px', lineHeight: 1.4 }}>
              ⚠️ <strong>Critical Pitfalls:</strong> Patch may introduce syntax errors, break API contracts, fail when adversarial variations are sent, and violate operational business invariants.
            </div>
          </div>

          {/* TRINETRA Assurance Fabric */}
          <div className="glass-card" style={{ padding: '14px', border: '1px solid rgba(0, 255, 136, 0.3)', background: 'rgba(8, 24, 20, 0.6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} color="#00FF88" />
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#00FF88' }}>TRINETRA Autonomous Assurance Fabric</span>
              </div>
              <span className="badge badge-green" style={{ fontSize: '0.58rem' }}>ZERO-REGRESSION GUARANTEE</span>
            </div>

            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '10px' }}>
              Deterministic mathematical assurance where every transition from A0 to A5 must be backed by reproducible dynamic evidence and counterfactual challenge trials:
            </div>

            <div style={{
              background: 'rgba(4, 6, 14, 0.95)',
              border: '1px solid rgba(0, 255, 136, 0.2)',
              borderRadius: '6px',
              padding: '12px',
              fontFamily: 'JetBrains Mono',
              fontSize: '0.74rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              color: '#00FF88'
            }}>
              <div>Scanner → <span style={{ color: '#FFA500' }}>SIGNAL (A0)</span></div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>Data-flow analysis → <span style={{ color: '#00D4FF' }}>CORROBORATION (A2)</span></div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>PRAHAAR Sandbox → <span style={{ color: '#FF3B6E' }}>REPRODUCED (Exit 0, A1)</span></div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>MANAS + Local Qwen 2.5 → <span style={{ color: '#A855F7' }}>Patch A / B / C / D (A3)</span></div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>PATCH ARENA → <span style={{ color: '#00FF88' }}>Regression + Adversarial + MSC (A4)</span></div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div>NETRA Judge → <span style={{ color: '#00D4FF' }}>A0 → A1 → A2 → A3 → A4 → A5 (UD ≤ 0.250)</span></div>
              <div style={{ color: '#64748b' }}>&nbsp;&nbsp;↓</div>
              <div style={{ color: '#A855F7', fontWeight: 800 }}>PRAMAAN → Cryptographic Capsule & Immutable Ledger</div>
            </div>

            <div style={{ fontSize: '0.66rem', color: '#4ade80', marginTop: '10px', lineHeight: 1.4 }}>
              🛡️ <strong>Guaranteed Safety:</strong> Patches must pass all 5 challenge trials, eliminate the vulnerability without breaking unit or e2e test suites, and seal under Merkle and Blockchain verification.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
