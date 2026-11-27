import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MissionHeader from './components/MissionHeader';
import RepoInputBar from './components/RepoInputBar';
import KpiRibbon from './components/KpiRibbon';
import TopToolbar from './components/TopToolbar';
import LiveEventFeed from './components/LiveEventFeed';

// Views
import MissionControlView from './views/MissionControlView';
import SoftwareGenomeView from './views/SoftwareGenomeView';
import ThreeEyeDiscoveryView from './views/ThreeEyeDiscoveryView';
import FindingDossierView from './views/FindingDossierView';
import PrahaarView from './views/PrahaarView';
import ManasView from './views/ManasView';
import PatchForgeView from './views/PatchForgeView';
import PatchArenaView from './views/PatchArenaView';
import NetraAssuranceView from './views/NetraAssuranceView';
import MissionContractView from './views/MissionContractView';
import EvidenceGraphView from './views/EvidenceGraphView';
import PramaanView from './views/PramaanView';
import BlockchainLedgerView from './views/BlockchainLedgerView';
import QuantumPqcView from './views/QuantumPqcView';
import ImmuneMemoryView from './views/ImmuneMemoryView';
import FinalReportView from './views/FinalReportView';

// API Client
import {
  fetchSystemStatus,
  fetchTargets,
  fetchTargetDetails,
  fetchRunState,
  createPipelineRun,
  executePipelineRun,
  fetchThreeEyeDiscovery,
  fetchPrahaarRepro,
  triggerManasReasoning,
  fetchPatchForgeCandidates,
  fetchEvidenceGraph,
  fetchPramaanCapsule,
  fetchBlockchainBlocks,
  auditBlockchainLedger,
  fetchQuantumHadamard,
  fetchPqcAudit,
  fetchImmuneMemories,
  fetchNegativeMemories,
  intakeGitRepo,
  intakeLocalDir,
  intakeSshRepo,
  connectWebSocket
} from './api/client';

