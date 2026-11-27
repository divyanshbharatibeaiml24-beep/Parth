import hashlib
import time
from typing import Dict, Any, List

class BlockchainService:
    def __init__(self):
        self.chain: List[Dict[str, Any]] = []
        self._init_genesis_block()

    def _calc_hash(self, index: int, timestamp: str, prev_hash: str, merkle_root: str, quantum_nonce: str, assurance: str, run_id: str) -> str:
        payload = f"{index}:{timestamp}:{prev_hash}:{merkle_root}:{quantum_nonce}:{assurance}:{run_id}"
        return hashlib.sha256(payload.encode()).hexdigest()

    def _init_genesis_block(self):
        ts = "2026-10-01T00:00:00Z"
        prev = "0000000000000000000000000000000000000000000000000000000000000000"
        m_root = "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        q_nonce = "QN-0x4F92A1"
        assurance = "A0_GENESIS"
        run_id = "RUN-GENESIS-000"
        bh = self._calc_hash(0, ts, prev, m_root, q_nonce, assurance, run_id)

        genesis = {
            "index": 0,
            "timestamp": ts,
            "previous_hash": prev,
            "merkle_root": m_root,
            "quantum_nonce": q_nonce,
            "assurance_level": assurance,
            "run_id": run_id,
            "target_name": "GENESIS_ANCHOR_SYSTEM",
            "payload_summary": "KAVACH-TRINETRA X2 Genesis Ledger Anchor initialized with PRAMAAN seal.",
            "block_hash": bh,
            "verified": True
        }
        self.chain.append(genesis)

    def append_proof_block(self, run_id: str, target_name: str, assurance_level: str, merkle_root: str, quantum_nonce: str, payload_summary: str) -> Dict[str, Any]:
        last_block = self.chain[-1]
        index = len(self.chain)
        timestamp = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        prev_hash = last_block["block_hash"]

        block_hash = self._calc_hash(index, timestamp, prev_hash, merkle_root, quantum_nonce, assurance_level, run_id)

        new_block = {
            "index": index,
            "timestamp": timestamp,
            "previous_hash": prev_hash,
            "merkle_root": merkle_root,
            "quantum_nonce": quantum_nonce,
            "assurance_level": assurance_level,
            "run_id": run_id,
            "target_name": target_name,
            "payload_summary": payload_summary,
            "block_hash": block_hash,
            "verified": True
        }
        self.chain.append(new_block)
        return new_block

    def audit_ledger(self) -> Dict[str, Any]:
        """
        Runs tamper auditor across the append-only cryptographic proof chain.
        """
        for i in range(1, len(self.chain)):
            curr = self.chain[i]
            prev = self.chain[i-1]

            # Check previous hash pointer
            if curr["previous_hash"] != prev["block_hash"]:
                return {
                    "audit_status": "TAMPER_DETECTED",
                    "broken_at_block": i,
                    "reason": f"Block #{i} previous_hash does not match Block #{i-1} block_hash!",
                    "chain_valid": False
                }

            # Recalculate block hash
            expected = self._calc_hash(
                curr["index"], curr["timestamp"], curr["previous_hash"],
                curr["merkle_root"], curr["quantum_nonce"], curr["assurance_level"], curr["run_id"]
            )
            if curr["block_hash"] != expected:
                return {
                    "audit_status": "HASH_CORRUPTION_DETECTED",
                    "broken_at_block": i,
                    "reason": f"Block #{i} hash mismatch: recalculation failed!",
                    "chain_valid": False
                }

        return {
            "audit_status": "ALL_BLOCKS_CRYPTOGRAPHICALLY_VERIFIED",
            "total_blocks": len(self.chain),
            "chain_valid": True,
            "disclaimer": "Tamper-evident append-only cryptographic proof chain (Single-Node Integrity Engine)."
        }

    def get_blocks(self) -> List[Dict[str, Any]]:
        return self.chain
