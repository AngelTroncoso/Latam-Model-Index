/**
 * Types & Schemas for LMI (Latam Model Index) Infrastructure
 */

export type TrainingMethod = 'full-ft' | 'lora' | 'qlora' | 'dpo' | 'rlhf' | 'dora';

export type ReproducibilityStatus = 'verified' | 'unverified' | 'failed' | 'unsupported_backend';

export type ArtifactType = 'hf_repo' | 'lora_adapter' | 'gguf';

export type ScoringMethod = 'exact_match' | 'mcqa_accuracy' | 'code_pass_at_1' | 'llm_as_judge';

export type SubmitterCategory = 'universidad' | 'independiente' | 'empresa' | 'gobierno' | 'otro';

export type ExecutionMode = 'real' | 'simulated';

export interface DatasetSpec {
  name: string;
  size: string; // e.g. "1.2B tokens", "45k samples"
  license: string;
  format: string; // e.g. "JSONL / ChatML", "Parquet"
  latam_coverage?: string; // e.g. "Chile & Cono Sur (35%)"
}

export interface ModelMetrics {
  quality: number;         // 0 - 100
  robustness: number;      // 0 - 100
  speed_tps: number;       // Tokens per second
  vram_gb: number;         // Memory footprint in GB
  cost_per_1m_tokens: number; // Cost in USD
  safety_score: number;    // 0 - 100
  latam_spanish_score: number; // 0 - 100
  reproducibility: number; // 0 - 100
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  organization?: string;
  country?: string;
  created_at: string;
}

export interface ModelCard {
  model_id: string;
  name: string;
  version: string; // semver e.g. "1.0.0"
  base_model: string; // e.g. "meta-llama/Llama-3.1-8B-Instruct"
  training_method: TrainingMethod;
  artifact_type: ArtifactType;
  artifact_uri: string; // Hugging Face repo ID, GGUF file path/URL, or LoRA safetensors URI
  dataset: DatasetSpec;
  license: string;
  author: string;
  owner_uid?: string; // Firebase Auth UID for strict ownership enforcement
  owner_email?: string; // Ownership & Access Control for editing/deletion
  organization: string;
  country: string; // e.g. "Chile", "México", "Argentina", "Colombia", "Perú", "Brasil", etc.
  submitter_category: SubmitterCategory;
  organization_name?: string;
  execution_mode?: ExecutionMode; // 'real' | 'simulated'
  checksum_sha256: string;
  sha256_verified_by_server: boolean;
  weights_uri: string; // Hugging Face / GCS / S3
  storage_artifact_url?: string; // Firebase Storage URL for small LoRA/ModelCard artifacts (<25MB)
  model_card_url: string;
  parameters_count: string; // e.g. "8B", "14B", "70B"
  context_length: number; // e.g. 128000
  reproducibility_status: ReproducibilityStatus;
  metrics: ModelMetrics;
  created_at: string;
  tags: string[];
  description: string;
}

export type TranslationMethod = 'automatic' | 'expert_reviewed' | 'native_speaker_validated' | 'native_design';

export interface DialectCoverage {
  spanish_chile?: number;
  spanish_mexico?: number;
  spanish_argentina?: number;
  spanish_colombia?: number;
  spanish_peru?: number;
  spanish_spain?: number;
  [key: string]: number | undefined;
}

export interface BenchmarkPedigree {
  translator_info?: string;
  reviewer_info?: string;
  validation_status: 'expert_validated' | 'crowdsourced_3_agree' | 'partially_validated' | 'automatic';
  native_speaker_consensus_pct: number; // e.g. 98.5
  dialect_coverage: DialectCoverage;
  version: string; // semver e.g. "1.0.0"
  last_audited_at?: string;
  audit_notes?: string;
}

export interface LinguisticQualityMetrics {
  grammatical_correctness: number; // 0 - 100
  lexical_naturalness: number;     // 0 - 100
  dialect_coherence: number;       // 0 - 100
  context_named_entity_consistency: number; // 0 - 100
  overall_linguistic_score: number; // 0 - 100
}

export type BenchmarkCategory = 
  | 'reasoning'
  | 'latam_spanish'
  | 'code'
  | 'safety'
  | 'hallucination'
  | 'tool_use'
  | 'domain_financial';

export interface Benchmark {
  id: string;
  name: string;
  category: BenchmarkCategory;
  description: string;
  metric_type: 'accuracy' | 'pass@1' | 'faithfulness' | 'jailbreak_rate' | 'f1';
  scoring_method: ScoringMethod;
  license: string;
  sample_count: number;
  dataset_version: string;
  target_language: string;
  author_org: string;
  is_custom_latam: boolean;
  translation_method?: TranslationMethod;
  pedigree?: BenchmarkPedigree;
}

