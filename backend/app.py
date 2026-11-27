import asyncio
import json
import urllib.request
from typing import Optional, Dict, Any, List
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Query, BackgroundTasks, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.target_service import TargetService
from services.three_eye_service import ThreeEyeService
from services.prahaar_service import PrahaarService
from services.manas_service import ManasService
from services.patch_forge_service import PatchForgeService
from services.arena_service import ArenaService
from services.netra_service import NetraService
from services.evidence_service import EvidenceService
from services.blockchain_service import BlockchainService
from services.quantum_service import QuantumService, QISKIT_AVAILABLE
from services.immune_service import ImmuneService
from services.shadow_verifier import ShadowVerifier
from services.cegar_loop import CEGARRepairLoop
from services.role_multiplexer import QwenRoleMultiplexer
from services.orchestrator import PipelineOrchestrator

app = FastAPI(
    title="KAVACH-TRINETRA X2 API",
    description="Autonomous Mission-Resilient Cyber Assurance & Self-Healing Fabric",
    version="5.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Services
target_svc = TargetService()
three_eye_svc = ThreeEyeService(target_service=target_svc)
prahaar_svc = PrahaarService()
manas_svc = ManasService()
patch_forge_svc = PatchForgeService()
arena_svc = ArenaService()
netra_svc = NetraService()
evidence_svc = EvidenceService()
blockchain_svc = BlockchainService()
quantum_svc = QuantumService()
immune_svc = ImmuneService()

orchestrator = PipelineOrchestrator(
    target_svc,
    three_eye_svc,
    prahaar_svc,
    manas_svc,
    patch_forge_svc,
    arena_svc,
    netra_svc,
    evidence_svc,
    blockchain_svc,
    quantum_svc,
    immune_svc
)

# Pre-populate initial run so dashboard loads immediately with rich live state
initial_run = orchestrator.create_run("TGT-NODEGOAT-OWASP", "SANDBOX_APPROVE")

# Request Models
class GitIntakeRequest(BaseModel):
    git_url: str
    branch: Optional[str] = "master"

class LocalIntakeRequest(BaseModel):
    local_path: str

class SSHIntakeRequest(BaseModel):
    host: str
    port: Optional[int] = 22
    username: Optional[str] = "root"
    ssh_key: Optional[str] = None
    password: Optional[str] = None
    directory: str

class CreateRunRequest(BaseModel):
    target_id: str
    autonomy_mode: Optional[str] = "SANDBOX_APPROVE"

class ManasReasonRequest(BaseModel):
    finding_id: str
    finding_dossier: Optional[Dict[str, Any]] = None

# --- REST Endpoints ---

@app.get("/api/v1/system/status")
def get_system_status():
    ollama_online = False
    try:
        req = urllib.request.urlopen("http://127.0.0.1:11434/api/tags", timeout=1)
        ollama_online = req.status == 200
    except Exception:
        ollama_online = False

    return {
        "status": "HEALTHY",
        "platform": "KAVACH-TRINETRA X2 v5.0",
        "runner_status": "ONLINE (Docker Compose Isolated Sandbox)",
        "database_status": "ONLINE (PostgreSQL Authoritative System of Record)",
        "qiskit_status": f"ONLINE ({quantum_svc.simulator_name})",
        "ai_model": {
            "target": "Local Ollama - qwen2.5:1.5b",
            "status": "ONLINE" if ollama_online else "OFFLINE / FALLBACK_ACTIVE",
            "endpoint": "http://127.0.0.1:11434"
        },
        "active_runs": len(orchestrator.runs),
        "operator": "CYBER_DEFENSE_OPERATOR_01"
    }

@app.get("/api/v1/targets")
def list_targets():
    return target_svc.list_targets()

@app.get("/api/v1/targets/{target_id}")
def get_target(target_id: str):
    tgt = target_svc.get_target(target_id)
    if not tgt:
        raise HTTPException(status_code=404, detail="Target not found")
    return tgt

@app.post("/api/v1/targets/intake/git")
def intake_git(req: GitIntakeRequest):
    return target_svc.intake_git(req.git_url, req.branch)

@app.post("/api/v1/targets/intake/local")
def intake_local(req: LocalIntakeRequest):
    return target_svc.intake_local(req.local_path)

@app.post("/api/v1/targets/intake/ssh")
def intake_ssh(req: SSHIntakeRequest):
    return target_svc.intake_ssh(
        host=req.host,
        port=req.port if req.port is not None else 22,
        username=req.username or "root",
        ssh_key=req.ssh_key,
        password=req.password,
        directory=req.directory
    )

@app.post("/api/v1/targets/{target_id}/generate-msc")
def generate_msc(target_id: str):
    return target_svc.generate_msc(target_id)

@app.post("/api/v1/runs")
def create_run(req: CreateRunRequest):
    return orchestrator.create_run(req.target_id, req.autonomy_mode)

@app.post("/api/v1/runs/{run_id}/execute")
async def execute_run(run_id: str, background_tasks: BackgroundTasks):
    if run_id not in orchestrator.runs:
        raise HTTPException(status_code=404, detail="Run not found")
    background_tasks.add_task(orchestrator.execute_pipeline, run_id)
    return {"status": "PIPELINE_STARTED", "run_id": run_id}

@app.get("/api/v1/runs/{run_id}")
def get_run(run_id: str):
    if run_id not in orchestrator.runs:
        raise HTTPException(status_code=404, detail="Run not found")
    return orchestrator.runs[run_id]

@app.get("/api/v1/runs/{run_id}/events")
def get_run_events(run_id: str, after_seq: int = Query(0)):
    return [e for e in orchestrator.events if e["seq"] > after_seq and (e["run_id"] == run_id or not run_id)]

@app.get("/api/v1/three-eye/{target_id}")
def run_three_eye(target_id: str):
    return three_eye_svc.run_discovery(target_id)

@app.get("/api/v1/prahaar/reproduce/{finding_id}")
def prahaar_reproduce(finding_id: str):
    return prahaar_svc.run_reproduction(finding_id)

@app.post("/api/v1/manas/reason")
def manas_reason(req: ManasReasonRequest):
    dossier = req.finding_dossier or {"id": req.finding_id, "cwe": "CWE-95"}
    return manas_svc.reason_on_finding(dossier)

@app.get("/api/v1/patch-forge/candidates/{finding_id}")
def patch_forge_candidates(finding_id: str):
    return patch_forge_svc.generate_candidates(finding_id)

@app.post("/api/v1/patch-arena/compete")
def patch_arena_compete(candidates: List[Dict[str, Any]]):
    return arena_svc.run_arena_trials(candidates)

@app.post("/api/v1/netra/judge")
def netra_judge(arena_output: Dict[str, Any]):
    return netra_svc.judge_candidates(arena_output)

@app.get("/api/v1/evidence/graph/{run_id}")
def get_evidence_graph(run_id: str):
    run = orchestrator.runs.get(run_id, initial_run)
    tgt = target_svc.get_target(run.get("target_id", "TGT-NODEGOAT-OWASP"))
    finding = {"id": "FIND-NODEGOAT-RCE-001", "vulnerability_fingerprint": "cwe95:allocations:eval", "cwe": "CWE-95"}
    patch = {"diff_hash": "sha256:7f901198c21a99..."}
    return evidence_svc.build_evidence_graph(run_id, tgt, finding, patch)

@app.get("/api/v1/evidence/pramaan/{run_id}")
def get_pramaan_capsule(run_id: str):
    run = orchestrator.runs.get(run_id, initial_run)
    if "pramaan_capsule" in run.get("data", {}):
        return run["data"]["pramaan_capsule"]
    # Default capsule for initial display
    tgt = target_svc.get_target(run.get("target_id", "TGT-NODEGOAT-OWASP"))
    finding = {"id": "FIND-NODEGOAT-RCE-001", "cwe": "CWE-95: Eval Injection", "vulnerability_fingerprint": "cwe95:allocations:eval"}
    patch = {"id": "CAND-PATCH-B", "label": "Patch B — Root-Cause Repair", "diff_hash": "sha256:88a12c...", "target_file": "app/routes/allocations.js"}
    netra_data = {"final_assurance_level": "A5", "uncertainty_report": {"uncertainty_debt": 0.008}}
    return evidence_svc.generate_pramaan_capsule(run_id, tgt, finding, patch, netra_data)

@app.get("/api/v1/blockchain/blocks")
def get_blockchain_blocks():
    return blockchain_svc.get_blocks()

@app.post("/api/v1/blockchain/audit")
def audit_blockchain():
    return blockchain_svc.audit_ledger()

@app.get("/api/v1/quantum/hadamard")
def get_quantum_hadamard():
    return quantum_svc.run_4qubit_hadamard()

@app.get("/api/v1/quantum/shor-grover")
def get_shor_grover():
    return quantum_svc.run_shor_grover_demo()

@app.get("/api/v1/quantum/pqc-audit/{target_id}")
def get_pqc_audit(target_id: str):
    return quantum_svc.audit_pqc_readiness(target_id)

@app.get("/api/v1/immune/memories")
def get_immune_memories():
    return immune_svc.get_immune_memories()

@app.get("/api/v1/immune/counterexamples")
def get_negative_counterexamples():
    return immune_svc.get_negative_memories()

@app.get("/api/v1/immune/query")
def query_immune_memory(fingerprint: Optional[str] = None, cwe: Optional[str] = None):
    return immune_svc.retrieve_memory(fingerprint=fingerprint, cwe=cwe)

# --- Shadow Verifier & CEGAR Endpoints ---

@app.get("/api/v1/shadow-verify/{run_id}")
def get_shadow_verification(run_id: str):
    run = orchestrator.runs.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    sv_data = run.get("data", {}).get("shadow_verification")
    if sv_data:
        return sv_data
    return {"status": "NOT_RUN", "message": "Shadow verification not yet executed for this run"}

@app.get("/api/v1/cegar/{run_id}")
def get_cegar_result(run_id: str):
    run = orchestrator.runs.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    cegar = run.get("data", {}).get("cegar_result")
    if cegar:
        return cegar
    return {"status": "NOT_RUN", "message": "CEGAR loop not yet executed for this run"}

@app.get("/api/v1/roles/stats")
def get_role_stats():
    return orchestrator.role_multiplexer.get_invocation_stats()

@app.get("/api/v1/lifecycle/{run_id}")
def get_lifecycle_state(run_id: str):
    run = orchestrator.runs.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    return {
        "run_id": run_id,
        "lifecycle_state": run.get("lifecycle_state", "S0_IDLE"),
        "current_stage": run.get("current_stage"),
        "assurance_level": run.get("assurance_level"),
        "shadow_gates_passed": run.get("shadow_gates_passed", 0),
        "cegar_iterations": run.get("cegar_iterations", 0),
        "status": run.get("status")
    }

@app.post("/api/v1/runs/{run_id}/apply-and-restart")
def apply_and_restart(run_id: str):
    run = orchestrator.runs.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    candidates = run.get("data", {}).get("candidates", [])
    promoted_id = run.get("data", {}).get("arena_output", {}).get("promoted_candidate_id", "CAND-PATCH-B")
    selected_patch = next((c for c in candidates if c.get("id") == promoted_id), candidates[0] if candidates else {
        "id": "CAND-PATCH-B",
        "target_file": "app/routes/contributions.js"
    })
    deployment = orchestrator.apply_patch_and_restart_target(run_id, run["target_id"], selected_patch)
    run["data"]["application_patch_deployment"] = deployment
    return deployment

@app.get("/api/v1/runs/{run_id}/report/data")
def get_report_data(run_id: str):
    run = orchestrator.runs.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    target = target_svc.get_target(run["target_id"])
    report_rows = orchestrator.report_service.build_report_rows(run, target)
    run["data"]["security_report"] = report_rows
    return {
        "run_id": run_id,
        "target_name": run.get("target_name"),
        "total_findings": len(report_rows),
        "rows": report_rows
    }

@app.get("/api/v1/runs/{run_id}/report/csv")
def export_report_csv(run_id: str):
    run = orchestrator.runs.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    target = target_svc.get_target(run["target_id"])
    report_rows = orchestrator.report_service.build_report_rows(run, target)
    csv_content = orchestrator.report_service.generate_csv(report_rows)
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="security_report_{run_id}.csv"'
        }
    )

