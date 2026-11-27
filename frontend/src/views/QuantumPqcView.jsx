import React, { useState } from 'react';
import { Atom, ShieldCheck, AlertTriangle, Cpu, Zap, Key, RefreshCw, BarChart2 } from 'lucide-react';

export default function QuantumPqcView({ quantumData, pqcData, onRerunHadamard }) {
  const [isSimulating, setIsSimulating] = useState(false);
  const qData = quantumData || {
    simulator: "IBM Qiskit Statevector Simulator v2.5",
    circuit: { qubits: 4, gates: ["H(0)", "H(1)", "H(2)", "H(3)"], dimension: 16 },
    shannon_entropy_bits: 4.0,
    ideal_entropy_bits: 4.0,
    entropy_efficiency_pct: 100.0,
    generated_quantum_nonce: "QN-0x1101-9B84E1A0",
    probabilities: {
      "0000": 0.0625, "0001": 0.0625, "0010": 0.0625, "0011": 0.0625,
      "0100": 0.0625, "0101": 0.0625, "0110": 0.0625, "0111": 0.0625,
      "1000": 0.0625, "1001": 0.0625, "1010": 0.0625, "1011": 0.0625,
      "1100": 0.0625, "1101": 0.0625, "1110": 0.0625, "1111": 0.0625
    },
    provenance_disclaimer: "Transparent Provenance: Statevector quantum probability distribution sampling combined with local OS CSPRNG. It demonstrates quantum entropy principles and does not claim to operate on physical cryogenic QPU hardware."
  };

  const pData = pqcData || {
    pqrs_score: 38.5,
    findings: [
      { file: "config/env/all.js:38", primitive: "DES-EDE-CBC", current_security_bits: 56, quantum_status: "CRITICALLY_BROKEN", migration_target: "AES-256-GCM / ML-KEM-768", urgency: "IMMEDIATE" },
      { file: "app/routes/session.js:22", primitive: "MD5 Hash", current_security_bits: 0, quantum_status: "BROKEN", migration_target: "SHA-384 / SLH-DSA-SHA2-128s", urgency: "IMMEDIATE" },
      { file: "config/security/certs.js:14", primitive: "RSA-2048 Cert", current_security_bits: 112, quantum_status: "VULNERABLE_TO_SHOR", migration_target: "FIPS 204: ML-DSA-65 (Dilithium3)", urgency: "PQC_TRANSITION" }
    ],
    pqc_migration_roadmap: [
      { standard: "FIPS 203 (ML-KEM)", algorithm: "CRYSTALS-Kyber", purpose: "General Post-Quantum Encryption & Key Encapsulation (Levels 512, 768, 1024)" },
      { standard: "FIPS 204 (ML-DSA)", algorithm: "CRYSTALS-Dilithium", purpose: "Primary Post-Quantum Digital Signature Standard" },
      { standard: "FIPS 205 (SLH-DSA)", algorithm: "SPHINCS+", purpose: "Stateless Hash-Based Digital Signatures (Alternative Backup)" }
    ]
  };

  const handleSimulate = async () => {
    setIsSimulating(true);
    try {
      await onRerunHadamard();
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div className="section-label">Quantum Security & Post-Quantum Cryptography</div>
            <div className="page-title" style={{ marginTop: '4px' }}>
              <Atom size={24} color="#A855F7" />
              <span>IBM Qiskit 2.5 Simulation & PQC Migration Engine</span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '6px' }}>
              Statevector simulation of 4-qubit Hadamard quantum superposition, hybrid quantum nonces, and codebase auditing for NIST post-quantum cryptographic standards.
            </div>
          </div>

          <button onClick={handleSimulate} disabled={isSimulating} className="btn-primary" style={{ background: 'linear-gradient(135deg, #A855F7 0%, #7e22ce 100%)', boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)' }}>
            <RefreshCw size={15} className={isSimulating ? 'cursor-blink' : ''} />
            <span>{isSimulating ? 'Simulating Circuit...' : 'Simulate 4-Qubit Hadamard'}</span>
          </button>
        </div>

        {/* Provenance Transparency Alert */}
        <div style={{
          marginTop: '16px',
          background: 'rgba(168, 85, 247, 0.08)',
          border: '1px solid rgba(168, 85, 247, 0.3)',
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '0.78rem',
          color: '#f1f5f9'
        }}>
          <strong style={{ color: '#A855F7' }}>HONEST PROVENANCE: </strong>
          {qData.provenance_disclaimer}
        </div>
      </div>

      {/* 4-Qubit Hadamard Circuit & Shannon Entropy */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px' }}>
        {/* Probability Distribution */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Quantum Superposition Statevector</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            |ψ⟩ = H^4 |0000⟩ (16 Orthogonal Basis States)
          </h3>

          <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
            {Object.entries(qData.probabilities).map(([state, prob]) => (
              <div key={state} className="glass-card" style={{ padding: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.72rem', fontFamily: 'JetBrains Mono', color: '#A855F7', fontWeight: 700 }}>
                  |{state}⟩
                </div>
                <div style={{ fontSize: '0.75rem', fontFamily: 'JetBrains Mono', color: '#00FF88', marginTop: '2px' }}>
                  {(prob * 100).toFixed(2)}%
                </div>
                {/* Visual bar */}
                <div style={{ height: '4px', background: 'rgba(0, 212, 255, 0.3)', borderRadius: '2px', marginTop: '4px', overflow: 'hidden' }}>
                  <div style={{ width: '100%', height: '100%', background: '#00D4FF' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Entropy Calculus & Hybrid Nonce */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div className="section-label">Entropy Metrics & Hybrid Nonce</div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
            Shannon Information Entropy
          </h3>

          <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div className="glass-card" style={{ padding: '14px' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b' }}>Measured Shannon Entropy</div>
              <div style={{ fontSize: '2.2rem', fontFamily: 'JetBrains Mono', fontWeight: 900, color: '#00FF88', marginTop: '2px' }}>
                {qData.shannon_entropy_bits} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>/ 4.00 bits</span>
              </div>
              <div style={{ fontSize: '0.7rem', color: '#00D4FF', marginTop: '2px', fontFamily: 'JetBrains Mono' }}>
                Ideal Uniform Efficiency: {qData.entropy_efficiency_pct}%
              </div>
            </div>

            <div className="glass-card" style={{ padding: '14px', borderLeft: '3px solid #A855F7' }}>
              <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#A855F7', fontWeight: 700 }}>Generated Hybrid Quantum Nonce</div>
              <div style={{ fontSize: '1rem', fontFamily: 'JetBrains Mono', color: '#fff', fontWeight: 800, marginTop: '4px' }}>
                {qData.generated_quantum_nonce}
              </div>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: '4px' }}>
                Seeded into Blockchain Proof Block header.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PQC Audit & NIST Migration Roadmap */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <div className="section-label">Post-Quantum Cryptographic Audit</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
              Target Codebase Vulnerability Scan (PQRS Score: {pData.pqrs_score}/100)
            </h3>
          </div>
          <span className="badge badge-amber">CRQC MIGRATION MANDATED</span>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', fontFamily: 'JetBrains Mono' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(168, 85, 247, 0.2)', textAlign: 'left', color: '#64748b' }}>
              <th style={{ padding: '8px' }}>LOCATION</th>
              <th style={{ padding: '8px' }}>LEGACY ALGORITHM</th>
              <th style={{ padding: '8px' }}>QUANTUM THREAT</th>
              <th style={{ padding: '8px' }}>RECOMMENDED NIST STANDARD</th>
              <th style={{ padding: '8px' }}>URGENCY</th>
            </tr>
          </thead>
          <tbody>
            {pData.findings.map((f, i) => (
              <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '8px', color: '#00D4FF' }}>{f.file}</td>
                <td style={{ padding: '8px', color: '#FF3B6E', fontWeight: 700 }}>{f.primitive}</td>
                <td style={{ padding: '8px', color: '#FFA500' }}>{f.quantum_status}</td>
                <td style={{ padding: '8px', color: '#00FF88' }}>{f.migration_target}</td>
                <td style={{ padding: '8px' }}><span className="badge badge-red">{f.urgency}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
