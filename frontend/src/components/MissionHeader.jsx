import React, { useState } from 'react';
import { Play, RotateCw, PlusCircle, ShieldCheck, X } from 'lucide-react';

export default function MissionHeader({
  onExecutePipeline,
  isExecuting,
  onRefresh,
  onIntakeGit,
  onIntakeLocal,
  onIntakeSsh
}) {
  const [showIntakeModal, setShowIntakeModal] = useState(false);
  const [intakeType, setIntakeType] = useState('ssh');
  const [sshHost, setSshHost] = useState('192.168.1.105');
  const [sshPort, setSshPort] = useState('22');
  const [sshUser, setSshUser] = useState('ubuntu');
  const [sshDirectory, setSshDirectory] = useState('/var/www/NodeGoat');
  const [sshKey, setSshKey] = useState('');
  const [gitUrl, setGitUrl] = useState('https://github.com/OWASP/NodeGoat.git');
  const [localPath, setLocalPath] = useState('c:\\Users\\vinod kumar\\Downloads\\Parth\\sandbox_repos\\NodeGoat');

  const handleIntakeSubmit = (e) => {
    e.preventDefault();
    if (intakeType === 'ssh') {
      if (onIntakeSsh) {
        onIntakeSsh({
          host: sshHost.trim(),
          port: parseInt(sshPort, 10) || 22,
          username: sshUser.trim() || 'ubuntu',
          ssh_key: sshKey.trim(),
          directory: sshDirectory.trim() || '/var/www/app'
        });
      }
    } else if (intakeType === 'git') {
      onIntakeGit(gitUrl);
    } else {
      onIntakeLocal(localPath);
    }
    setShowIntakeModal(false);
  };

  return (
    <header style={{
      padding: '8px 24px',
      background: 'linear-gradient(180deg, rgba(8, 15, 32, 0.98) 0%, rgba(5, 10, 22, 0.9) 100%)',
      borderBottom: '1px solid rgba(0, 212, 255, 0.16)',
      position: 'relative',
      zIndex: 40,
      minHeight: '48px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      flexWrap: 'nowrap'
    }}>
      {/* Left: Branding & Core Mission Principle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <div style={{
            width: '26px',
            height: '26px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(168,85,247,0.2))',
            border: '1px solid #00D4FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <ShieldCheck size={15} color="#00D4FF" />
          </div>
          <span style={{
            fontSize: '1.05rem',
            fontWeight: 900,
            letterSpacing: '-0.02em',
            color: '#fff',
            textShadow: '0 0 16px rgba(0, 212, 255, 0.4)',
            whiteSpace: 'nowrap'
          }}>
            KAVACH-TRINETRA <span style={{ color: '#00D4FF' }}>X2</span>
          </span>
        </div>

        <div style={{
          fontSize: '0.62rem',
          fontFamily: 'JetBrains Mono',
          color: '#94a3b8',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '2px 8px',
          borderRadius: '4px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          Autonomous Mission-Resilient Cyber Assurance Fabric
        </div>

        <div style={{
          fontSize: '0.64rem',
          fontFamily: 'JetBrains Mono',
          fontWeight: 700,
          color: '#00FF88',
          background: 'rgba(0, 255, 136, 0.08)',
          border: '1px solid rgba(0, 255, 136, 0.25)',
          padding: '2px 8px',
          borderRadius: '4px',
          whiteSpace: 'nowrap'
        }}>
          AI proposes · Evidence challenges · NETRA decides
        </div>
      </div>

      {/* Right: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          onClick={() => setShowIntakeModal(true)}
          className="btn-secondary"
          style={{ padding: '5px 10px', fontSize: '0.72rem' }}
          title="Intake new target repository"
        >
          <PlusCircle size={12} />
          <span>Intake</span>
        </button>

        <button
          onClick={onRefresh}
          className="btn-secondary"
          style={{ padding: '5px 10px', fontSize: '0.72rem' }}
          title="Sync Telemetry"
        >
          <RotateCw size={12} />
          <span>Sync</span>
        </button>

        <button
          onClick={onExecutePipeline}
          disabled={isExecuting}
          className="btn-primary"
          style={{ padding: '5px 14px', fontSize: '0.76rem', fontWeight: 700 }}
        >
          {isExecuting ? <RotateCw size={13} className="cursor-blink" /> : <Play size={13} fill="#030712" />}
          <span>{isExecuting ? 'Running Loop...' : 'Run Assurance Loop'}</span>
        </button>
      </div>

      {/* Target Intake Modal */}
      {showIntakeModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(2, 6, 23, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999
        }}>
          <div className="glass-panel-elevated" style={{ width: '520px', padding: '22px', position: 'relative' }}>
            <button
              onClick={() => setShowIntakeModal(false)}
              style={{ position: 'absolute', top: '14px', right: '14px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <ShieldCheck size={20} color="#00D4FF" />
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fff' }}>Target Software Ingestion Hub</h2>
            </div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <button
                type="button"
                onClick={() => setIntakeType('ssh')}
                className={`btn-pill ${intakeType === 'ssh' ? 'active' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                SSH Remote Host
              </button>
              <button
                type="button"
                onClick={() => setIntakeType('git')}
                className={`btn-pill ${intakeType === 'git' ? 'active' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Git Repository
              </button>
              <button
                type="button"
                onClick={() => setIntakeType('local')}
                className={`btn-pill ${intakeType === 'local' ? 'active' : ''}`}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Local Directory
              </button>
            </div>

            <form onSubmit={handleIntakeSubmit}>
              {intakeType === 'ssh' ? (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#00D4FF', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>
                        IP Address / Host
                      </label>
                      <input
                        type="text"
                        value={sshHost}
                        onChange={(e) => setSshHost(e.target.value)}
                        placeholder="192.168.1.105 or host.internal"
                        required
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          background: 'rgba(8, 14, 28, 0.9)',
                          border: '1px solid rgba(0, 212, 255, 0.3)',
                          borderRadius: '6px',
                          color: '#fff',
                          fontFamily: 'JetBrains Mono',
                          fontSize: '0.78rem',
                          outline: 'none'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#00D4FF', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>
                        Port
                      </label>
                      <input
                        type="number"
                        value={sshPort}
                        onChange={(e) => setSshPort(e.target.value)}
                        placeholder="22"
                        required
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          background: 'rgba(8, 14, 28, 0.9)',
                          border: '1px solid rgba(0, 212, 255, 0.3)',
                          borderRadius: '6px',
                          color: '#fff',
                          fontFamily: 'JetBrains Mono',
                          fontSize: '0.78rem',
                          outline: 'none'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#00D4FF', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>
                        User
                      </label>
                      <input
                        type="text"
                        value={sshUser}
                        onChange={(e) => setSshUser(e.target.value)}
                        placeholder="ubuntu"
                        required
                        style={{
                          width: '100%',
                          padding: '8px 10px',
                          background: 'rgba(8, 14, 28, 0.9)',
                          border: '1px solid rgba(0, 212, 255, 0.3)',
                          borderRadius: '6px',
                          color: '#fff',
                          fontFamily: 'JetBrains Mono',
                          fontSize: '0.78rem',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ marginBottom: '10px' }}>
                    <label style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#00D4FF', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>
                      Remote Target Directory
                    </label>
                    <input
                      type="text"
                      value={sshDirectory}
                      onChange={(e) => setSshDirectory(e.target.value)}
                      placeholder="/var/www/NodeGoat or /home/ubuntu/app"
                      required
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        background: 'rgba(8, 14, 28, 0.9)',
                        border: '1px solid rgba(0, 212, 255, 0.3)',
                        borderRadius: '6px',
                        color: '#fff',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '0.78rem',
                        outline: 'none'
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <label style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#00D4FF', letterSpacing: '0.08em' }}>
                        SSH Private Key / Key Path
                      </label>
                      <button
                        type="button"
                        onClick={() => setSshKey('-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW\nQyNTUxOQAAACB5M38VqK1ZJ4p9Zl0m2N4zF9w0X2k8P1k7l3v4q5r6sQAAAJAQZ4+7\nEGWPuwAAAAtzc2gtZWQyNTUxOQAAACB5M38VqK1ZJ4p9Zl0m2N4zF9w0X2k8P1k7l3v4\nq5r6sQAAAEC8t9d2Y1q2k3v5l7m8n9p0q1r2s3t4u5v6w7x8y9z0a1b2c3d4e5f6g7h8\ni9j0k1l2m3n4o5p6==\n-----END OPENSSH PRIVATE KEY-----')}
                        style={{
                          background: 'rgba(0, 212, 255, 0.1)',
                          border: 'none',
                          color: '#00D4FF',
                          fontSize: '0.62rem',
                          cursor: 'pointer',
                          padding: '1px 6px',
                          borderRadius: '3px'
                        }}
                      >
                        Insert Demo Key
                      </button>
                    </div>
                    <textarea
                      value={sshKey}
                      onChange={(e) => setSshKey(e.target.value)}
                      placeholder="Paste OpenSSH/RSA Private Key (-----BEGIN...) or path to key..."
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        background: 'rgba(8, 14, 28, 0.9)',
                        border: '1px solid rgba(0, 212, 255, 0.3)',
                        borderRadius: '6px',
                        color: '#fff',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '0.72rem',
                        outline: 'none',
                        resize: 'vertical'
                      }}
                    />
                    <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '4px' }}>
                      Secured via ephemeral memory session. Pulls remote codebase over SSH/SCP and maps software genome.
                    </div>
                  </div>
                </div>
              ) : intakeType === 'git' ? (
                <div>
                  <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#00D4FF', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>
                    Git Repository URL
                  </label>
                  <input
                    type="text"
                    value={gitUrl}
                    onChange={(e) => setGitUrl(e.target.value)}
                    placeholder="https://github.com/OWASP/NodeGoat.git"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      background: 'rgba(8, 14, 28, 0.9)',
                      border: '1px solid rgba(0, 212, 255, 0.3)',
                      borderRadius: '6px',
                      color: '#fff',
                      fontFamily: 'JetBrains Mono',
                      fontSize: '0.8rem',
                      outline: 'none',
                      marginBottom: '10px'
                    }}
                  />
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginBottom: '16px' }}>
                    Clones repository, computes SHA-256 tree hash, extracts AST genome, and scans for vulnerabilities.
                  </div>
                </div>
              ) : (
                <div>
                  <label style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: '#00D4FF', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>
                    Local Workspace Path
                  </label>
                  <input
                    type="text"
                    value={localPath}
                    onChange={(e) => setLocalPath(e.target.value)}
                    placeholder="c:\path\to\target-repo"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      background: 'rgba(8, 14, 28, 0.9)',
                      border: '1px solid rgba(0, 212, 255, 0.3)',
                      borderRadius: '6px',
                      color: '#fff',
                      fontFamily: 'JetBrains Mono',
                      fontSize: '0.8rem',
                      outline: 'none',
                      marginBottom: '10px'
                    }}
                  />
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginBottom: '16px' }}>
                    Scans local codebase, maps dependencies, and checks for dangerous AST sinks.
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setShowIntakeModal(false)} className="btn-secondary" style={{ padding: '6px 14px' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '6px 16px' }}>
                  Ingest Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
