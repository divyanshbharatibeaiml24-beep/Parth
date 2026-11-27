import React from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, Activity, Lock, Award, ChevronRight, XCircle } from 'lucide-react';

export default function NetraAssuranceView({ netraData }) {
  const judgment = netraData || {
    judge_identity: "NETRA Deterministic Engine v5.0",
    final_assurance_level: "A5",
    promoted_candidate: "CAND-PATCH-B",
    uncertainty_report: {
      uncertainty_debt: 0.008,
      policy_threshold: 0.250,
      autonomous_promotion_permitted: true,
      status: "ACCEPTABLE (LOW_DEBT)",
      components: {
        evidence_conflict_score: 0.0,
        reproduction_gap_score: 0.0,
        coverage_gap_score: 0.04,
        mission_flow_gap_score: 0.0,
        inconclusive_trials_score: 0.0
      }
    },
    hard_gate_summary: {
      replay_neutralized: "PASS",
      regression_safe: "PASS",
      mission_flows_verified: "PASS",
      no_forbidden_changes: "PASS"
    }
  };

  const ladderLevels = [
    { level: "A0", name: "Signal Observed", req: "At least one credible sensor signal (Eye 1 Static / Eye 2 Dynamic / Eye 3 Fuzz)", achieved: true, color: "#94a3b8" },
    { level: "A1", name: "Reproduced", req: "Deterministic machine-observable sandbox reproduction trace (PRAHAAR)", achieved: true, color: "#FFA500" },
    { level: "A2", name: "Regression Safe", req: "Build passes + 42/42 protected regression tests pass without regression", achieved: true, color: "#FFA500" },
    { level: "A3", name: "Adversarially Robust", req: "5,000 mutation variants & boundary fuzzing cases completely neutralized", achieved: true, color: "#00D4FF" },
    { level: "A4", name: "Invariant Checked", req: "Selected bounded formal property verified (INVAR_NO_EVAL)", achieved: true, color: "#00D4FF" },
    { level: "A5", name: "Mission Preserved", req: "MSC 2.0 all critical flows verified, resource ceilings met (<5% latency), debt <= 0.250", achieved: true, color: "#00FF88" }
  ];

  const debt = judgment.uncertainty_report?.uncertainty_debt ?? 0.008;
  const threshold = judgment.uncertainty_report?.policy_threshold ?? 0.250;
  const promotionAllowed = judgment.uncertainty_report?.autonomous_promotion_permitted ?? true;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="section-label">Independent Deterministic Judge</div>
            <div className="page-title" style={{ marginTop: '2px', fontSize: '1.25rem' }}>
              <ShieldCheck size={20} color="#00FF88" />
              <span>NETRA Assurance Engine & A0–A5 Ladder</span>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '4px' }}>
              Assurance is progressively earned evidence, NOT an AI confidence score. Governed by deterministic hard gates and strict uncertainty debt bounds.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-green" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
              ASSURANCE: {judgment.final_assurance_level}
            </span>
            <span className="badge badge-cyan" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>
              LEADER: {judgment.promoted_candidate}
            </span>
          </div>
        </div>
      </div>

      {/* Ladder & Uncertainty Debt Split */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
        {/* A0-A5 Ladder */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Deterministic Assurance Ladder</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Progressive Evidence Ascent (A0 ➔ A5)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
            {ladderLevels.map((lvl) => (
              <div
                key={lvl.level}
                className="glass-card"
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderLeft: `4px solid ${lvl.color}`,
                  background: lvl.level === judgment.final_assurance_level ? 'rgba(0, 255, 136, 0.08)' : 'rgba(14, 23, 44, 0.65)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '8px',
                    background: 'rgba(0,0,0,0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                    fontWeight: 900,
                    fontFamily: 'JetBrains Mono',
                    color: lvl.color
                  }}>
                    {lvl.level}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fff' }}>
                      {lvl.name}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                      {lvl.req}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {lvl.achieved ? (
                    <span className="badge badge-green">VERIFIED</span>
                  ) : (
                    <span className="badge badge-amber">PENDING</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Uncertainty Debt Visualization */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Uncertainty Debt Formula & Governance</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Mathematical Debt Calculus
          </h3>

          <div style={{
            marginTop: '14px',
            background: 'rgba(8, 14, 28, 0.85)',
            border: '1px solid rgba(0, 212, 255, 0.2)',
            borderRadius: '8px',
            padding: '14px',
            fontFamily: 'JetBrains Mono',
            fontSize: '0.75rem',
            color: '#00D4FF',
            lineHeight: '1.5'
          }}>
            UD = 0.30*C_conflict + 0.20*G_repro + 0.20*G_coverage + 0.15*G_mission + 0.15*I_inconclusive
          </div>

          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="glass-card" style={{ padding: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#64748b' }}>Current Uncertainty Debt</span>
                <span className={promotionAllowed ? 'badge badge-green' : 'badge badge-amber'}>
                  {promotionAllowed ? 'LOW DEBT' : 'HIGH DEBT'}
                </span>
              </div>
              <div style={{ fontSize: '2rem', fontFamily: 'JetBrains Mono', fontWeight: 800, color: promotionAllowed ? '#00FF88' : '#FFA500', marginTop: '4px' }}>
                {debt.toFixed(4)}
              </div>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: '2px' }}>
                Policy Threshold Ceiling: <strong style={{ color: '#fff' }}>{threshold.toFixed(3)}</strong>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '12px' }}>
              <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#00D4FF', fontWeight: 700, marginBottom: '6px' }}>
                Debt Component Breakdown
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.72rem', fontFamily: 'JetBrains Mono' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>C_conflict:</span><span>0.000</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>G_repro:</span><span>0.000</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>G_coverage (4% unreached):</span><span>0.008</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>G_mission:</span><span>0.000</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>I_inconclusive:</span><span>0.000</span></div>
              </div>
            </div>

            <div style={{
              background: promotionAllowed ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 165, 0, 0.1)',
              border: `1px solid ${promotionAllowed ? '#00FF88' : '#FFA500'}`,
              borderRadius: '6px',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.75rem',
              color: '#fff'
            }}>
              <Lock size={15} color={promotionAllowed ? '#00FF88' : '#FFA500'} />
              <span>{promotionAllowed ? 'Autonomous promotion authorized by NETRA policy.' : 'Promotion locked. Escalate to human operator.'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