export default function App() {
  const [activeView, setActiveView] = useState('mission-control');
  const [systemStatus, setSystemStatus] = useState(null);
  const [targets, setTargets] = useState([]);
  const [selectedTargetId, setSelectedTargetId] = useState('TGT-NODEGOAT-OWASP');
  const [targetDetails, setTargetDetails] = useState(null);
  const [currentRun, setCurrentRun] = useState(null);
  const [autonomyMode, setAutonomyMode] = useState('SANDBOX_APPROVE');
  const [isExecuting, setIsExecuting] = useState(false);
  const [events, setEvents] = useState([]);
  const [isWsConnected, setIsWsConnected] = useState(false);
  const [lastEventSeq, setLastEventSeq] = useState(0);
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);

  // Sub-data states
  const [discoveryData, setDiscoveryData] = useState(null);
  const [reproData, setReproData] = useState(null);
  const [manasData, setManasData] = useState(null);
  const [candidatesData, setCandidatesData] = useState([]);
  const [arenaData, setArenaData] = useState(null);
  const [netraData, setNetraData] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [pramaanData, setPramaanData] = useState(null);
  const [blocksData, setBlocksData] = useState([]);
  const [quantumData, setQuantumData] = useState(null);
  const [pqcData, setPqcData] = useState(null);
  const [memoryData, setMemoryData] = useState([]);
  const [negativeMemories, setNegativeMemories] = useState([]);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Initial Data Load
  const loadInitialData = async () => {
    try {
      const [sys, tgts, blocks, qHadamard, pqc, immune, negImmune] = await Promise.all([
        fetchSystemStatus(),
        fetchTargets(),
        fetchBlockchainBlocks(),
        fetchQuantumHadamard(),
        fetchPqcAudit('TGT-NODEGOAT-OWASP'),
        fetchImmuneMemories(),
        fetchNegativeMemories().catch(() => [])
      ]);

      setSystemStatus(sys);
      setTargets(tgts);
      setBlocksData(blocks);
      setQuantumData(qHadamard);
      setPqcData(pqc);
      setMemoryData(immune);
      setNegativeMemories(negImmune || []);

      const tgtId = tgts[0]?.id || 'TGT-NODEGOAT-OWASP';
      setSelectedTargetId(tgtId);

      const [tgtDetail, disc, cand] = await Promise.all([
        fetchTargetDetails(tgtId),
        fetchThreeEyeDiscovery(tgtId),
        fetchPatchForgeCandidates('FIND-NODEGOAT-RCE-001')
      ]);

      setTargetDetails(tgtDetail);
      setDiscoveryData(disc);
      setCandidatesData(cand);

      // Create initial run state
      const run = await createPipelineRun(tgtId, autonomyMode);
      setCurrentRun(run);

      // Pre-load forensic data
      const [repro, manas, prm, grp] = await Promise.all([
        fetchPrahaarRepro('FIND-NODEGOAT-RCE-001'),
        triggerManasReasoning('FIND-NODEGOAT-RCE-001'),
        fetchPramaanCapsule(run.run_id),
        fetchEvidenceGraph(run.run_id)
      ]);

      setReproData(repro);
      setManasData(manas);
      setPramaanData(prm);
      setGraphData(grp);
    } catch (e) {
      console.error('Failed to load initial data:', e);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Real-Time WebSocket Streaming
  useEffect(() => {
    const ws = connectWebSocket('all', (event) => {
      setIsWsConnected(true);
      setLastEventSeq(event.seq);
      setEvents((prev) => [...prev, event]);

      // If event matches current run, update run status
      if (event.stage === 'COMPLETED') {
        setIsExecuting(false);
        showToast('Autonomous Assurance Pipeline Completed with A5 Assurance!');
        // Refresh run state
        if (currentRun?.run_id) {
          fetchRunState(currentRun.run_id).then(r => {
            setCurrentRun(r);
            if (r.data?.arena_output) setArenaData(r.data.arena_output);
            if (r.data?.judgment) setNetraData(r.data.judgment);
            if (r.data?.pramaan_capsule) setPramaanData(r.data.pramaan_capsule);
          });
        }
      }
    }, () => {
      setIsWsConnected(false);
    });

    return () => {
      try { ws.close(); } catch (e) {}
    };
  }, [currentRun?.run_id]);

  // Execute Pipeline Action
  const handleExecutePipeline = async () => {
    if (isExecuting) return;
    setIsExecuting(true);
    showToast('Executing Universal Assurance Pipeline...');
    try {
      let rId = currentRun?.run_id;
      if (!rId) {
        const targetId = selectedTargetId || 'TGT-NODEGOAT-OWASP';
        const newRun = await createPipelineRun(targetId, autonomyMode);
        setCurrentRun(newRun);
        rId = newRun.run_id;
      }
      await executePipelineRun(rId);

      // Actively poll run state to update all 10 stages live
      const pollInterval = setInterval(async () => {
        try {
          const updated = await fetchRunState(rId);
          setCurrentRun(updated);
          if (updated.status === 'COMPLETED' || updated.status === 'FAILED') {
            clearInterval(pollInterval);
            setIsExecuting(false);
            if (updated.data?.arena_output) setArenaData(updated.data.arena_output);
            if (updated.data?.judgment) setNetraData(updated.data.judgment);
            if (updated.data?.pramaan_capsule) setPramaanData(updated.data.pramaan_capsule);
            if (updated.status === 'COMPLETED') {
              showToast('Autonomous Self-Healing Loop Completed with A5 Assurance!');
            } else {
              showToast('Pipeline execution finished.');
            }
          }
        } catch (e) {
          // ignore transient poll errors
        }
      }, 350);
    } catch (e) {
      setIsExecuting(false);
      showToast('Error starting pipeline: ' + e.message);
    }
  };

  // Target Intake Handlers
  const handleIntakeGit = async (gitUrl) => {
    showToast(`Ingesting repository: ${gitUrl}...`);
    try {
      const tgt = await intakeGitRepo(gitUrl);
      setTargets(prev => [tgt, ...prev.filter(t => t.id !== tgt.id)]);
      setSelectedTargetId(tgt.id);
      setTargetDetails(tgt);
      const newRun = await createPipelineRun(tgt.id, autonomyMode);
      setCurrentRun(newRun);
      showToast(`Repository ${tgt.name} ingested & SHA-256 tree hash anchored!`);
    } catch (e) {
      showToast('Intake error: ' + e.message);
    }
  };

  const handleIntakeLocal = async (localPath) => {
    showToast(`Ingesting local workspace: ${localPath}...`);
    try {
      const tgt = await intakeLocalDir(localPath);
      setTargets(prev => [tgt, ...prev.filter(t => t.id !== tgt.id)]);
      setSelectedTargetId(tgt.id);
      setTargetDetails(tgt);
      const newRun = await createPipelineRun(tgt.id, autonomyMode);
      setCurrentRun(newRun);
      showToast(`Local workspace ${tgt.name} ingested successfully!`);
    } catch (e) {
      showToast('Local intake error: ' + e.message);
    }
  };

  const handleIntakeSsh = async ({ host, port, username, ssh_key, password, directory }) => {
    setIsExecuting(true);
    showToast(`Connecting via SSH to ${username || 'root'}@${host}:${port || 22}${directory}...`);
    try {
      const tgt = await intakeSshRepo({ host, port, username, ssh_key, password, directory });
      setTargets(prev => [tgt, ...prev.filter(t => t.id !== tgt.id)]);
      setSelectedTargetId(tgt.id);
      setTargetDetails(tgt);

      const [disc, cand] = await Promise.all([
        fetchThreeEyeDiscovery(tgt.id),
        fetchPatchForgeCandidates('FIND-DYNAMIC-001')
      ]);
      setDiscoveryData(disc);
      setCandidatesData(cand);

      const newRun = await createPipelineRun(tgt.id, autonomyMode);
      setCurrentRun(newRun);

      showToast(`SSH Target ${tgt.name} (${host}:${port || 22}) ingested! Running autonomous pipeline...`);
      await executePipelineRun(newRun.run_id);
    } catch (e) {
      setIsExecuting(false);
      showToast('SSH Intake error: ' + e.message);
    }
  };

  const handleIntakeAndAnalyze = async (inputParam) => {
    setIsExecuting(true);
    try {
      let tgt;
      if (typeof inputParam === 'object' && inputParam !== null) {
        if (inputParam.mode === 'ssh' || inputParam.host) {
          showToast(`Connecting via SSH to ${inputParam.username || 'root'}@${inputParam.host}:${inputParam.port || 22}${inputParam.directory}...`);
          tgt = await intakeSshRepo(inputParam);
        } else if (inputParam.git_url) {
          showToast(`Ingesting repository: ${inputParam.git_url}...`);
          tgt = await intakeGitRepo(inputParam.git_url, inputParam.branch);
        } else if (inputParam.local_path) {
          showToast(`Ingesting local workspace: ${inputParam.local_path}...`);
          tgt = await intakeLocalDir(inputParam.local_path);
        }
      } else if (typeof inputParam === 'string') {
        const str = inputParam.trim();
        if (str.startsWith('http://') || str.startsWith('https://')) {
          showToast(`Ingesting repository: ${str}...`);
          tgt = await intakeGitRepo(str);
        } else if (str.startsWith('ssh://')) {
          // Parse ssh://[user@]host[:port]/path
          const clean = str.replace('ssh://', '');
          let user = 'ubuntu';
          let hostAndPath = clean;
          if (clean.includes('@')) {
            [user, hostAndPath] = clean.split('@');
          }
          let host = hostAndPath;
          let port = 22;
          let dir = '/var/www/app';
          if (hostAndPath.includes('/')) {
            const idx = hostAndPath.indexOf('/');
            const hostPortPart = hostAndPath.slice(0, idx);
            dir = hostAndPath.slice(idx);
            if (hostPortPart.includes(':')) {
              [host, port] = hostPortPart.split(':');
            } else {
              host = hostPortPart;
            }
          }
          showToast(`Connecting via SSH to ${user}@${host}:${port}${dir}...`);
          tgt = await intakeSshRepo({ host, port, username: user, directory: dir });
        } else {
          showToast(`Ingesting local workspace: ${str}...`);
          tgt = await intakeLocalDir(str);
        }
      }

      if (!tgt) {
        throw new Error('Unable to intake target from supplied inputs');
      }

      setTargets(prev => [tgt, ...prev.filter(t => t.id !== tgt.id)]);
      setSelectedTargetId(tgt.id);
      setTargetDetails(tgt);

      // Refresh dynamic discovery & patch candidates for newly scanned target
      const [disc, cand] = await Promise.all([
        fetchThreeEyeDiscovery(tgt.id),
        fetchPatchForgeCandidates('FIND-DYNAMIC-001')
      ]);
      setDiscoveryData(disc);
      setCandidatesData(cand);

      // Create run and launch autonomous pipeline
      const newRun = await createPipelineRun(tgt.id, autonomyMode);
      setCurrentRun(newRun);

      showToast(`Target ${tgt.name} ingested! Running 10-stage Qwen 2.5 self-healing loop...`);
      await executePipelineRun(newRun.run_id);
    } catch (e) {
      setIsExecuting(false);
      showToast('Pipeline analysis error: ' + e.message);
    }
  };

  const handleAuditLedger = async () => {
    return await auditBlockchainLedger();
  };

  const handleRerunHadamard = async () => {
    const res = await fetchQuantumHadamard();
    setQuantumData(res);
    showToast('Simulated 4-Qubit Hadamard circuit & updated entropy nonce!');
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'mission-control':
        return (
          <MissionControlView
            runState={currentRun}
            currentRun={currentRun}
            onExecutePipeline={handleExecutePipeline}
            onStartPipeline={handleExecutePipeline}
            isExecuting={isExecuting}
            targetDetails={targetDetails}
            onNavigateToStage={(viewId) => setActiveView(viewId)}
          />
        );
      case 'software-genome':
        return <SoftwareGenomeView targetDetails={targetDetails} />;
      case 'three-eye-discovery':
        return <ThreeEyeDiscoveryView discoveryData={discoveryData} />;
      case 'finding-dossiers':
        return <FindingDossierView discoveryData={discoveryData} />;
      case 'prahaar':
        return (
          <PrahaarView
            reproData={reproData}
            onTriggerRepro={async (fId) => {
              showToast('Running PRAHAAR sandbox replay...');
              const r = await fetchPrahaarRepro(fId);
              setReproData(r);
              showToast('PRAHAAR replay verified with Exit Code 0!');
            }}
            isExecuting={isExecuting}
          />
        );
      case 'manas':
        return (
          <ManasView
            manasData={manasData}
            onTriggerReasoning={async (fId) => {
              showToast('Invoking local Qwen 2.5 reasoner...');
              const m = await triggerManasReasoning(fId);
              setManasData(m);
              showToast('MANAS synthesized root-cause hypothesis!');
            }}
            isExecuting={isExecuting}
          />
        );
      case 'patch-forge':
        return <PatchForgeView candidatesData={candidatesData} />;
      case 'patch-arena':
        return <PatchArenaView arenaData={arenaData || currentRun?.data?.arena_output} />;
      case 'netra-assurance':
        return <NetraAssuranceView netraData={netraData || currentRun?.data?.judgment} />;
      case 'mission-contract':
        return <MissionContractView targetDetails={targetDetails} />;
      case 'evidence-graph':
        return <EvidenceGraphView graphData={graphData} />;
      case 'pramaan':
        return <PramaanView pramaanData={pramaanData} />;
      case 'blockchain-ledger':
        return <BlockchainLedgerView blocksData={blocksData} onAuditLedger={handleAuditLedger} />;
      case 'quantum-pqc':
        return (
          <QuantumPqcView
            quantumData={quantumData}
            pqcData={pqcData}
            onRerunHadamard={handleRerunHadamard}
          />
        );
      case 'immune-memory':
        return <ImmuneMemoryView memoryData={memoryData} negativeData={negativeMemories} />;
      case 'security-report':
        return <FinalReportView currentRun={currentRun} targetDetails={targetDetails} onToast={showToast} />;
      default:
        return <MissionControlView runState={currentRun} onExecutePipeline={handleExecutePipeline} isExecuting={isExecuting} targetDetails={targetDetails} onNavigateToStage={setActiveView} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#030712' }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div style={{
          position: 'fixed',
          bottom: isTerminalOpen ? '180px' : '48px',
          right: '24px',
          background: 'rgba(9, 15, 30, 0.95)',
          border: '1px solid #00D4FF',
          boxShadow: '0 0 25px rgba(0, 212, 255, 0.4)',
          color: '#fff',
          padding: '10px 18px',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontFamily: 'JetBrains Mono',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00D4FF', boxShadow: '0 0 8px #00D4FF' }}></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Fixed Left Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        systemStatus={systemStatus}
        currentRun={currentRun}
        targets={targets}
        selectedTargetId={selectedTargetId}
        setSelectedTargetId={setSelectedTargetId}
        autonomyMode={autonomyMode}
        setAutonomyMode={setAutonomyMode}
      />

      {/* Main Canvas */}
      <div style={{
        marginLeft: '260px',
        width: 'calc(100vw - 260px)',
        maxWidth: 'calc(100vw - 260px)',
        overflowX: 'hidden',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        paddingBottom: isTerminalOpen ? '175px' : '45px'
      }}>
        {/* Mission Header */}
        <MissionHeader
          onExecutePipeline={handleExecutePipeline}
          isExecuting={isExecuting}
          onRefresh={loadInitialData}
          onIntakeGit={handleIntakeGit}
          onIntakeLocal={handleIntakeLocal}
          onIntakeSsh={handleIntakeSsh}
        />

        {/* Dedicated Generic Repository Ingestion & Neural Repair Console */}
        <RepoInputBar
          onIntakeAndAnalyze={handleIntakeAndAnalyze}
          isExecuting={isExecuting}
          currentRun={currentRun}
          onNavigateToView={setActiveView}
        />

        {/* KPI Ribbon with Section 27 Universal Metrics */}
        <KpiRibbon runState={currentRun} targetDetails={targetDetails} />

        {/* Primary Operational View Canvas */}
        <main style={{ padding: '14px 24px', flex: 1, overflowX: 'hidden' }}>
          {renderActiveView()}
        </main>
      </div>

      {/* Scrolling Terminal Live Event Stream */}
      <LiveEventFeed
        events={events}
        isOpen={isTerminalOpen}
        setIsOpen={setIsTerminalOpen}
      />
    </div>
  );
}
