import React, { useState } from 'react';
import { 
  ShieldAlert, CheckCircle2, XCircle, Code, Award, 
  FileCheck, Database, Lock, Search, Filter, RefreshCw, AlertTriangle
} from 'lucide-react';
import { queryImmuneMemory } from '../api/client';

export default function ImmuneMemoryView({ memoryData, negativeData }) {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);

  const vaccines = memoryData || [
    {
      vaccine_id: "VAC-IMMUNE-CWE95-001",
      vulnerability_fingerprint: "cwe95:allocations:eval_sum",
      cwe: "CWE-95: Eval Injection / Dynamic Code Execution",
      target_system: "OWASP/NodeGoat",
      provenance_run_id: "RUN-DEMO-A5-FINAL",
      assurance_level: "A5_VERIFIED",
      status: "ACTIVE_IMMUNE_DEFENSE",
      reuse_count: 3,
      created_at: "2026-10-05T12:00:00Z",
      trigger_fingerprint: "POST /allocations/:userId with non-numeric preTax payload",
      accepted_repair_pattern: {
        pattern_class: "TYPE_SAFE_PARSING_AND_GUARD",
        template: "Number.parseInt(input, 10); if (Number.isNaN(...) || ... < 0) return 400;",
        rationale: "Prevents execution path from reaching JavaScript dynamic interpreter engine."
      },
      rejected_repair_patterns: [
        {
          pattern: "Regex test with unescaped newline /^[0-9+ ]+$/",
          failure_reason: "Bypassed via newline injection (%0a) in Patch Arena Trial #4"
        },
        {
          pattern: "try { eval(...) } catch (e) { return 0; }",
          failure_reason: "Hard gate fail: side-effects execute before exception is caught."
        }
      ],
      executable_regression_test: {
        test_name: "test_cwe95_allocation_injection_neutralized",
        framework: "Jest / Supertest",
        test_code: "test('should reject malicious allocation string with 400', async () => {\n  const res = await request(app).post('/allocations/1')\n    .send({ preTax: '1; require(\"child_process\").execSync(\"id\"); //', afterTax: '10' });\n  expect(res.status).toBe(400);\n});",
        sha256: "sha256:77bb019e09d134a87cba90123"
      }
    }
  ];

  const negativeMemories = negativeData || [
    {
      counterexample_id: "CTX-CWE95-EVAL-RETAINED-001",
      vulnerability_fingerprint: "cwe95:allocations:eval_sum",
      cwe: "CWE-95: Eval Injection",
      failed_gate: "G5_SECURITY_INVARIANT",
      candidate_id: "CAND-PATCH-D-NEGATIVE-CONTROL",
      failure_reason: "Dangerous sink 'eval' retained in patched body without neutralization",
      occurrence_count: 2,
      counterexample: {
        input: "preTax=1;process.exit(1)",
        expected: "Rejected with HTTP 400",
        actual: "Vulnerability probe succeeded"
      },
      timestamp: "2026-10-05T12:00:00Z"
    }
  ];

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    setIsSearching(true);
    try {
      const res = await queryImmuneMemory(searchQuery, searchQuery);
      setSearchResults(res);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const displayedVaccines = searchResults ? (searchResults.positive_vaccines || []) : vaccines;
  const displayedNegatives = searchResults ? (searchResults.negative_counterexamples || []) : negativeMemories;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div className="section-label">Verified Defense Knowledge Base</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <ShieldAlert size={24} color="#00FF88" />
              <span>Cyber Immune Memory (Bidirectional Defense Knowledge)</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              Stores verified positive vaccines and deterministic negative counterexamples. Serves offline RAG grounding for Qwen 2.5 without model fine-tuning.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span className="badge badge-green">{vaccines.length} POSITIVE VACCINES</span>
            <span className="badge badge-pink">{negativeMemories.length} NEGATIVE COUNTEREXAMPLES</span>
            <span className="badge badge-cyan">ZERO MODEL DRIFT</span>
          </div>
        </div>

        {/* Semantic Fingerprint Search Bar */}
        <form onSubmit={handleSearch} style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} color="#00D4FF" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            <input
              type="text"
              placeholder="Search by vulnerability fingerprint, CWE, or component (e.g. cwe95, allocations, eval)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px 10px 38px',
                background: 'rgba(2, 6, 23, 0.7)',
                border: '1px solid rgba(0, 212, 255, 0.3)',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '0.82rem',
                fontFamily: 'JetBrains Mono',
                outline: 'none'
              }}
            />
          </div>
          <button 
            type="submit" 
            className="action-btn"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0 18px', background: 'rgba(0, 212, 255, 0.15)', borderColor: '#00D4FF', color: '#00D4FF' }}
          >
            {isSearching ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
            <span>Query Memory</span>
          </button>
          {searchResults && (
            <button
              type="button"
              onClick={() => { setSearchResults(null); setSearchQuery(''); }}
              style={{ padding: '0 14px', background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px', color: '#94a3b8', fontSize: '0.78rem', cursor: 'pointer' }}
            >
              Reset
            </button>
          )}
        </form>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
          <button
            onClick={() => setActiveTab('all')}
            className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            style={{
              padding: '6px 14px',
              fontSize: '0.76rem',
              borderRadius: '6px',
              background: activeTab === 'all' ? 'rgba(0, 212, 255, 0.2)' : 'transparent',
              border: '1px solid ' + (activeTab === 'all' ? '#00D4FF' : 'rgba(255, 255, 255, 0.1)'),
              color: activeTab === 'all' ? '#00D4FF' : '#94a3b8',
              cursor: 'pointer'
            }}
          >
            All Memory ({displayedVaccines.length + displayedNegatives.length})
          </button>
          <button
            onClick={() => setActiveTab('vaccines')}
            className={`tab-btn ${activeTab === 'vaccines' ? 'active' : ''}`}
            style={{
              padding: '6px 14px',
              fontSize: '0.76rem',
              borderRadius: '6px',
              background: activeTab === 'vaccines' ? 'rgba(0, 255, 136, 0.2)' : 'transparent',
              border: '1px solid ' + (activeTab === 'vaccines' ? '#00FF88' : 'rgba(255, 255, 255, 0.1)'),
              color: activeTab === 'vaccines' ? '#00FF88' : '#94a3b8',
              cursor: 'pointer'
            }}
          >
            Positive Vaccines ({displayedVaccines.length})
          </button>
          <button
            onClick={() => setActiveTab('negatives')}
            className={`tab-btn ${activeTab === 'negatives' ? 'active' : ''}`}
            style={{
              padding: '6px 14px',
              fontSize: '0.76rem',
              borderRadius: '6px',
              background: activeTab === 'negatives' ? 'rgba(255, 59, 110, 0.2)' : 'transparent',
              border: '1px solid ' + (activeTab === 'negatives' ? '#FF3B6E' : 'rgba(255, 255, 255, 0.1)'),
              color: activeTab === 'negatives' ? '#FF3B6E' : '#94a3b8',
              cursor: 'pointer'
            }}
          >
            Negative Counterexamples ({displayedNegatives.length})
          </button>
        </div>
      </div>

      {/* Vaccines (Positive Memory) */}
      {(activeTab === 'all' || activeTab === 'vaccines') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="section-label" style={{ color: '#00FF88', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} />
            <span>Positive Vaccines (Accepted & Formally Gated Repairs)</span>
          </div>
          {displayedVaccines.length === 0 ? (
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
              No positive vaccines match the current filter.
            </div>
          ) : (
            displayedVaccines.map((vac) => (
              <div key={vac.vaccine_id} className="glass-panel" style={{ padding: '22px', borderLeft: '4px solid #00FF88' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1rem', fontFamily: 'JetBrains Mono', fontWeight: 800, color: '#00FF88' }}>
                        {vac.vaccine_id}
                      </span>
                      <span className="badge badge-green">{vac.assurance_level}</span>
                      <span className="badge badge-cyan">{vac.target_system}</span>
                      {vac.reuse_count && (
                        <span className="badge badge-purple" style={{ fontSize: '0.68rem' }}>
                          REUSED {vac.reuse_count}x
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
                      {vac.cwe}
                    </h3>
                  </div>

                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'JetBrains Mono' }}>
                    Provenance: {vac.provenance_run_id} | Created: {vac.created_at}
                  </div>
                </div>

                {/* Trigger & Fingerprint */}
                <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '10px', fontSize: '0.78rem', fontFamily: 'JetBrains Mono' }}>
                  <div className="glass-card" style={{ padding: '10px' }}>
                    <div style={{ fontSize: '0.62rem', color: '#64748b', textTransform: 'uppercase' }}>Vulnerability Fingerprint</div>
                    <div style={{ color: '#A855F7', marginTop: '2px' }}>{vac.vulnerability_fingerprint}</div>
                  </div>
                  <div className="glass-card" style={{ padding: '10px' }}>
                    <div style={{ fontSize: '0.62rem', color: '#64748b', textTransform: 'uppercase' }}>Trigger Signature</div>
                    <div style={{ color: '#00D4FF', marginTop: '2px' }}>{vac.trigger_fingerprint}</div>
                  </div>
                </div>

                {/* Accepted Pattern vs Rejected Patterns */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px', marginTop: '14px' }}>
                  {/* Accepted Repair Pattern */}
                  <div className="glass-card" style={{ padding: '14px', borderLeft: '3px solid #00FF88' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <CheckCircle2 size={15} color="#00FF88" />
                      <span className="section-label" style={{ color: '#00FF88' }}>Accepted Repair Pattern</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff' }}>
                      {vac.accepted_repair_pattern?.pattern_class}
                    </div>
                    <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '4px', color: '#00FF88', fontFamily: 'JetBrains Mono', fontSize: '0.72rem', marginTop: '6px', overflowX: 'auto' }}>
                      {vac.accepted_repair_pattern?.template}
                    </pre>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '6px' }}>
                      {vac.accepted_repair_pattern?.rationale}
                    </div>
                  </div>

                  {/* Rejected Anti-Patterns */}
                  <div className="glass-card" style={{ padding: '14px', borderLeft: '3px solid #FF3B6E' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <XCircle size={15} color="#FF3B6E" />
                      <span className="section-label" style={{ color: '#FF3B6E' }}>Rejected Anti-Patterns</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
                      {vac.rejected_repair_patterns?.map((rej, idx) => (
                        <div key={idx} style={{ background: 'rgba(255, 59, 110, 0.08)', padding: '8px', borderRadius: '4px', border: '1px solid rgba(255, 59, 110, 0.2)' }}>
                          <div style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: '#fff' }}>{rej.pattern}</div>
                          <div style={{ fontSize: '0.68rem', color: '#FF3B6E', marginTop: '2px' }}>{rej.failure_reason}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Executable Regression Test Code */}
                <div style={{ marginTop: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span className="section-label">Compiled Executable Regression Test Harness</span>
                    <span style={{ fontSize: '0.68rem', fontFamily: 'JetBrains Mono', color: '#A855F7' }}>
                      {vac.executable_regression_test?.sha256}
                    </span>
                  </div>
                  <pre style={{
                    background: 'rgba(2, 6, 16, 0.95)',
                    padding: '12px 14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(0, 212, 255, 0.2)',
                    color: '#e2e8f0',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '0.74rem',
                    lineHeight: '1.5',
                    overflowX: 'auto'
                  }}>
                    {vac.executable_regression_test?.test_code}
                  </pre>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Negative Counterexamples */}
      {(activeTab === 'all' || activeTab === 'negatives') && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
          <div className="section-label" style={{ color: '#FF3B6E', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <XCircle size={16} />
            <span>Negative Counterexamples (Deterministic Gate Rejections & Flawed Candidates)</span>
          </div>
          {displayedNegatives.length === 0 ? (
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
              No negative counterexamples match the current filter.
            </div>
          ) : (
            displayedNegatives.map((neg) => (
              <div key={neg.counterexample_id} className="glass-panel" style={{ padding: '22px', borderLeft: '4px solid #FF3B6E' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1rem', fontFamily: 'JetBrains Mono', fontWeight: 800, color: '#FF3B6E' }}>
                        {neg.counterexample_id}
                      </span>
                      <span className="badge badge-pink">{neg.failed_gate} FAIL</span>
                      <span className="badge badge-yellow">{neg.candidate_id}</span>
                      {neg.occurrence_count && (
                        <span className="badge badge-purple" style={{ fontSize: '0.68rem' }}>
                          REJECTED {neg.occurrence_count}x
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#fff', marginTop: '4px' }}>
                      {neg.cwe} — {neg.failure_reason}
                    </div>
                  </div>

                  <div style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'JetBrains Mono' }}>
                    Fingerprint: {neg.vulnerability_fingerprint} | Recorded: {neg.timestamp}
                  </div>
                </div>

                {/* Counterexample Evidence Details */}
                <div style={{ marginTop: '14px', background: 'rgba(255, 59, 110, 0.05)', padding: '12px 14px', borderRadius: '6px', border: '1px solid rgba(255, 59, 110, 0.2)' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#FF3B6E', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Machine Counterexample Evidence
                  </div>
                  <pre style={{
                    color: '#f87171',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '0.74rem',
                    lineHeight: '1.4',
                    margin: 0,
                    overflowX: 'auto',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {typeof neg.counterexample === 'object' 
                      ? JSON.stringify(neg.counterexample, null, 2) 
                      : String(neg.counterexample)}
                  </pre>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
