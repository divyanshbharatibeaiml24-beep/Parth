const API_BASE = 'http://127.0.0.1:8000';

export async function fetchSystemStatus() {
  const res = await fetch(`${API_BASE}/api/v1/system/status`);
  return res.json();
}

export async function fetchTargets() {
  const res = await fetch(`${API_BASE}/api/v1/targets`);
  return res.json();
}

export async function fetchTargetDetails(targetId) {
  const res = await fetch(`${API_BASE}/api/v1/targets/${targetId}`);
  return res.json();
}

export async function intakeGitRepo(gitUrl, branch = 'master') {
  const res = await fetch(`${API_BASE}/api/v1/targets/intake/git`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ git_url: gitUrl, branch })
  });
  return res.json();
}

export async function intakeLocalDir(localPath) {
  const res = await fetch(`${API_BASE}/api/v1/targets/intake/local`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ local_path: localPath })
  });
  return res.json();
}

export async function intakeSshRepo({ host, port = 22, username = 'root', ssh_key = '', password = '', directory = '/var/www/app' }) {
  const res = await fetch(`${API_BASE}/api/v1/targets/intake/ssh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      host,
      port: Number(port) || 22,
      username: username || 'root',
      ssh_key: ssh_key || null,
      password: password || null,
      directory: directory || '/var/www/app'
    })
  });
  return res.json();
}

export async function createPipelineRun(targetId, autonomyMode = 'SANDBOX_APPROVE') {
  const res = await fetch(`${API_BASE}/api/v1/runs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ target_id: targetId, autonomy_mode: autonomyMode })
  });
  return res.json();
}

export async function executePipelineRun(runId) {
  const res = await fetch(`${API_BASE}/api/v1/runs/${runId}/execute`, { method: 'POST' });
  return res.json();
}

export async function fetchRunState(runId) {
  const res = await fetch(`${API_BASE}/api/v1/runs/${runId}`);
  return res.json();
}

export async function fetchRunEvents(runId, afterSeq = 0) {
  const res = await fetch(`${API_BASE}/api/v1/runs/${runId}/events?after_seq=${afterSeq}`);
  return res.json();
}

export async function fetchThreeEyeDiscovery(targetId) {
  const res = await fetch(`${API_BASE}/api/v1/three-eye/${targetId}`);
  return res.json();
}

export async function fetchPrahaarRepro(findingId) {
  const res = await fetch(`${API_BASE}/api/v1/prahaar/reproduce/${findingId}`);
  return res.json();
}

export async function triggerManasReasoning(findingId, findingDossier = null) {
  const res = await fetch(`${API_BASE}/api/v1/manas/reason`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ finding_id: findingId, finding_dossier: findingDossier })
  });
  return res.json();
}

export async function fetchPatchForgeCandidates(findingId) {
  const res = await fetch(`${API_BASE}/api/v1/patch-forge/candidates/${findingId}`);
  return res.json();
}

export async function fetchEvidenceGraph(runId) {
  const res = await fetch(`${API_BASE}/api/v1/evidence/graph/${runId}`);
  return res.json();
}

export async function fetchPramaanCapsule(runId) {
  const res = await fetch(`${API_BASE}/api/v1/evidence/pramaan/${runId}`);
  return res.json();
}

export async function fetchBlockchainBlocks() {
  const res = await fetch(`${API_BASE}/api/v1/blockchain/blocks`);
  return res.json();
}

export async function auditBlockchainLedger() {
  const res = await fetch(`${API_BASE}/api/v1/blockchain/audit`, { method: 'POST' });
  return res.json();
}

export async function fetchQuantumHadamard() {
  const res = await fetch(`${API_BASE}/api/v1/quantum/hadamard`);
  return res.json();
}

export async function fetchPqcAudit(targetId) {
  const res = await fetch(`${API_BASE}/api/v1/quantum/pqc-audit/${targetId}`);
  return res.json();
}

export async function fetchShorGrover() {
  const res = await fetch(`${API_BASE}/api/v1/quantum/shor-grover`);
  return res.json();
}

export async function fetchImmuneMemories() {
  const res = await fetch(`${API_BASE}/api/v1/immune/memories`);
  return res.json();
}

export async function fetchNegativeMemories() {
  const res = await fetch(`${API_BASE}/api/v1/immune/counterexamples`);
  return res.json();
}

export async function queryImmuneMemory(fingerprint, cwe) {
  const params = new URLSearchParams();
  if (fingerprint) params.append('fingerprint', fingerprint);
  if (cwe) params.append('cwe', cwe);
  const res = await fetch(`${API_BASE}/api/v1/immune/query?${params.toString()}`);
  return res.json();
}

// X3.1 New Endpoints
export async function fetchShadowVerification(runId) {
  const res = await fetch(`${API_BASE}/api/v1/shadow-verify/${runId}`);
  return res.json();
}

export async function fetchCegarResult(runId) {
  const res = await fetch(`${API_BASE}/api/v1/cegar/${runId}`);
  return res.json();
}

export async function fetchRoleStats() {
  const res = await fetch(`${API_BASE}/api/v1/roles/stats`);
  return res.json();
}

export async function fetchLifecycleState(runId) {
  const res = await fetch(`${API_BASE}/api/v1/lifecycle/${runId}`);
  return res.json();
}

export async function applyPatchAndRestart(runId) {
  const res = await fetch(`${API_BASE}/api/v1/runs/${runId}/apply-and-restart`, { method: 'POST' });
  return res.json();
}

export async function fetchReportData(runId) {
  const res = await fetch(`${API_BASE}/api/v1/runs/${runId}/report/data`);
  return res.json();
}

export function getReportCsvUrl(runId) {
  return `${API_BASE}/api/v1/runs/${runId}/report/csv`;
}

export function getReportExcelUrl(runId) {
  return `${API_BASE}/api/v1/runs/${runId}/report/excel`;
}

export function connectWebSocket(runId, onMessage, onError) {
  const ws = new WebSocket(`ws://127.0.0.1:8000/ws/runs/${runId || 'all'}/events`);
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (e) {
      console.error('WS parse error:', e);
    }
  };
  ws.onerror = (e) => {
    if (onError) onError(e);
  };
  return ws;
}
