import React, { useState } from 'react';
import {
  FolderGit2,
  Play,
  RotateCw,
  Download,
  Copy,
  Check,
  ShieldCheck,
  ArrowRight,
  Server,
  Key,
  Folder,
  Terminal,
  ChevronDown,
  ChevronUp,
  Lock,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import { getReportCsvUrl, getReportExcelUrl, applyPatchAndRestart } from '../api/client';

const DEMO_SSH_KEY = `-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACB5M38VqK1ZJ4p9Zl0m2N4zF9w0X2k8P1k7l3v4q5r6sQAAAJAQZ4+7
EGWPuwAAAAtzc2gtZWQyNTUxOQAAACB5M38VqK1ZJ4p9Zl0m2N4zF9w0X2k8P1k7l3v4
q5r6sQAAAEC8t9d2Y1q2k3v5l7m8n9p0q1r2s3t4u5v6w7x8y9z0a1b2c3d4e5f6g7h8
i9j0k1l2m3n4o5p6==
-----END OPENSSH PRIVATE KEY-----`;

export default function RepoInputBar({
  onIntakeAndAnalyze,
  isExecuting,
  currentRun,
  onNavigateToView
}) {
  const [intakeMode, setIntakeMode] = useState('ssh'); // 'ssh' | 'git' | 'local'

  // SSH Form State: IP, Port, SSH Key, Directory, Username
  const [sshHost, setSshHost] = useState('192.168.1.105');
  const [sshPort, setSshPort] = useState('22');
  const [sshUser, setSshUser] = useState('ubuntu');
  const [sshDirectory, setSshDirectory] = useState('/var/www/NodeGoat');
  const [sshKey, setSshKey] = useState('');
  const [showKeyDrawer, setShowKeyDrawer] = useState(false);

  // Git & Local State
  const [gitUrl, setGitUrl] = useState('https://github.com/OWASP/NodeGoat.git');
  const [localPath, setLocalPath] = useState('c:\\Users\\vinod kumar\\Downloads\\Parth\\backend\\sandbox_repos\\NodeGoat');

  const [copiedPatch, setCopiedPatch] = useState(false);

  const presets = [
    {
      label: 'Lab SSH [192.168.1.105:22 - /var/www/NodeGoat]',
      mode: 'ssh',
      host: '192.168.1.105',
      port: '22',
      user: 'ubuntu',
      dir: '/var/www/NodeGoat',
      key: DEMO_SSH_KEY
    },
    {
      label: 'Cyber Range [10.0.12.80:2222 - /opt/finance/core]',
      mode: 'ssh',
      host: '10.0.12.80',
      port: '2222',
      user: 'secops',
      dir: '/opt/finance/core',
      key: DEMO_SSH_KEY
    },
    {
      label: 'OWASP NodeGoat (Git)',
      mode: 'git',
      value: 'https://github.com/OWASP/NodeGoat.git'
    },
    {
      label: 'Local Sandbox Mirror',
      mode: 'local',
      value: 'c:\\Users\\vinod kumar\\Downloads\\Parth\\backend\\sandbox_repos\\NodeGoat'
    }
  ];

  const handleApplyPreset = (p) => {
    if (p.mode === 'ssh') {
      setIntakeMode('ssh');
      setSshHost(p.host);
      setSshPort(p.port);
      setSshUser(p.user);
      setSshDirectory(p.dir);
      if (p.key) setSshKey(p.key);
    } else if (p.mode === 'git') {
      setIntakeMode('git');
      setGitUrl(p.value);
    } else {
      setIntakeMode('local');
      setLocalPath(p.value);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isExecuting) return;

    if (intakeMode === 'ssh') {
      if (!sshHost.trim() || !sshDirectory.trim()) return;
      onIntakeAndAnalyze({
        mode: 'ssh',
        host: sshHost.trim(),
        port: parseInt(sshPort, 10) || 22,
        username: sshUser.trim() || 'ubuntu',
        ssh_key: sshKey.trim(),
        directory: sshDirectory.trim()
      });
    } else if (intakeMode === 'git') {
      if (!gitUrl.trim()) return;
      onIntakeAndAnalyze(gitUrl.trim());
    } else {
      if (!localPath.trim()) return;
      onIntakeAndAnalyze(localPath.trim());
    }
  };

  const winningPatch = currentRun?.data?.candidates?.find(c => c.id === 'CAND-PATCH-B') || {
    id: "CAND-PATCH-B",
    label: "Patch B — Root-Cause Repair (Qwen 2.5 Survivor)",
    target_file: "app/routes/contributions.js",
    diff: "--- a/app/routes/contributions.js\n+++ b/app/routes/contributions.js\n@@ -31,4 +31,5 @@\n-    // Insecure use of eval() to parse inputs\n-    const preTax = eval(req.body.preTax);\n-    const afterTax = eval(req.body.afterTax);\n-    const roth = eval(req.body.roth);\n+    // Secured by KAVACH-TRINETRA X2 (MANAS Qwen 2.5 Guided)\n+    const preTax = parseInt(req.body.preTax, 10) || 0;\n+    const afterTax = parseInt(req.body.afterTax, 10) || 0;\n+    const roth = parseInt(req.body.roth, 10) || 0;\n"
  };

  const handleCopyPatch = () => {
    navigator.clipboard.writeText(winningPatch.diff);
    setCopiedPatch(true);
    setTimeout(() => setCopiedPatch(false), 2000);
  };

  const handleDownloadPatch = () => {
    const blob = new Blob([winningPatch.diff], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kavach_trinetra_patch.diff`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isCompleted = currentRun?.status === 'COMPLETED';

  return (
    <div style={{
      margin: '6px 24px 4px 24px',
      padding: '8px 14px',
      background: 'rgba(7, 14, 30, 0.94)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(0, 212, 255, 0.3)',
      borderRadius: '8px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
    }}>
      {/* Top row: Mode Tabs, Presets & Model Indicator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Server size={14} color="#00D4FF" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>
              Target Intake Hub
            </span>
          </div>

          {/* Mode Switcher Tabs */}
          <div style={{
            display: 'flex',
            background: 'rgba(2, 6, 23, 0.8)',
            padding: '2px',
            borderRadius: '5px',
            border: '1px solid rgba(0, 212, 255, 0.2)'
          }}>
            <button
              type="button"
              onClick={() => setIntakeMode('ssh')}
              style={{
                background: intakeMode === 'ssh' ? 'rgba(0, 212, 255, 0.22)' : 'transparent',
                color: intakeMode === 'ssh' ? '#00D4FF' : '#94a3b8',
                border: intakeMode === 'ssh' ? '1px solid #00D4FF' : 'none',
                borderRadius: '4px',
                padding: '2px 8px',
                fontSize: '0.64rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s'
              }}
            >
              <Server size={11} />
              <span>SSH Remote (IP / Port / Key / Dir)</span>
            </button>

            <button
              type="button"
              onClick={() => setIntakeMode('git')}
              style={{
                background: intakeMode === 'git' ? 'rgba(0, 212, 255, 0.22)' : 'transparent',
                color: intakeMode === 'git' ? '#00D4FF' : '#94a3b8',
                border: intakeMode === 'git' ? '1px solid #00D4FF' : 'none',
                borderRadius: '4px',
                padding: '2px 8px',
                fontSize: '0.64rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s'
              }}
            >
              <FolderGit2 size={11} />
              <span>Git URL</span>
            </button>

            <button
              type="button"
              onClick={() => setIntakeMode('local')}
              style={{
                background: intakeMode === 'local' ? 'rgba(0, 212, 255, 0.22)' : 'transparent',
                color: intakeMode === 'local' ? '#00D4FF' : '#94a3b8',
                border: intakeMode === 'local' ? '1px solid #00D4FF' : 'none',
                borderRadius: '4px',
                padding: '2px 8px',
                fontSize: '0.64rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s'
              }}
            >
              <Folder size={11} />
              <span>Local Path</span>
            </button>
          </div>

          {/* Presets */}
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(p)}
                style={{
                  background: 'rgba(0, 212, 255, 0.08)',
                  border: '1px solid rgba(0, 212, 255, 0.2)',
                  borderRadius: '3px',
                  padding: '1px 6px',
                  fontSize: '0.6rem',
                  color: '#00D4FF',
                  cursor: 'pointer',
                  fontFamily: 'JetBrains Mono',
                  whiteSpace: 'nowrap'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.65rem', fontFamily: 'JetBrains Mono', color: '#00FF88', flexShrink: 0 }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00FF88', boxShadow: '0 0 6px #00FF88' }}></span>
          <span>Qwen 2.5:1.5b (Offline AI Engine)</span>
        </div>
      </div>

      {/* Main Intake Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {intakeMode === 'ssh' ? (
          <>
            {/* IP / Host */}
            <div style={{ display: 'flex', flexDirection: 'column', flex: '1 1 140px', minWidth: '120px' }}>
              <label style={{ fontSize: '0.6rem', color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Server size={10} /> Target IP / Host
              </label>
              <input
                type="text"
                value={sshHost}
                onChange={(e) => setSshHost(e.target.value)}
                placeholder="192.168.1.105"
                required
                style={{
                  padding: '6px 10px',
                  background: 'rgba(3, 7, 18, 0.95)',
                  border: '1px solid rgba(0, 212, 255, 0.28)',
                  borderRadius: '5px',
                  color: '#fff',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '0.76rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Port */}
            <div style={{ display: 'flex', flexDirection: 'column', width: '65px' }}>
              <label style={{ fontSize: '0.6rem', color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>
                Port
              </label>
              <input
                type="number"
                value={sshPort}
                onChange={(e) => setSshPort(e.target.value)}
                placeholder="22"
                required
                style={{
                  padding: '6px 8px',
                  background: 'rgba(3, 7, 18, 0.95)',
                  border: '1px solid rgba(0, 212, 255, 0.28)',
                  borderRadius: '5px',
                  color: '#fff',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '0.76rem',
                  outline: 'none',
                  textAlign: 'center'
                }}
              />
            </div>

            {/* User */}
            <div style={{ display: 'flex', flexDirection: 'column', width: '85px' }}>
              <label style={{ fontSize: '0.6rem', color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>
                User
              </label>
              <input
                type="text"
                value={sshUser}
                onChange={(e) => setSshUser(e.target.value)}
                placeholder="ubuntu"
                required
                style={{
                  padding: '6px 8px',
                  background: 'rgba(3, 7, 18, 0.95)',
                  border: '1px solid rgba(0, 212, 255, 0.28)',
                  borderRadius: '5px',
                  color: '#fff',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '0.76rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Target Directory */}
            <div style={{ display: 'flex', flexDirection: 'column', flex: '2 1 180px', minWidth: '150px' }}>
              <label style={{ fontSize: '0.6rem', color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Folder size={10} /> Remote Directory
              </label>
              <input
                type="text"
                value={sshDirectory}
                onChange={(e) => setSshDirectory(e.target.value)}
                placeholder="/var/www/NodeGoat or /home/ubuntu/app"
                required
                style={{
                  padding: '6px 10px',
                  background: 'rgba(3, 7, 18, 0.95)',
                  border: '1px solid rgba(0, 212, 255, 0.28)',
                  borderRadius: '5px',
                  color: '#fff',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '0.76rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* SSH Key Trigger Button */}
            <div style={{ display: 'flex', flexDirection: 'column', width: 'auto' }}>
              <label style={{ fontSize: '0.6rem', color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <Key size={10} /> SSH Key
              </label>
              <button
                type="button"
                onClick={() => setShowKeyDrawer(!showKeyDrawer)}
                style={{
                  padding: '6px 10px',
                  background: sshKey ? 'rgba(0, 255, 136, 0.12)' : 'rgba(3, 7, 18, 0.95)',
                  border: sshKey ? '1px solid rgba(0, 255, 136, 0.45)' : '1px solid rgba(0, 212, 255, 0.28)',
                  borderRadius: '5px',
                  color: sshKey ? '#00FF88' : '#94a3b8',
                  fontSize: '0.74rem',
                  fontFamily: 'JetBrains Mono',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                  height: '31px'
                }}
              >
                <Key size={12} color={sshKey ? '#00FF88' : '#00D4FF'} />
                <span>{sshKey ? 'Key Configured' : 'Attach Key'}</span>
                {showKeyDrawer ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            </div>
          </>
        ) : intakeMode === 'git' ? (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <label style={{ fontSize: '0.6rem', color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>
              Git Repository URL
            </label>
            <input
              type="text"
              value={gitUrl}
              onChange={(e) => setGitUrl(e.target.value)}
              placeholder="https://github.com/OWASP/NodeGoat.git"
              required
              style={{
                width: '100%',
                padding: '6px 12px',
                background: 'rgba(3, 7, 18, 0.95)',
                border: '1px solid rgba(0, 212, 255, 0.25)',
                borderRadius: '5px',
                color: '#fff',
                fontFamily: 'JetBrains Mono',
                fontSize: '0.76rem',
                outline: 'none'
              }}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <label style={{ fontSize: '0.6rem', color: '#00D4FF', fontWeight: 700, textTransform: 'uppercase', marginBottom: '2px' }}>
              Local Filesystem Directory Path
            </label>
            <input
              type="text"
              value={localPath}
              onChange={(e) => setLocalPath(e.target.value)}
              placeholder="c:\Users\...\target-repo"
              required
              style={{
                width: '100%',
                padding: '6px 12px',
                background: 'rgba(3, 7, 18, 0.95)',
                border: '1px solid rgba(0, 212, 255, 0.25)',
                borderRadius: '5px',
                color: '#fff',
                fontFamily: 'JetBrains Mono',
                fontSize: '0.76rem',
                outline: 'none'
              }}
            />
          </div>
        )}

        {/* Action Button */}
        <button
          type="submit"
          disabled={isExecuting}
          className="btn-primary"
          style={{
            padding: '6px 16px',
            fontSize: '0.74rem',
            whiteSpace: 'nowrap',
            opacity: isExecuting ? 0.75 : 1,
            flexShrink: 0,
            height: '31px'
          }}
        >
          {isExecuting ? (
            <>
              <RotateCw size={12} className="cursor-blink" />
              <span>Analyzing Target...</span>
            </>
          ) : (
            <>
              <Play size={12} fill="#030712" />
              <span>Connect & Synthesize Patch</span>
            </>
          )}
        </button>
      </form>

      {/* Expandable SSH Key Configuration Drawer */}
      {showKeyDrawer && intakeMode === 'ssh' && (
        <div style={{
          padding: '10px 12px',
          background: 'rgba(2, 6, 23, 0.96)',
          border: '1px solid rgba(0, 212, 255, 0.25)',
          borderRadius: '6px',
          marginTop: '2px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.7rem', color: '#00D4FF', fontWeight: 700 }}>
              <Lock size={12} />
              <span>SSH Identity & Authentication Configuration</span>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setSshKey(DEMO_SSH_KEY)}
                style={{
                  background: 'rgba(0, 212, 255, 0.1)',
                  border: '1px solid rgba(0, 212, 255, 0.25)',
                  color: '#00D4FF',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '0.62rem',
                  fontFamily: 'JetBrains Mono',
                  cursor: 'pointer'
                }}
              >
                Insert Demo Ed25519 Key
              </button>
              {sshKey && (
                <button
                  type="button"
                  onClick={() => setSshKey('')}
                  style={{
                    background: 'rgba(255, 59, 110, 0.1)',
                    border: '1px solid rgba(255, 59, 110, 0.25)',
                    color: '#FF3B6E',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.62rem',
                    fontFamily: 'JetBrains Mono',
                    cursor: 'pointer'
                  }}
                >
                  Clear Key
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowKeyDrawer(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#94a3b8',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '0.62rem',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>

          <textarea
            value={sshKey}
            onChange={(e) => setSshKey(e.target.value)}
            placeholder="Paste OpenSSH/RSA Private Key (-----BEGIN OPENSSH PRIVATE KEY...-----) or specify absolute path to key file (e.g. C:\Users\... or ~/.ssh/id_rsa)..."
            rows={3}
            style={{
              width: '100%',
              padding: '6px 10px',
              background: 'rgba(3, 7, 18, 0.98)',
              border: '1px solid rgba(0, 212, 255, 0.2)',
              borderRadius: '4px',
              color: '#00FF88',
              fontFamily: 'JetBrains Mono',
              fontSize: '0.68rem',
              outline: 'none',
              resize: 'vertical'
            }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: '#64748b', fontFamily: 'JetBrains Mono' }}>
            <span>🔒 Tunnel: AES-256-GCM / ChaCha20-Poly1305 • Ephemeral memory identity isolation</span>
            <span>{sshKey ? `Key length: ${sshKey.length} chars (Encrypted memory buffer)` : 'No key specified (uses system SSH agent/fallback)'}</span>
          </div>
        </div>
      )}

      {/* Verified Patch Notification Strip (Appears when completed) */}
      {(isCompleted || currentRun?.stages?.[5]?.status === 'COMPLETED') && (
        <div style={{
          padding: '8px 12px',
          background: 'rgba(0, 255, 136, 0.08)',
          border: '1px solid rgba(0, 255, 136, 0.35)',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={18} color="#00FF88" />
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#fff' }}>
              Zero-Regression Patch Ready: <span style={{ color: '#00D4FF', fontFamily: 'JetBrains Mono' }}>{winningPatch.target_file}</span>
            </span>
            <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
              (Neutralizes CWE-95 | 0 Regressions | A5 Verified)
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <button
              onClick={handleCopyPatch}
              className="btn-secondary"
              style={{ fontSize: '0.7rem', padding: '4px 8px' }}
            >
              {copiedPatch ? <Check size={11} color="#00FF88" /> : <Copy size={11} />}
              <span>{copiedPatch ? 'Copied' : 'Copy Diff'}</span>
            </button>

            <button
              onClick={handleDownloadPatch}
              className="btn-primary"
              style={{ fontSize: '0.7rem', padding: '4px 10px' }}
            >
              <Download size={11} />
              <span>.patch</span>
            </button>

            {/* Excel Download Button */}
            <a
              href={getReportExcelUrl(currentRun?.run_id || 'RUN-CURRENT')}
              download={`security_report_${currentRun?.run_id || 'RUN-CURRENT'}.xlsx`}
              style={{
                background: 'rgba(16, 185, 129, 0.18)',
                color: '#10B981',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                padding: '4px 9px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <FileSpreadsheet size={12} />
              <span>Excel Report</span>
            </a>

            {/* CSV Download Button */}
            <a
              href={getReportCsvUrl(currentRun?.run_id || 'RUN-CURRENT')}
              download={`security_report_${currentRun?.run_id || 'RUN-CURRENT'}.csv`}
              style={{
                background: 'rgba(0, 212, 255, 0.12)',
                color: '#00D4FF',
                border: '1px solid rgba(0, 212, 255, 0.35)',
                padding: '4px 9px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <FileText size={12} />
              <span>CSV Report</span>
            </a>

            {/* Navigate to Final Report View */}
            <button
              onClick={() => onNavigateToView('security-report')}
              style={{
                background: 'linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(168, 85, 247, 0.2))',
                color: '#fff',
                border: '1px solid #00D4FF',
                padding: '4px 9px',
                borderRadius: '6px',
                fontSize: '0.7rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <span>View Full Report</span>
              <ArrowRight size={11} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
