import React, { useState } from 'react';
import { Flame, Play, ShieldAlert, CheckCircle, Terminal, Cpu, Database, AlertCircle } from 'lucide-react';

export default function PrahaarView({ reproData, onTriggerRepro, isExecuting }) {
  const repro = reproData || {
    finding_id: "FIND-NODEGOAT-RCE-001",
    sandbox_container_id: "sandbox-prahaar-node18-7f91a2",
    status: "REPRODUCED_SUCCESSFULLY",
    exit_code: 0,
    exploit_marker_found: true,
    input_payload: {
      target_route: "POST /allocations/1",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer session_token_123" },
      body: {
        preTax: "1; process.stdout.write('<<PRAHAAR_EXPLOIT_VERIFIED>>'); //",
        afterTax: "10"
      }
    },
    expected_behavior: "Input rejected with HTTP 400 Bad Request or sanitized integer arithmetic.",
    observed_behavior: "Arbitrary code execution confirmed inside isolated sandbox container context.",
    raw_trace: "[SANDBOX_START] Mounting read-only baseline container at /app\n[EXEC] Injecting PRAHAAR forensic replay testcase...\n[TARGET_LOG] POST /allocations/1 HTTP/1.1\n[TARGET_LOG] Calculating total allocation with user parameters...\n<<PRAHAAR_EXPLOIT_VERIFIED>>\n[TELEMETRY] Side-effect detected: arbitrary write to process standard output stream\n[CONTAINER_STATE] Exit code: 0 | Exploit marker matched | Invariant violated: INVAR_NO_EVAL",
    replay_artifact: {
      artifact_id: "ART-REPLAY-90A1FF21",
      sha256: "sha256:4d8123e4a90f11...",
      size_bytes: 492
    },
    assurance_transition: {
      prior_level: "A0",
      awarded_level: "A1",
      status: "A1_REPRODUCED_CONFIRMED",
      claim: "Vulnerability definitively confirmed via deterministic machine-observable reproduction trace."
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <div className="section-label">Controlled Forensic Reproduction Lab</div>
            <div className="page-title" style={{ marginTop: '2px', fontSize: '1.25rem' }}>
              <Flame size={20} color="#00D4FF" />
              <span>PRAHAAR Exploit Replay & Sandbox Isolation</span>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '4px' }}>
              A vulnerability is only awarded A1 when machine-observable reproduction succeeds under isolated, sandboxed conditions.
            </div>
          </div>

          <button
            onClick={() => onTriggerRepro(repro.finding_id)}
            disabled={isExecuting}
            className="btn-primary"
            style={{ padding: '6px 14px', fontSize: '0.74rem' }}
          >
            <Play size={13} fill="#030712" />
            <span>Re-execute Sandbox Replay</span>
          </button>
        </div>
      </div>

      {/* Reproduction State & Ladder Award */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Sandbox Replay Telemetry</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>
              Container: {repro.sandbox_container_id}
            </h3>
            <span className="badge badge-green">EXIT CODE {repro.exit_code}</span>
          </div>

          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="glass-card" style={{ padding: '12px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b' }}>Expected Secure Behavior</div>
              <div style={{ fontSize: '0.8rem', color: '#00D4FF', marginTop: '2px' }}>
                {repro.expected_behavior}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '12px', borderLeft: '3px solid #FF3B6E' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#FF3B6E' }}>Observed Compromise Trace</div>
              <div style={{ fontSize: '0.8rem', color: '#f1f5f9', marginTop: '2px' }}>
                {repro.observed_behavior}
              </div>
            </div>
          </div>
        </div>

        {/* Assurance Transition Award */}
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #00FF88' }}>
          <div className="section-label">Assurance State Machine Transition</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
              {repro.assurance_transition?.prior_level}
            </div>
            <span style={{ fontSize: '1.4rem', color: '#00D4FF' }}>➔</span>
            <div style={{ fontSize: '2.2rem', fontWeight: 900, color: '#00FF88', fontFamily: 'JetBrains Mono', textShadow: '0 0 16px rgba(0, 255, 136, 0.6)' }}>
              {repro.assurance_transition?.awarded_level}
            </div>
            <span className="badge badge-green" style={{ marginLeft: 'auto' }}>
              {repro.assurance_transition?.status}
            </span>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '12px', lineHeight: 1.4 }}>
            {repro.assurance_transition?.claim}
          </div>

          <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b' }}>Sealed Replay Artifact</div>
            <div style={{ fontSize: '0.72rem', fontFamily: 'JetBrains Mono', color: '#A855F7', marginTop: '4px' }}>
              {repro.replay_artifact?.artifact_id} ({repro.replay_artifact?.sha256?.slice(0, 24)}...)
            </div>
          </div>
        </div>
      </div>

      {/* Raw Trace Terminal & Exploit Payload */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={16} color="#00D4FF" />
            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>
              Forensic Replay Terminal Execution Trace
            </h3>
          </div>
          <span className="badge badge-cyan">DOCKER LOGS</span>
        </div>

        <pre style={{
          background: 'rgba(2, 6, 16, 0.95)',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid rgba(0, 212, 255, 0.2)',
          color: '#e2e8f0',
          fontFamily: 'JetBrains Mono',
          fontSize: '0.75rem',
          lineHeight: '1.6',
          overflowX: 'auto',
          maxHeight: '260px'
        }}>
          {repro.raw_trace}
        </pre>

        <div style={{ marginTop: '14px' }}>
          <div className="section-label">Injected Exploit Payload (CWE-95)</div>
          <pre style={{
            background: 'rgba(8, 14, 28, 0.7)',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: '#FFA500',
            fontFamily: 'JetBrains Mono',
            fontSize: '0.72rem',
            marginTop: '4px'
          }}>
            {JSON.stringify(repro.input_payload, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
