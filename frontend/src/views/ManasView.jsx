import React, { useState } from 'react';
import { BrainCircuit, Cpu, ShieldAlert, CheckCircle, Zap, Send, RotateCw, AlertTriangle, ArrowRight } from 'lucide-react';

export default function ManasView({ manasData, onTriggerReasoning, isExecuting }) {
  const [userPrompt, setUserPrompt] = useState('Why does NodeGoat allocations.js eval() cause RCE, and how should Number.parseInt be used instead?');
  const [liveOutput, setLiveOutput] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);

  const manas = manasData || {
    finding_id: "FIND-NODEGOAT-RCE-001",
    model_provider: "Local Ollama Host",
    model_name: "qwen2.5:1.5b",
    model_status: "ONLINE (Connected to local Qwen 2.5)",
    knowledge_firewall: {
      role: "PROPOSAL_ONLY",
      can_approve_patch: false,
      can_certify_assurance: false,
      disclaimer: "MANAS proposes repair hypotheses. NETRA independent judge decides."
    },
    evidence_supplied: [
      "E-S: Static AST detection of eval(preTax + ' + ' + afterTax)",
      "E-D: Dynamic trace of child_process.exec in sandbox execution",
      "E-R: PRAHAAR exit_code 0 exploit marker <<PRAHAAR_EXPLOIT_VERIFIED>>"
    ],
    root_cause_hypothesis: "Direct string interpolation into dynamic evaluation runtime allows arbitrary code execution.",
    security_invariant: "INVAR-01: No untrusted string may ever reach dynamic evaluation context; all arithmetic inputs must be verified numeric primitives.",
    model_reasoning_summary: "The root cause is unvalidated dynamic evaluation of unsanitized user-controlled input strings in eval(preTax + ' + ' + afterTax). An attacker can inject arbitrary JavaScript commands that execute with process privilege. Repair requires replacing eval with strict integer parsing (Number.parseInt) and validating that both values are finite numbers.",
    confidence_score: 0.94,
    context_tokens_used: 348,
    proposed_strategies: [
      {
        strategy_id: "STRAT-A",
        name: "Minimal Input Sanitization",
        description: "Parse preTax and afterTax using parseInt() before evaluating or adding.",
        risk_assessment: "Low risk of regression, but may allow NaN or edge cases if not checked."
      },
      {
        strategy_id: "STRAT-B",
        name: "Root-Cause Safe Arithmetic (Recommended)",
        description: "Completely eliminate eval(). Convert inputs via Number() or parseInt(..., 10) with isNaN validation, then perform standard addition.",
        risk_assessment: "Completely eliminates CWE-95 root cause and preserves mission contract."
      },
      {
        strategy_id: "STRAT-C",
        name: "Defense-in-Depth Hardening",
        description: "Combine Number validation, bounds checking (0 to 100%), and freeze object properties before database mutation.",
        risk_assessment: "Provides maximum resilience; slightly higher code churn."
      }
    ]
  };

  const handleLiveQuery = async (e) => {
    e.preventDefault();
    if (!userPrompt.trim()) return;
    setIsQuerying(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/v1/manas/reason', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ finding_id: 'FIND-NODEGOAT-RCE-001' })
      });
      const data = await res.json();
      setLiveOutput(data.model_reasoning_summary || 'Reasoning received from local Qwen 2.5.');
    } catch (err) {
      setLiveOutput('Error communicating with local reasoner: ' + err.message);
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div className="section-label">Evidence-Grounded AI Causal Reasoner</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <BrainCircuit size={24} color="#00D4FF" />
              <span>MANAS Causal Engine (Qwen 2.5)</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              Grounds LLM reasoning in verified sandbox evidence. Proposes causal root causes and repair strategies under strict knowledge firewall constraints.
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-green">LOCAL OLLAMA: {manas.model_name}</span>
            <span className="badge badge-amber">CONF: {(manas.confidence_score * 100).toFixed(0)}%</span>
          </div>
        </div>

        {/* Knowledge Firewall Warning */}
        <div style={{
          marginTop: '16px',
          background: 'rgba(255, 165, 0, 0.08)',
          border: '1px solid rgba(255, 165, 0, 0.3)',
          borderRadius: '8px',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <ShieldAlert size={20} color="#FFA500" />
          <div style={{ fontSize: '0.78rem', color: '#f1f5f9' }}>
            <strong style={{ color: '#FFA500' }}>KNOWLEDGE FIREWALL ENGAGED: </strong>
            MANAS can generate repair candidates and causal explanations, but CANNOT self-certify patches, approve promotion, or alter assurance gates. NETRA holds sole promotion authority.
          </div>
        </div>
      </div>

      {/* Evidence Supplied & Root-Cause Hypothesis */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px' }}>
        {/* Evidence Supplied */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Evidence Package Provided to Model</div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Tri-Source Grounding Slice
          </h3>

          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {manas.evidence_supplied?.map((ev, i) => (
              <div key={i} className="glass-card" style={{ padding: '10px', fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: '#00D4FF' }}>
                ✓ {ev}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '16px', fontSize: '0.72rem', color: '#64748b', fontFamily: 'JetBrains Mono' }}>
            Context tokens: {manas.context_tokens_used} | Model: {manas.model_name}
          </div>
        </div>

        {/* Root Cause & Invariant */}
        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #00D4FF' }}>
          <div className="section-label">Causal Explanation</div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Root-Cause Hypothesis & Security Invariant
          </h3>

          <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="glass-card" style={{ padding: '12px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#FF3B6E', fontWeight: 700 }}>Root-Cause Hypothesis</div>
              <div style={{ fontSize: '0.82rem', color: '#f1f5f9', marginTop: '4px', lineHeight: 1.4 }}>
                {manas.root_cause_hypothesis}
              </div>
            </div>

            <div className="glass-card" style={{ padding: '12px', borderLeft: '3px solid #00FF88' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#00FF88', fontWeight: 700 }}>Security Invariant Contract</div>
              <div style={{ fontSize: '0.82rem', color: '#00FF88', marginTop: '4px', fontFamily: 'JetBrains Mono', lineHeight: 1.4 }}>
                {manas.security_invariant}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Model Reasoning Summary */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="section-label">Model Reasoning Synthesized Output</div>
        <div style={{
          marginTop: '10px',
          background: 'rgba(8, 14, 28, 0.8)',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid rgba(0, 212, 255, 0.2)',
          fontSize: '0.85rem',
          lineHeight: '1.6',
          color: '#e2e8f0',
          fontFamily: 'JetBrains Mono'
        }}>
          {liveOutput || manas.model_reasoning_summary}
        </div>
      </div>

      {/* Proposed Repair Strategies */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div className="section-label">Repair Strategies Formulated for Patch Forge</div>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
          Autonomous Repair Candidates
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginTop: '14px' }}>
          {manas.proposed_strategies?.map((strat) => (
            <div
              key={strat.strategy_id}
              className="glass-card"
              style={{
                padding: '16px',
                borderLeft: strat.strategy_id === 'STRAT-B' ? '3px solid #00FF88' : '1px solid rgba(255,255,255,0.08)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: '#00D4FF', fontWeight: 700 }}>
                  {strat.strategy_id}
                </span>
                {strat.strategy_id === 'STRAT-B' && (
                  <span className="badge badge-green" style={{ fontSize: '0.62rem' }}>OPTIMAL SURVIVOR</span>
                )}
              </div>

              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginTop: '6px' }}>
                {strat.name}
              </div>

              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '6px', lineHeight: 1.4 }}>
                {strat.description}
              </div>

              <div style={{ fontSize: '0.7rem', color: '#FFA500', marginTop: '10px', background: 'rgba(255, 165, 0, 0.08)', padding: '6px 8px', borderRadius: '4px' }}>
                Risk: {strat.risk_assessment}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
