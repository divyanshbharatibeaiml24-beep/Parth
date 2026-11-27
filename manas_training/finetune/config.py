"""
MANAS Universal Software Security Reasoning Model: Fine-Tuning Configuration (Section 36 & 37)
Parameter-Efficient Fine-Tuning (PEFT / LoRA) Optimized for:
- 2 GB VRAM / 12 GB RAM System Constraints
- Non-Chinese Open-Weight Model Family (Meta Llama / Google Gemma / Microsoft Phi)
- CPU-first & low-memory training fallback
"""

import os
from dataclasses import dataclass, field
from typing import List, Optional

@dataclass
class ManasTrainingConfig:
    # Model Architecture (Section 37)
    base_model_family: str = "Meta-Llama" # or "Google-Gemma" / "Microsoft-Phi"
    base_model_name_or_path: str = "meta-llama/Llama-3.2-1B-Instruct" # Configurable base model
    tokenizer_name: Optional[str] = None
    
    # Hardware & Quantization (Section 36)
    use_4bit_quantization: bool = False
    device: str = "cpu" # Auto-detected: 'cuda' if torch.cuda.is_available() else 'cpu'
    torch_dtype: str = "float32"
    gradient_checkpointing: bool = False

    # LoRA / PEFT Parameters
    lora_r: int = 8
    lora_alpha: int = 16
    lora_dropout: float = 0.05
    target_modules: List[str] = field(default_factory=lambda: ["q_proj", "v_proj", "k_proj", "o_proj"])
    bias: str = "none"
    task_type: str = "CAUSAL_LM"

    # Optimization & Hyperparameters
    learning_rate: float = 2e-4
    weight_decay: float = 0.01
    micro_batch_size: int = 1
    gradient_accumulation_steps: int = 4
    num_train_epochs: int = 3
    warmup_ratio: float = 0.05
    max_seq_length: int = 1024
    logging_steps: int = 1
    save_steps: int = 5
    eval_steps: int = 5

    # Storage Paths
    train_dataset_path: str = "manas_training/datasets/train.jsonl"
    val_dataset_path: str = "manas_training/datasets/val.jsonl"
    holdout_dataset_path: str = "manas_training/datasets/test_holdout.jsonl"
    output_checkpoint_dir: str = "manas_training/checkpoints"
    adapter_output_dir: str = "manas_training/adapters"
    training_log_path: str = "manas_training/finetune/training_log.json"

    def __post_init__(self):
        import torch
        if torch.cuda.is_available():
            self.device = "cuda"
            self.torch_dtype = "bfloat16" if torch.cuda.is_bf16_supported() else "float16"
        else:
            self.device = "cpu"
            self.torch_dtype = "float32"