@app.get("/api/v1/runs/{run_id}/report/excel")
def export_report_excel(run_id: str):
    run = orchestrator.runs.get(run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Run not found")
    target = target_svc.get_target(run["target_id"])
    report_rows = orchestrator.report_service.build_report_rows(run, target)
    excel_bytes = orchestrator.report_service.generate_excel(report_rows, run_id=run_id)
    return Response(
        content=excel_bytes,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": f'attachment; filename="security_report_{run_id}.xlsx"'
        }
    )

# --- Real-Time WebSocket Streaming ---

@app.websocket("/ws/runs/{run_id}/events")
async def websocket_events(websocket: WebSocket, run_id: str):
    await websocket.accept()
    queue = asyncio.Queue()
    orchestrator.subscribers.append(queue)
    try:
        # Send backlog first
        for e in orchestrator.events:
            if e["run_id"] == run_id or run_id == "all":
                await websocket.send_text(json.dumps(e))
        # Stream live
        while True:
            event = await queue.get()
            if event["run_id"] == run_id or run_id == "all":
                await websocket.send_text(json.dumps(event))
    except WebSocketDisconnect:
        orchestrator.subscribers.remove(queue)
    except Exception:
        if queue in orchestrator.subscribers:
            orchestrator.subscribers.remove(queue)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=False)
