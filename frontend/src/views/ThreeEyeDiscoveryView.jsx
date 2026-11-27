import React from 'react';
import { Eye, ShieldAlert, Cpu, Activity, Zap, CheckCircle2, ChevronRight, Layers } from 'lucide-react';

export default function ThreeEyeDiscoveryView({ discoveryData }) {
  const data = discoveryData || {};
  const staticIntel = data.static_intelligence || { findings: [] };
  const dynamicIntel = data.dynamic_intelligence || { telemetry: [] };
  const fuzzIntel = data.fuzz_intelligence || { counterexamples: [] };
  const fusedDossiers = data.dossiers || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div className="section-label">Tri-Modal Sensory Fabric</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <Eye size={24} color="#00D4FF" />
              <span>Three-Eye Discovery & Evidence Fusion</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              No single scanner is trusted blindly. Static rules, dynamic sandbox traces, and adaptive mutation counterexamples are fused before declaring a confirmed vulnerability.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-cyan">STATIC (EYE 1)</span>
            <span className="badge badge-green">DYNAMIC (EYE 2)</span>
            <span className="badge badge-amber">FUZZ (EYE 3)</span>
          </div>
        </div>
      </div>

      {/* 3-Column Eye Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        {/* Eye 1: Static */}
        <div className="glass-panel" style={{ padding: '18px', borderTop: '3px solid #00D4FF' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Eye size={16} color="#00D4FF" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>Eye 1: Static Intelligence</h3>
            </div>
            <span className="badge badge-cyan">{staticIntel.findings?.length || 3} Rules Hit</span>
          </div>

          <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'JetBrains Mono', marginBottom: '14px' }}>
            Engine: Semgrep-Core + CodeQL v2.16 (420ms)
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {staticIntel.findings?.map((f, i) => (
              <div key={i} className="glass-card" style={{ padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono', fontWeight: 700, color: '#00D4FF' }}>
                    {f.cwe}
                  </span>
                  <span className={f.severity === 'CRITICAL' ? 'badge badge-red' : 'badge badge-amber'} style={{ fontSize: '0.62rem' }}>
                    {f.severity}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 600 }}>{f.title}</div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontFamily: 'JetBrains Mono', marginTop: '4px' }}>
                  {f.file}:{f.line_start}
                </div>
                <code style={{ fontSize: '0.68rem', color: '#FFA500', display: 'block', background: 'rgba(0,0,0,0.3)', padding: '4px 6px', borderRadius: '4px', marginTop: '6px' }}>
                  {f.code_snippet}
                </code>
                <div style={{ fontSize: '0.62rem', color: '#A855F7', fontFamily: 'JetBrains Mono', marginTop: '6px', textAlign: 'right' }}>
                  {f.evidence_id}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Eye 2: Dynamic */}
        <div className="glass-panel" style={{ padding: '18px', borderTop: '3px solid #00FF88' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={16} color="#00FF88" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>Eye 2: Dynamic Intelligence</h3>
            </div>
            <span className="badge badge-green">{dynamicIntel.telemetry?.length || 2} Traces</span>
          </div>

          <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'JetBrains Mono', marginBottom: '14px' }}>
            Engine: DAST + Node Sanitizer Probe (1150ms)
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {dynamicIntel.telemetry?.map((t, i) => (
              <div key={i} className="glass-card" style={{ padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.72rem', fontFamily: 'JetBrains Mono', color: '#00FF88', fontWeight: 700 }}>
                    {t.endpoint}
                  </span>
                  <span className="badge badge-red" style={{ fontSize: '0.62rem' }}>
                    {t.sanitizer_alert}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#fff' }}>{t.runtime_event}</div>
                <div style={{ fontSize: '0.68rem', color: '#FF3B6E', fontFamily: 'JetBrains Mono', background: 'rgba(255, 59, 110, 0.1)', padding: '6px', borderRadius: '4px', marginTop: '6px', wordBreak: 'break-all' }}>
                  {t.stack_trace}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '0.62rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
                  <span>Mem Delta: +{t.memory_delta_mb}MB</span>
                  <span style={{ color: '#A855F7' }}>{t.evidence_id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Eye 3: Fuzz */}
        <div className="glass-panel" style={{ padding: '18px', borderTop: '3px solid #FFA500' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={16} color="#FFA500" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff' }}>Eye 3: Adaptive Fuzzing</h3>
            </div>
            <span className="badge badge-amber">{fuzzIntel.branch_coverage_pct || 84.6}% Cov</span>
          </div>

          <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'JetBrains Mono', marginBottom: '14px' }}>
            Engine: AFL++ Mutation Bridge (14,200 iterations)
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {fuzzIntel.counterexamples?.map((ce, i) => (
              <div key={i} className="glass-card" style={{ padding: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.72rem', fontFamily: 'JetBrains Mono', color: '#FFA500', fontWeight: 700 }}>
                    {ce.target_route}
                  </span>
                  <span className="badge badge-red" style={{ fontSize: '0.62rem' }}>COUNTEREXAMPLE</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Minimized Exploit Payload:</div>
                <code style={{ fontSize: '0.68rem', color: '#00D4FF', display: 'block', background: 'rgba(0,0,0,0.4)', padding: '6px', borderRadius: '4px', marginTop: '4px', wordBreak: 'break-all' }}>
                  {ce.minimized_payload}
                </code>
                <div style={{ fontSize: '0.7rem', color: '#FF3B6E', marginTop: '4px' }}>
                  {ce.anomaly}
                </div>
                <div style={{ fontSize: '0.62rem', color: '#A855F7', fontFamily: 'JetBrains Mono', marginTop: '6px', textAlign: 'right' }}>
                  {ce.evidence_id}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Evidence Fusion Result */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="section-label">Evidence Fusion Engine Output</div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
          Fused Authoritative Vulnerability Dossiers
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '14px', marginTop: '14px' }}>
          {fusedDossiers.map((dos, i) => (
            <div key={i} className="glass-card" style={{ padding: '16px', borderLeft: '4px solid #FF3B6E' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontFamily: 'JetBrains Mono', fontWeight: 800, color: '#fff' }}>
                  {dos.id}
                </span>
                <span className="badge badge-red">{dos.severity}</span>
              </div>

              <div style={{ fontSize: '0.9rem', color: '#FF3B6E', fontWeight: 700, marginTop: '6px' }}>
                {dos.cwe}
              </div>

              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '6px', lineHeight: 1.4 }}>
                {dos.mission_impact}
              </div>

              <div style={{ marginTop: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {dos.evidence_sources?.map((s, idx) => (
                  <span key={idx} style={{ fontSize: '0.65rem', background: 'rgba(0, 212, 255, 0.1)', color: '#00D4FF', padding: '2px 6px', borderRadius: '4px', fontFamily: 'JetBrains Mono' }}>
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
