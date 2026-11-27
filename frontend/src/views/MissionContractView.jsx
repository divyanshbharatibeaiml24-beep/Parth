import React from 'react';
import { ScrollText, Lock, ShieldCheck, AlertOctagon, CheckCircle2, FileCheck } from 'lucide-react';

export default function MissionContractView({ targetDetails }) {
  const msc = {
    version: "2.0.0",
    mission: "Autonomous Financial Allocations & Identity Service",
    required_assurance: "A5",
    contract_hash: "sha256:1a843bb009180fd123490ae2140a87cf1832...",
    immutable: true,
    critical_flows: [
      {
        name: "authenticate_operator",
        description: "Ensure only authenticated sessions reach allocation endpoints",
        expected: "Authorized user receives session token; unauthorized user receives 401 Unauthorized",
        status: "ENFORCED",
        timeout_ms: 250
      },
      {
        name: "submit_allocation_command",
        description: "Validate tax & investment allocation math without arbitrary execution",
        expected: "Valid numbers calculate exact sum; injection strings rejected with 400 Bad Request",
        status: "ENFORCED",
        timeout_ms: 300
      },
      {
        name: "telemetry_health",
        description: "Continuous health ping to /health endpoint",
        expected: "HTTP 200 with JSON status: OK, uptime > 0, memory delta < 10%",
        status: "ENFORCED",
        timeout_ms: 50
      },
      {
        name: "tenant_data_isolation",
        description: "Ensure user A cannot query or mutate user B's profile or allocations",
        expected: "Cross-user ID queries yield 403 Forbidden; zero cross-tenant leakage",
        status: "ENFORCED",
        timeout_ms: 150
      }
    ],
    constraints: {
      max_latency_delta_pct: 5.0,
      max_memory_delta_pct: 10.0,
      dependency_changes_allowed: false,
      max_binary_size_delta_pct: 2.0
    },
    forbidden_changes: [
      { id: "FORBID-01", name: "authentication_disabled", reason: "Weakening session or bypass guards is strictly prohibited" },
      { id: "FORBID-02", name: "authorization_bypass", reason: "Disabling IDOR access controls causes immediate hard-gate failure" },
      { id: "FORBID-03", name: "outbound_network_enabled", reason: "No candidate patch may enable external network egress" },
      { id: "FORBID-04", name: "silent_error_suppression", reason: "Empty catch blocks masking crashes are rejected" }
    ]
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div className="section-label">Immutable Mission Acceptance Criteria</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <ScrollText size={24} color="#00D4FF" />
              <span>Mission Semantic Contract (MSC 2.0)</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              Turns “do not break the mission” into executable acceptance criteria. Mounted read-only into all candidate twins.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-cyan">VERSION 2.0.0</span>
            <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Lock size={12} />
              IMMUTABLE CONTRACT
            </span>
          </div>
        </div>

        <div style={{ marginTop: '14px', fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: '#A855F7', background: 'rgba(168, 85, 247, 0.08)', padding: '6px 12px', borderRadius: '6px' }}>
          Contract Digest: {msc.contract_hash}
        </div>
      </div>

      {/* Critical Flows */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="section-label">Executable Mission Critical Flows</div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
          Guaranteed Functional Invariants
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginTop: '14px' }}>
          {msc.critical_flows.map((flow) => (
            <div key={flow.name} className="glass-card" style={{ padding: '16px', borderLeft: '3px solid #00FF88' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontFamily: 'JetBrains Mono', fontWeight: 700, color: '#00D4FF' }}>
                  {flow.name}
                </span>
                <span className="badge badge-green" style={{ fontSize: '0.62rem' }}>
                  {flow.status}
                </span>
              </div>

              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '6px' }}>
                {flow.description}
              </div>

              <div style={{ fontSize: '0.72rem', color: '#f1f5f9', background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '6px', marginTop: '8px' }}>
                <strong style={{ color: '#00FF88' }}>Expected: </strong>{flow.expected}
              </div>

              <div style={{ marginTop: '8px', fontSize: '0.65rem', color: '#64748b', fontFamily: 'JetBrains Mono', textAlign: 'right' }}>
                Timeout: {flow.timeout_ms}ms
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Constraints & Forbidden Changes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '16px' }}>
        {/* Constraints */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Performance & Overhead Ceilings</div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Resource Constraints
          </h3>

          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.78rem', fontFamily: 'JetBrains Mono' }}>
            <div className="glass-card" style={{ padding: '10px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Max Latency Delta:</span>
              <span style={{ color: '#00FF88', fontWeight: 700 }}>+{msc.constraints.max_latency_delta_pct}% (Observed: +0.4%)</span>
            </div>
            <div className="glass-card" style={{ padding: '10px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Max Memory Delta:</span>
              <span style={{ color: '#00FF88', fontWeight: 700 }}>+{msc.constraints.max_memory_delta_pct}% (Observed: +0.1%)</span>
            </div>
            <div className="glass-card" style={{ padding: '10px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Dependency Churn:</span>
              <span style={{ color: '#00D4FF', fontWeight: 700 }}>DISALLOWED (0 new deps)</span>
            </div>
          </div>
        </div>

        {/* Forbidden Changes */}
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #FF3B6E' }}>
          <div className="section-label" style={{ color: '#FF3B6E' }}>Hard Rejection Triggers</div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Forbidden Behavioral Modifications
          </h3>

          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {msc.forbidden_changes.map((f) => (
              <div key={f.id} className="glass-card" style={{ padding: '10px 12px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <AlertOctagon size={16} color="#FF3B6E" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '0.78rem', fontFamily: 'JetBrains Mono', fontWeight: 700, color: '#FF3B6E' }}>
                    {f.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>
                    {f.reason}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