export interface TraceStep {
  prompt_id: string;
  question: string;
  expected_answer: string;
  model_response: string;
  grade: number; // 0 to 1
  scoring_method: ScoringMethod;
  judge_reasoning?: string;
  latency_ms: number;
  tokens_used: number;
  trace_hash: string;
}

export interface EvalRun {
  id: string;
  model_id: string;
  benchmark_id: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  progress: number; // 0 to 100
  score: number; // 0 to 100
  execution_time_ms: number;
  seed: number;
  tokens_processed: number;
  hardware_spec: string; // e.g. "NVIDIA H100 80GB SXM5"
  inference_backend: string; // e.g. "Hugging Face Inference API", "Ollama/llama.cpp GGUF"
  execution_mode: ExecutionMode; // 'real' | 'simulated'
  judge_model?: string; // e.g. "gemini-3.6-flash (LLM-as-a-Judge)" or "N/A (Exact Match)"
  reproducibility_verified: boolean;
  traces: TraceStep[];
  linguistic_quality?: LinguisticQualityMetrics;
  audit_hash: string;
  timestamp: string;
  owner_uid?: string;
  error_message?: string;
}

export interface ArenaPrompt {
  id: string;
  category: string;
  prompt_text: string;
  region: string;
  difficulty: 'fácil' | 'medio' | 'avanzado';
}

export interface ArenaBattle {
  id: string;
  prompt_text: string;
  category: string;
  model_a_id: string;
  model_b_id: string;
  model_a_response: string;
  model_b_response: string;
  winner_id?: 'model_a' | 'model_b' | 'tie' | 'both_bad';
  voter_session_hash: string;
  voter_uid?: string;
  voter_ip_hash?: string;
  execution_time_a_ms: number;
  execution_time_b_ms: number;
  created_at: string;
  is_blind: boolean;
  flagged_fraud?: boolean;
  fraud_reason?: string;
}

export interface EloRating {
  model_id: string;
  model_name: string;
  organization: string;
  elo: number;
  confidence_interval_low: number;
  confidence_interval_high: number;
  total_battles: number;
  win_rate: number;
}

export interface FineTuneExperiment {
  id: string;
  name: string;
  base_model: string;
  lora_r: number;
  lora_alpha: number;
  learning_rate: number;
  target_modules: string[];
  dataset_name: string;
  dataset_size_samples: number;
  epochs: number;
  steps: number;
  status: 'draft' | 'training' | 'completed' | 'registered_to_hub';
  loss_history: { step: number; train_loss: number; val_loss: number }[];
  created_at: string;
  author: string;
  owner_uid?: string;
  linked_model_id?: string;
}

export interface DimensionWeights {
  quality: number;         // w1: Calidad de respuesta
  robustness: number;      // w2: Robustez
  speed: number;           // w3: Velocidad
  vram: number;            // w4: Consumo VRAM
  cost: number;            // w5: Costo de inferencia
  safety: number;          // w6: Seguridad
  latam_spanish: number;   // w7: Español Latinoamericano
  reproducibility: number; // w8: Reproducibilidad
}

export interface WeightProfile {
  id: string;
  name: string;
  description: string;
  weights: DimensionWeights;
  version: string;
}

export interface LMIRanking {
  rank: number;
  model: ModelCard;
  lmi_score: number; // 0 - 100
  dimension_scores: Record<keyof DimensionWeights, number>;
  tier: 'Certified Gold' | 'Verified Silver' | 'Registered';
}

// Phase 7: Institutional, Certification & Commercial Types
export interface InstitutionalPartner {
  id: string;
  name: string;
  type: 'community' | 'university' | 'public_sector' | 'enterprise';
  country: string;
  role: string;
  status: 'active_partner' | 'signed_mou' | 'academic_champion';
  contributions_count: number;
  key_champion: string;
  joint_benchmark?: string;
  website?: string;
  owner_uid?: string;
}

export interface LMICertificationRecord {
  id: string;
  model_id: string;
  model_name: string;
  organization: string;
  tier: 'private_eval' | 'official_certification' | 'custom_benchmark' | 'enterprise_sla';
  certificate_hash: string;
  issued_at: string;
  expires_at: string;
  lmi_score: number;
  latam_spanish_score: number;
  reproducibility_verified: boolean;
  bias_audit_status: 'passed' | 'review_required';
  download_url?: string;
  owner_uid?: string;
}

export interface GovernanceByLaw {
  id: number;
  rule: string;
  category: 'independence' | 'open_access' | 'community_grants' | 'transparency';
  is_active: boolean;
  description: string;
}

