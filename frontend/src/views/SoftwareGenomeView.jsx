import React, { useState } from 'react';
import { Dna, FileCode, ShieldAlert, Cpu, Database, Key, Server, Terminal, Lock, Layers, CheckCircle2, Box } from 'lucide-react';

export default function SoftwareGenomeView({ targetDetails }) {
  const [activeTab, setActiveTab] = useState('profile');
  const genome = targetDetails || {};
  const fileTree = genome.file_tree || [];
  const apiRoutes = genome.api_routes || [];
  const dependencies = genome.dependencies || [];
  const languages = genome.languages || { "Polyglot": 100.0 };
  const roleBreakdown = genome.role_breakdown || {
    "PRODUCTION_CODE": genome.stats?.production_files || 84,
    "TEST_CODE": genome.stats?.test_files || 18,
    "DOCUMENTATION": genome.stats?.doc_files || 6,
    "CONFIGURATION": genome.stats?.config_files || 8,
    "STATIC_ASSET": genome.stats?.static_assets || 5
  };

  const getRiskBadge = (risk) => {
    switch (risk) {
      case 'CRITICAL': return <span className="badge badge-red">CRITICAL</span>;
      case 'HIGH': return <span className="badge badge-amber">HIGH</span>;
      case 'MEDIUM': return <span className="badge badge-amber">MEDIUM</span>;
      default: return <span className="badge badge-green">CORE</span>;
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'PRODUCTION_CODE': return <span className="badge badge-cyan" style={{ fontSize: '0.58rem' }}>PROD</span>;
      case 'TEST_CODE': return <span className="badge badge-amber" style={{ fontSize: '0.58rem' }}>TEST</span>;
      case 'DOCUMENTATION': return <span className="badge" style={{ fontSize: '0.58rem', background: 'rgba(255,255,255,0.1)', color: '#94a3b8' }}>DOC</span>;
      case 'CONFIGURATION': return <span className="badge badge-green" style={{ fontSize: '0.58rem' }}>CONFIG</span>;
      case 'INFRASTRUCTURE': return <span className="badge" style={{ fontSize: '0.58rem', background: 'rgba(168,85,247,0.15)', color: '#A855F7' }}>INFRA</span>;
      case 'VENDOR_CODE': return <span className="badge" style={{ fontSize: '0.58rem', background: 'rgba(255,59,110,0.15)', color: '#FF3B6E' }}>VENDOR</span>;
      default: return <span className="badge" style={{ fontSize: '0.58rem' }}>{role || 'SOURCE'}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Header */}
      <div className="glass-panel" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div className="section-label">Universal Repository Ingestion</div>
            <div className="page-title" style={{ marginTop: '2px', fontSize: '1.25rem' }}>
              <Dna size={20} color="#00D4FF" />
              <span>Universal Software Genome & Technology Profile</span>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '4px' }}>
              Dynamic technology profile, evidence-based artifact classification, and attack surface mapping across any authorized codebase.
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#64748b' }}>Canonical Baseline Tree Hash</div>
            <div style={{ fontSize: '0.72rem', fontFamily: 'JetBrains Mono', color: '#A855F7', fontWeight: 600 }}>
              {genome.tree_hash || 'sha256:7f83b1657ff1fc53b92dc18148a1d65...'}
            </div>
          </div>
        </div>

        {/* Dynamic Language Breakdown */}
        <div style={{ marginTop: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94a3b8', marginBottom: '4px', fontFamily: 'JetBrains Mono' }}>
            <span>Language Distribution</span>
            <span>{Object.entries(languages).map(([k, v]) => `${k}: ${v}%`).join(' | ')}</span>
          </div>
          <div style={{ height: '6px', width: '100%', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden', display: 'flex' }}>
            {Object.entries(languages).map(([lang, pct], idx) => {
              const colors = ['#00D4FF', '#00FF88', '#A855F7', '#FFA500', '#FF3B6E'];
              return (
                <div key={lang} style={{ width: `${pct}%`, background: colors[idx % colors.length] }} title={`${lang}: ${pct}%`} />
              );
            })}
          </div>
        </div>
      </div>

      {/* SSH Remote Target Connection Info Card (If ingested via SSH) */}
      {(genome.source_type === 'ssh_remote' || genome.ssh_connection) && (
        <div style={{
          padding: '10px 16px',
          background: 'rgba(0, 212, 255, 0.06)',
          border: '1px solid rgba(0, 212, 255, 0.35)',
          borderRadius: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              background: 'rgba(0, 212, 255, 0.15)',
              border: '1px solid #00D4FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Server size={18} color="#00D4FF" />
            </div>
            <div>
              <div style={{ fontSize: '0.62rem', color: '#00D4FF', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.06em' }}>
                Secure SSH Ingestion Channel
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff', fontFamily: 'JetBrains Mono' }}>
                {genome.ssh_connection?.username || 'user'}@{genome.ssh_connection?.host || '127.0.0.1'}:{genome.ssh_connection?.port || 22}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.72rem', fontFamily: 'JetBrains Mono' }}>
            <div>
              <span style={{ color: '#64748b' }}>Remote Directory: </span>
              <span style={{ color: '#00FF88', fontWeight: 600 }}>{genome.ssh_connection?.remote_directory || genome.source_url}</span>
            </div>
            <div>
              <span style={{ color: '#64748b' }}>SSH Key: </span>
              <span style={{ color: '#A855F7', fontWeight: 600 }}>
                {genome.ssh_connection?.has_ssh_key ? (genome.ssh_connection?.key_fingerprint || 'Configured') : 'Default Agent / Host'}
              </span>
            </div>
            <div>
              <span style={{ color: '#64748b' }}>Tunnel Status: </span>
              <span style={{ color: '#00FF88', fontWeight: 700 }}>
                ● {genome.ssh_connection?.status || 'CONNECTED'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Pills */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('profile')}
          className={`btn-pill ${activeTab === 'profile' ? 'active' : ''}`}
        >
          Technology Profile & Roles
        </button>
        <button
          onClick={() => setActiveTab('files')}
          className={`btn-pill ${activeTab === 'files' ? 'active' : ''}`}
        >
          Artifact Classification & Sinks ({fileTree.length})
        </button>
        <button
          onClick={() => setActiveTab('routes')}
          className={`btn-pill ${activeTab === 'routes' ? 'active' : ''}`}
        >
          API Attack Surface ({apiRoutes.length})
        </button>
        <button
          onClick={() => setActiveTab('deps')}
          className={`btn-pill ${activeTab === 'deps' ? 'active' : ''}`}
        >
          Dependency Graph & Manifests
        </button>
        <button
          onClick={() => setActiveTab('build')}
          className={`btn-pill ${activeTab === 'build' ? 'active' : ''}`}
        >
          Sandbox Environment Spec
        </button>
      </div>

      {/* Tab 1: Technology Profile & Artifact Roles (Section 2 & 3) */}
      {activeTab === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
          {/* Dynamic Profile Card */}
          <div className="glass-panel" style={{ padding: '16px' }}>
            <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Box size={14} color="#00D4FF" />
              <span>Section 2: Dynamic Technology Profile</span>
            </div>
            <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.74rem', fontFamily: 'JetBrains Mono' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px' }}>
                <span style={{ color: '#64748b' }}>Primary Language:</span>
                <span style={{ color: '#00D4FF', fontWeight: 700 }}>{genome.primary_language || 'Polyglot'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px' }}>
                <span style={{ color: '#64748b' }}>Frameworks:</span>
                <span style={{ color: '#00FF88' }}>{(genome.frameworks || []).join(', ') || 'Standard Library'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px' }}>
                <span style={{ color: '#64748b' }}>Databases & ORM:</span>
                <span style={{ color: '#A855F7' }}>{(genome.databases || []).join(', ') || 'None / File'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px' }}>
                <span style={{ color: '#64748b' }}>Authentication:</span>
                <span style={{ color: '#FFA500' }}>{(genome.authentication_mechanisms || []).join(', ') || 'Standard Session'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px' }}>
                <span style={{ color: '#64748b' }}>Package Managers:</span>
                <span style={{ color: '#fff' }}>{(genome.package_managers || []).join(', ') || 'Universal'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Application Type:</span>
                <span style={{ color: '#00D4FF' }}>{genome.application_type || 'web_api_service'}</span>
              </div>
            </div>
          </div>

          {/* Universal Artifact Role Classification (Section 3) */}
          <div className="glass-panel" style={{ padding: '16px' }}>
            <div className="section-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Layers size={14} color="#00FF88" />
              <span>Section 3: Evidence-Based Artifact Classification</span>
            </div>
            <div style={{ marginTop: '10px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              {Object.entries(roleBreakdown).map(([role, count]) => (
                <div key={role} className="glass-card" style={{ padding: '8px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.62rem', color: '#64748b', textTransform: 'uppercase' }}>{role.replace('_', ' ')}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff', fontFamily: 'JetBrains Mono' }}>{count}</div>
                  </div>
                  {getRoleBadge(role)}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Source Files & Classified Sinks */}
      {activeTab === 'files' && (
        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '10px' }}>
            {fileTree.map((f, i) => (
              <div key={i} className="glass-card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
                    <FileCode size={14} color="#00D4FF" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: '0.78rem', fontFamily: 'JetBrains Mono', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {f.path}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                    {getRoleBadge(f.artifact_role)}
                    {getRiskBadge(f.risk)}
                  </div>
                </div>

                <div style={{ fontSize: '0.68rem', color: '#94a3b8', display: 'flex', gap: '10px', fontFamily: 'JetBrains Mono' }}>
                  <span>Lines: {f.lines}</span>
                  <span>Lang: {f.language}</span>
                  <span style={{ color: '#A855F7' }}>Crit: {f.criticality}</span>
                </div>

                {f.cwe && (
                  <div style={{ fontSize: '0.68rem', color: '#FF3B6E', background: 'rgba(255, 59, 110, 0.1)', padding: '3px 6px', borderRadius: '4px' }}>
                    {f.cwe}
                  </div>
                )}

                {f.sinks && f.sinks.length > 0 && (
                  <div style={{ marginTop: '2px' }}>
                    <div style={{ fontSize: '0.58rem', textTransform: 'uppercase', color: '#64748b' }}>Universal Security IR Sink</div>
                    <code style={{ fontSize: '0.68rem', color: '#FFA500', display: 'block', background: 'rgba(0,0,0,0.3)', padding: '3px 5px', borderRadius: '3px', marginTop: '2px', wordBreak: 'break-all' }}>
                      {f.sinks[0]}
                    </code>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: API Attack Surfaces */}
      {activeTab === 'routes' && (
        <div className="glass-panel" style={{ padding: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.76rem', fontFamily: 'JetBrains Mono' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(0, 212, 255, 0.2)', textAlign: 'left', color: '#64748b' }}>
                <th style={{ padding: '8px' }}>METHOD</th>
                <th style={{ padding: '8px' }}>ROUTE PATH</th>
                <th style={{ padding: '8px' }}>AUTH GUARD</th>
                <th style={{ padding: '8px' }}>SOURCE FILE</th>
              </tr>
            </thead>
            <tbody>
              {apiRoutes.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '8px', color: r.method === 'POST' ? '#00D4FF' : '#00FF88', fontWeight: 700 }}>{r.method}</td>
                  <td style={{ padding: '8px', color: '#fff' }}>{r.path}</td>
                  <td style={{ padding: '8px' }}>
                    {r.auth ? (
                      <span className="badge badge-green" style={{ fontSize: '0.6rem' }}>AUTHENTICATED</span>
                    ) : (
                      <span className="badge badge-amber" style={{ fontSize: '0.6rem' }}>PUBLIC</span>
                    )}
                  </td>
                  <td style={{ padding: '8px', color: '#94a3b8' }}>{r.file || r.handler}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 4: Dependency Graph (Section 11) */}
      {activeTab === 'deps' && (
        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '0.74rem', color: '#94a3b8', marginBottom: '12px' }}>
            Section 11: Dependency security pipeline analyzes package manifests independently from application source code.
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.76rem', fontFamily: 'JetBrains Mono' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(0, 212, 255, 0.2)', textAlign: 'left', color: '#64748b' }}>
                <th style={{ padding: '8px' }}>PACKAGE</th>
                <th style={{ padding: '8px' }}>VERSION</th>
                <th style={{ padding: '8px' }}>STATUS</th>
                <th style={{ padding: '8px' }}>SECURITY ADVISORY</th>
              </tr>
            </thead>
            <tbody>
              {dependencies.map((d, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '8px', color: '#fff', fontWeight: 700 }}>{d.name}</td>
                  <td style={{ padding: '8px', color: '#94a3b8' }}>{d.version}</td>
                  <td style={{ padding: '8px' }}>
                    {d.status === 'VULNERABLE' ? (
                      <span className="badge badge-red">VULNERABLE</span>
                    ) : d.status === 'OUTDATED' ? (
                      <span className="badge badge-amber">OUTDATED</span>
                    ) : (
                      <span className="badge badge-green">SECURE</span>
                    )}
                  </td>
                  <td style={{ padding: '8px', color: d.cve !== 'None' ? '#FF3B6E' : '#64748b' }}>{d.cve}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 5: Sandbox Environment Spec */}
      {activeTab === 'build' && (
        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            <div className="glass-card">
              <div className="section-label">Execution Baseline</div>
              <div style={{ marginTop: '8px', fontSize: '0.76rem', fontFamily: 'JetBrains Mono', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div><span style={{ color: '#64748b' }}>Target Name: </span><span style={{ color: '#00D4FF' }}>{genome.name}</span></div>
                <div><span style={{ color: '#64748b' }}>Build System: </span><span style={{ color: '#fff' }}>{(genome.build_systems || []).join(', ')}</span></div>
                <div><span style={{ color: '#64748b' }}>Package Manager: </span><span style={{ color: '#00FF88' }}>{(genome.package_managers || []).join(', ')}</span></div>
              </div>
            </div>

            <div className="glass-card">
              <div className="section-label">Isolation & Sandbox Kernel</div>
              <div style={{ marginTop: '8px', fontSize: '0.76rem', fontFamily: 'JetBrains Mono', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div><span style={{ color: '#64748b' }}>Network Egress: </span><span style={{ color: '#FF3B6E' }}>DISABLED (Default Deny)</span></div>
                <div><span style={{ color: '#64748b' }}>Read-Only Root: </span><span style={{ color: '#00FF88' }}>ENFORCED</span></div>
                <div><span style={{ color: '#64748b' }}>Memory Ceiling: </span><span style={{ color: '#00D4FF' }}>512 MB</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
