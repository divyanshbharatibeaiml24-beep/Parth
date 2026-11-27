import React from 'react';
import { Swords, ShieldCheck, CheckCircle2, XCircle, AlertCircle, Clock, Zap, Target, Lock, ShieldAlert } from 'lucide-react';

export default function PatchArenaView({ arenaData }) {
  const data = arenaData || {
    total_candidates: 4,
    survivor_count: 2,
    new_vulnerabilities_prevented: 1,
    promoted_candidate_id: "CAND-PATCH-B",
    trials: [
      {
        candidate_id: "CAND-PATCH-B",
        label: "Patch B — Root-Cause Repair (Optimal)",
        twin_container_id: "twin-arena-b-node18",
        trials: {
          reproduction_replay: { status: "PASS", details: "Original exploit blocked (400 Bad Request)", duration_ms: 112 },
          regression_suite: { status: "PASS", details: "42/42 unit & integration tests passed", duration_ms: 530 },
          adversarial_fuzzing: { status: "PASS", details: "Survives 5,000 mutation variants", duration_ms: 840 },
          mission_contract: { status: "PASS", details: "All 4 critical flows verified", duration_ms: 310 },
          resource_invariants: { status: "PASS", details: "Latency +0.4%, Memory +0.1%", duration_ms: 95 },
          new_vulnerability_gate: { status: "PASS", details: "SecurityDiff: 0 new vulnerabilities introduced", duration_ms: 140 }
        },
        security_diff: {
          removed_findings: [{ finding_id: "FIND-001", cwe: "CWE-95", status: "ELIMINATED" }],
          new_findings: [],
          new_vulnerabilities_count: 0,
          changed_security_controls: ["STRICT_INTEGER_CASTING", "FALLBACK_BOUNDS_ENFORCEMENT"]
        },
        hard_gates_pass: true,
        final_arena_state: "PROMOTED",
        overall_fitness: 0.982
      },
      {
        candidate_id: "CAND-PATCH-C",
        label: "Patch C — Defense-in-Depth",
        twin_container_id: "twin-arena-c-node18",
        trials: {
          reproduction_replay: { status: "PASS", details: "Original exploit blocked", duration_ms: 115 },
          regression_suite: { status: "PASS", details: "42/42 tests passed", duration_ms: 540 },
          adversarial_fuzzing: { status: "PASS", details: "Survives all mutations", duration_ms: 860 },
          mission_contract: { status: "PASS", details: "All critical flows verified", duration_ms: 325 },
          resource_invariants: { status: "PASS", details: "Latency +1.8%, Memory +0.8%", duration_ms: 105 },
          new_vulnerability_gate: { status: "PASS", details: "SecurityDiff: 0 new vulnerabilities introduced", duration_ms: 145 }
        },
        security_diff: {
          removed_findings: [{ finding_id: "FIND-001", cwe: "CWE-95", status: "ELIMINATED" }],
          new_findings: [],
          new_vulnerabilities_count: 0,
          changed_security_controls: ["STRICT_INTEGER_CASTING", "WHITELIST_REGEX_VALIDATION"]
        },
        hard_gates_pass: true,
        final_arena_state: "SURVIVED_RUNNER_UP",
        overall_fitness: 0.955
      },
      {
        candidate_id: "CAND-PATCH-A",
        label: "Patch A — Minimal Repair",
        twin_container_id: "twin-arena-a-node18",
        trials: {
          reproduction_replay: { status: "PASS", details: "Original exploit blocked", duration_ms: 105 },
          regression_suite: { status: "PASS", details: "42/42 tests passed", duration_ms: 510 },
          adversarial_fuzzing: { status: "FAIL", details: "Failed on negative float input '1.5e3'", duration_ms: 780 },
          mission_contract: { status: "PASS", details: "Core flows passed", duration_ms: 305 },
          resource_invariants: { status: "PASS", details: "Latency +0.1%, Memory +0.0%", duration_ms: 90 },
          new_vulnerability_gate: { status: "WARNING", details: "SecurityDiff: potential type conversion / NaN propagation risk", duration_ms: 120 }
        },
        security_diff: {
          removed_findings: [{ finding_id: "FIND-001", status: "PARTIAL" }],
          new_findings: [{ cwe: "CWE-704: NaN Propagation", severity: "MEDIUM" }],
          new_vulnerabilities_count: 1,
          changed_security_controls: []
        },
        hard_gates_pass: false,
        final_arena_state: "REJECTED",
        rejection_reason: "Failed Adversarial Fuzzing Gate",
        overall_fitness: 0.765
      },
      {
        candidate_id: "CAND-PATCH-D",
        label: "Patch D — Negative Control",
        twin_container_id: "twin-arena-d-node18",
        trials: {
          reproduction_replay: { status: "FAIL", details: "HARD GATE: Regex bypassed via newline (%0a)", duration_ms: 98 },
          regression_suite: { status: "PASS", details: "Existing suite lacked newline test", duration_ms: 490 },
          adversarial_fuzzing: { status: "FAIL", details: "Exploit marker observed in fuzz run", duration_ms: 210 },
          mission_contract: { status: "FAIL", details: "Bypassed payload breached isolation", duration_ms: 280 },
          resource_invariants: { status: "NOT_RUN", details: "Aborted after hard gate failure", duration_ms: 0 },
          new_vulnerability_gate: { status: "FAIL", details: "SecurityDiff: Unsafe control flow persists", duration_ms: 50 }
        },
        security_diff: {
          removed_findings: [],
          new_findings: [{ cwe: "CWE-95: Persistent RCE", severity: "CRITICAL" }],
          new_vulnerabilities_count: 1,
          changed_security_controls: []
        },
        hard_gates_pass: false,
        final_arena_state: "REJECTED",
        rejection_reason: "HARD GATE FAIL: Exploit still succeeds",
        overall_fitness: 0.231
      }
    ]
  };

  const getStatusBadge = (st) => {
    switch (st) {
      case 'PASS': return <span className="badge badge-green" style={{ fontSize: '0.62rem' }}>PASS</span>;
      case 'FAIL': return <span className="badge badge-red" style={{ fontSize: '0.62rem' }}>FAIL</span>;
      case 'WARNING': return <span className="badge badge-amber" style={{ fontSize: '0.62rem' }}>WARN</span>;
      case 'NOT_RUN': return <span className="badge badge-amber" style={{ fontSize: '0.62rem' }}>NOT RUN</span>;
      case 'INCONCLUSIVE': return <span className="badge badge-amber" style={{ fontSize: '0.62rem' }}>INCONCLUSIVE</span>;
      default: return <span className="badge badge-cyan" style={{ fontSize: '0.62rem' }}>{st}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="section-label">Counterfactual Verification Arena</div>
            <div className="page-title" style={{ marginTop: '2px', fontSize: '1.25rem' }}>
              <Swords size={20} color="#00D4FF" />
              <span>Counterfactual Patch Arena (Twin Trials)</span>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '4px' }}>
              Identical twin environments subject candidates to 5 challenge gauntlets. High fitness cannot override hard-gate failures.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span className="badge badge-green">SURVIVORS: {data.survivor_count} / {data.total_candidates}</span>
            <span className="badge badge-cyan">LEADER: {data.promoted_candidate_id}</span>
          </div>
        </div>

        {/* Section 23 Mandatory Banner */}
        <div style={{
          marginTop: '10px',
          background: 'rgba(0, 255, 136, 0.06)',
          border: '1px solid rgba(0, 255, 136, 0.25)',
          borderRadius: '6px',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={16} color="#00FF88" />
            <span style={{ fontSize: '0.74rem', color: '#fff' }}>
              <strong>Section 23 SecurityDiff Gate: </strong> Every patch is re-scanned post-compilation. Introducing any new vulnerability causes immediate rejection!
            </span>
          </div>
          <span className="badge badge-green" style={{ fontSize: '0.62rem' }}>
            NEW VULNERABILITIES INTRODUCED: 0
          </span>
        </div>
      </div>

      {/* Arena Candidate Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
        {data.trials?.map((t) => {
          const isWinner = t.candidate_id === data.promoted_candidate_id;
          const isRejected = t.final_arena_state?.startsWith('REJECTED');
          const secDiff = t.security_diff || {};

          return (
            <div
              key={t.candidate_id}
              className="glass-card"
              style={{
                padding: '16px',
                border: isWinner ? '2px solid #00FF88' : isRejected ? '1px solid rgba(255, 59, 110, 0.4)' : '1px solid rgba(0, 212, 255, 0.25)',
                background: isWinner ? 'rgba(0, 255, 136, 0.05)' : isRejected ? 'rgba(255, 59, 110, 0.04)' : 'rgba(14, 23, 44, 0.65)',
                boxShadow: isWinner ? '0 0 25px rgba(0, 255, 136, 0.15)' : 'none'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: '#00D4FF', fontWeight: 700 }}>
                  {t.candidate_id}
                </span>
                <span className={isWinner ? 'badge badge-green' : isRejected ? 'badge badge-red' : 'badge badge-cyan'}>
                  {t.final_arena_state}
                </span>
              </div>

              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff' }}>
                {t.label}
              </div>

              <div style={{ fontSize: '0.65rem', color: '#64748b', fontFamily: 'JetBrains Mono', marginTop: '1px', marginBottom: '10px' }}>
                Twin: {t.twin_container_id}
              </div>

              {/* 5 Trial Gates + SecurityDiff Gate */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {Object.entries(t.trials || {}).map(([gateName, gate]) => (
                  <div key={gateName} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 8px', background: 'rgba(0,0,0,0.3)', borderRadius: '5px' }}>
                    <div>
                      <div style={{ fontSize: '0.64rem', textTransform: 'uppercase', color: '#cbd5e1', fontWeight: 600 }}>
                        {gateName.replace(/_/g, ' ')}
                      </div>
                      <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>
                        {gate.details}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.58rem', color: '#64748b', fontFamily: 'JetBrains Mono' }}>{gate.duration_ms}ms</span>
                      {getStatusBadge(gate.status)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Section 23 SecurityDiff Details */}
              <div style={{
                marginTop: '10px',
                padding: '8px',
                background: secDiff.new_vulnerabilities_count > 0 ? 'rgba(255, 59, 110, 0.08)' : 'rgba(0, 255, 136, 0.06)',
                border: `1px solid ${secDiff.new_vulnerabilities_count > 0 ? 'rgba(255, 59, 110, 0.3)' : 'rgba(0, 255, 136, 0.2)'}`,
                borderRadius: '6px',
                fontSize: '0.66rem',
                fontFamily: 'JetBrains Mono'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: secDiff.new_vulnerabilities_count > 0 ? '#FF3B6E' : '#00FF88' }}>
                  <span>SecurityDiff:</span>
                  <span>{secDiff.new_vulnerabilities_count > 0 ? `+${secDiff.new_vulnerabilities_count} NEW VULN` : '0 NEW VULNS (CLEAN)'}</span>
                </div>
                <div style={{ color: '#94a3b8', marginTop: '3px' }}>
                  Controls: {(secDiff.changed_security_controls || []).join(', ') || 'Standard logic'}
                </div>
              </div>

              {/* Overall Fitness & Gate Status */}
              <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.68rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
                  Hard Gates: <span style={{ color: t.hard_gates_pass ? '#00FF88' : '#FF3B6E', fontWeight: 700 }}>{t.hard_gates_pass ? 'PASSED' : 'FAILED'}</span>
                </div>
                <div style={{ fontSize: '0.8rem', fontFamily: 'JetBrains Mono', fontWeight: 800, color: isWinner ? '#00FF88' : '#fff' }}>
                  Fitness: {(t.overall_fitness * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
