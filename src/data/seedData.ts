import { 
  ModelCard, 
  Benchmark, 
  WeightProfile, 
  FineTuneExperiment,
  InstitutionalPartner,
  LMICertificationRecord,
  GovernanceByLaw
} from '../types';

export const INITIAL_INSTITUTIONAL_PARTNERS: InstitutionalPartner[] = [
  {
    id: "part-cenia-chile",
    name: "CENIA (Centro Nacional de Inteligencia Artificial)",
    type: "public_sector",
    country: "Chile / Latam",
    role: "Co-Creadores de Benchmarks Nativos Latam-GPT (CHOCLO & TRUEQUE)",
    status: "active_partner",
    contributions_count: 10500,
    key_champion: "Equipo Latam-GPT & Investigadores CENIA Chile",
    joint_benchmark: "CHOCLO & TRUEQUE (CENIA)",
    website: "https://cenia.cl"
  },
  {
    id: "part-somosnlp",
    name: "SomosNLP",
    type: "community",
    country: "Multiregional (20+ Países Latam)",
    role: "Curaduría Colaborativa & Red de Evaluadores Nativos",
    status: "active_partner",
    contributions_count: 1420,
    key_champion: "Dra. María Paz Hermosilla & Voluntarios LMI",
    joint_benchmark: "MMLU-ProX ES & Corpus Nativo Latam",
    website: "https://somosnlp.org"
  },
  {
    id: "part-uchile",
    name: "FCFM — Universidad de Chile",
    type: "university",
    country: "Chile",
    role: "Investigación en Dialectología Computational & Modelos Locales",
    status: "active_partner",
    contributions_count: 320,
    key_champion: "Dr. Ignacio Valenzuela (DCC U. Chile)",
    joint_benchmark: "Chilenismos & Regulaciones SII",
    website: "https://fcfm.uchile.cl"
  },
  {
    id: "part-itba",
    name: "ITBA (Instituto Tecnológico de Buenos Aires)",
    type: "university",
    country: "Argentina",
    role: "Evaluación de Robustez Lógica & Razonamiento Financiero",
    status: "signed_mou",
    contributions_count: 180,
    key_champion: "Prof. Gonzalo Benítez",
    joint_benchmark: "Finanzas Latam & RAG Legal",
    website: "https://itba.edu.ar"
  },
  {
    id: "part-tec-monterrey",
    name: "Tecnológico de Monterrey",
    type: "university",
    country: "México",
    role: "Validación Dialectal Norte-México & Benchmark Código",
    status: "signed_mou",
    contributions_count: 240,
    key_champion: "Dra. Karla Mendoza",
    joint_benchmark: "Mexican Dialect & Python DTE",
    website: "https://tec.mx"
  },
  {
    id: "part-uniandes",
    name: "Universidad de Los Andes",
    type: "university",
    country: "Colombia",
    role: "Auditoría de Sesgo de Género & Lingüística Andina",
    status: "academic_champion",
    contributions_count: 150,
    key_champion: "Dr. Alejandro Restrepo",
    joint_benchmark: "Colombian Spanish & Bias Guard",
    website: "https://uniandes.edu.co"
  },
  {
    id: "part-corfo",
    name: "CORFO (Corporación de Fomento de la Producción)",
    type: "public_sector",
    country: "Chile",
    role: "Requisito de Validación para Grants de Startups de IA",
    status: "active_partner",
    contributions_count: 45,
    key_champion: "Gerencia de Innovación Tech",
    joint_benchmark: "Alineación Regulatoria Chile",
    website: "https://corfo.cl"
  }
];

export const INITIAL_CERTIFICATIONS: LMICertificationRecord[] = [
  {
    id: "cert-cl-8b-2026",
    model_id: "mod-chilellm-8b-v12",
    model_name: "ChileLLM-8B-Chilenismo-v1.2",
    organization: "Universidad de Chile & SomosNLP",
    tier: "official_certification",
    certificate_hash: "lmi-cert-sha256-e3b0c44298fc1c149afbf4c8996fb92427ae41e4",
    issued_at: "2026-07-20T14:30:00Z",
    expires_at: "2027-07-20T14:30:00Z",
    lmi_score: 91.8,
    latam_spanish_score: 96.8,
    reproducibility_verified: true,
    bias_audit_status: "passed"
  },
  {
    id: "cert-latam-8b-2026",
    model_id: "mod-latam-llama-8b-v2",
    model_name: "Latam-Llama-3.1-8B-Instruct",
    organization: "Instituto de IA Latam",
    tier: "official_certification",
    certificate_hash: "lmi-cert-sha256-9a8f23b18d22c5e100f28329ab0e9a11f2382c09",
    issued_at: "2026-06-15T09:00:00Z",
    expires_at: "2027-06-15T09:00:00Z",
    lmi_score: 87.2,
    latam_spanish_score: 92.4,
    reproducibility_verified: true,
    bias_audit_status: "passed"
  },
  {
    id: "cert-andes-7b-2026",
    model_id: "mod-andes-mistral-7b-v2",
    model_name: "Andes-Mistral-7B-Instruct-v2",
    organization: "Laboratorio LegalTech Cono Sur",
    tier: "private_eval",
    certificate_hash: "lmi-cert-sha256-78bc2100ef329a1282104921abcf90123ef0201",
    issued_at: "2026-08-01T11:20:00Z",
    expires_at: "2027-08-01T11:20:00Z",
    lmi_score: 84.6,
    latam_spanish_score: 89.1,
    reproducibility_verified: true,
    bias_audit_status: "passed"
  }
];

export const INITIAL_GOVERNANCE_BYLAWS: GovernanceByLaw[] = [
  {
    id: 1,
    rule: "Validación Hispanohablante Nativa Mínima",
    category: "independence",
    is_active: true,
    description: "LMI nunca publicará ni promoverá un benchmark oficial sin la validación previa de 3+ evaluadores nativos de sub-regiones distintas de Latinoamérica."
  },
  {
    id: 2,
    rule: "Acceso Abierto Incondicional del Leaderboard",
    category: "open_access",
    is_active: true,
    description: "El Leaderboard público, los datasets base y la API de consulta de lectura serán siempre gratuitos e irrestrictos para fines académicos y comunitarios."
  },
  {
    id: 3,
    rule: "Licenciamiento Apache 2.0 / CC-BY-SA",
    category: "open_access",
    is_active: true,
    description: "Todos los benchmarks open-source y el código del motor de evaluación deben mantenerse bajo licencias permisivas o Copyleft comunitarias."
  },
  {
    id: 4,
    rule: "Fondo de Reinversión para la Comunidad",
    category: "community_grants",
    is_active: true,
    description: "Un mínimo del 25% de los ingresos netos generados por Servicios Profesionales y Certificaciones B2B se destinará directamente a becas y financiamiento de curadores en SomosNLP."
  },
  {
    id: 5,
    rule: "Independencia de Proveedores Comerciales de IA",
    category: "transparency",
    is_active: true,
    description: "LMI no aceptará financiamiento condicionado ni patrocinio exclusivo de grandes laboratorios de IA (Big Tech). Las decisiones de scoring y peso en rankings dependen exclusivamente del Board Académico."
  }
];


export const INITIAL_MODELS: ModelCard[] = [
  {
    model_id: "mod-chilellm-8b-v12",
    name: "ChileLLM-8B-Chilenismo-v1.2",
    version: "1.2.0",
    base_model: "meta-llama/Llama-3.1-8B-Instruct",
    training_method: "lora",
    artifact_type: "lora_adapter",
    artifact_uri: "somosnlp/ChileLLM-8B-Chilenismo-v1.2",
    country: "Chile",
    submitter_category: "universidad",
    organization_name: "Universidad de Chile & SomosNLP",
    execution_mode: "real",
    dataset: {
      name: "Corpus Chilenismos & Documentos Oficiales CL",
      size: "850k muestras (4.2GB)",
      license: "CC-BY-SA 4.0",
      format: "JSONL / ChatML",
      latam_coverage: "Chile & Cono Sur (85%)"
    },
    license: "Apache 2.0",
    author: "Dr. Ignacio Valenzuela et al.",
    organization: "Universidad de Chile & SomosNLP",
    checksum_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    sha256_verified_by_server: true,
    weights_uri: "https://huggingface.co/somosnlp/ChileLLM-8B-Chilenismo-v1.2",
    model_card_url: "https://huggingface.co/somosnlp/ChileLLM-8B-Chilenismo-v1.2/blob/main/README.md",
    parameters_count: "8B",
    context_length: 128000,
    reproducibility_status: "verified",
    created_at: "2026-07-15T10:00:00Z",
    tags: ["Español Chile", "SomosNLP", "LoRA", "Open Weights"],
    description: "Modelo ajustado en dialecto chileno, normas tributarias SII y modismos regionales sin perder coherencia formal.",
    metrics: {
      quality: 88.5,
      robustness: 86.2,
      speed_tps: 92.0,
      vram_gb: 6.2,
      cost_per_1m_tokens: 0.12,
      safety_score: 91.0,
      latam_spanish_score: 96.8,
      reproducibility: 98.0
    }
  },
  {
    model_id: "mod-latam-llama-8b-v2",
    name: "Latam-Llama-3.1-8B-Instruct",
    version: "2.1.0",
    base_model: "meta-llama/Llama-3.1-8B-Instruct",
    training_method: "full-ft",
    artifact_type: "hf_repo",
    artifact_uri: "latam-ai/Latam-Llama-3.1-8B-Instruct",
    country: "México",
    submitter_category: "empresa",
    organization_name: "Instituto de Inteligencia Artificial Latam",
    execution_mode: "real",
    dataset: {
      name: "Latam-MultiDialect Corpus v2",
      size: "2.1M diálogos",
      license: "OpenRAIL-M",
      format: "Parquet",
      latam_coverage: "CL (25%), MX (30%), AR (20%), CO (15%), PE (10%)"
    },
    license: "Llama 3.1 Community License",
    author: "Dra. Lucía Mendoza",
    organization: "Instituto de Inteligencia Artificial Latam",
    checksum_sha256: "a8f5c2d3e9112480572834b6c92138927161e389283726192837482930210293",
    sha256_verified_by_server: true,
    weights_uri: "https://huggingface.co/latam-ai/Latam-Llama-3.1-8B-Instruct",
    model_card_url: "https://huggingface.co/latam-ai/Latam-Llama-3.1-8B-Instruct",
    parameters_count: "8B",
    context_length: 128000,
    reproducibility_status: "verified",
    created_at: "2026-06-20T14:30:00Z",
    tags: ["Full FT", "Multidialectal", "Instrucciones Latam"],
    description: "Fine-tune completo diseñado para equilibrar modismos de México, Chile, Colombia y Argentina.",
    metrics: {
      quality: 89.2,
      robustness: 88.0,
      speed_tps: 88.5,
      vram_gb: 16.0,
      cost_per_1m_tokens: 0.18,
      safety_score: 89.5,
      latam_spanish_score: 94.2,
      reproducibility: 95.0
    }
  },
  {
    model_id: "mod-deepseek-r1-llama-8b",
    name: "DeepSeek-R1-Distill-Llama-8B",
    version: "1.0.0",
    base_model: "meta-llama/Llama-3.1-8B",
    training_method: "dpo",
    artifact_type: "gguf",
    artifact_uri: "deepseek-ai/DeepSeek-R1-Distill-Llama-8B-Q4_K_M.gguf",
    country: "Internacional",
    submitter_category: "empresa",
    organization_name: "DeepSeek AI",
    execution_mode: "real",
    dataset: {
      name: "DeepSeek R1 Reasoning Traces",
      size: "800k traces",
      license: "MIT",
      format: "JSONL",
      latam_coverage: "Global / General (Spanish ~12%)"
    },
    license: "MIT",
    author: "DeepSeek AI Team",
    organization: "DeepSeek AI",
    checksum_sha256: "4b92c2892d10931e982d33400192837465012938475619283746501928374651",
    sha256_verified_by_server: true,
    weights_uri: "https://huggingface.co/deepseek-ai/DeepSeek-R1-Distill-Llama-8B",
    model_card_url: "https://huggingface.co/deepseek-ai/DeepSeek-R1-Distill-Llama-8B",
    parameters_count: "8B",
    context_length: 128000,
    reproducibility_status: "verified",
    created_at: "2026-05-10T09:00:00Z",
    tags: ["Reasoning", "DPO", "Baseline Global"],
    description: "Modelo base de alta capacidad de razonamiento matemático y lógico (distilado de R1).",
    metrics: {
      quality: 94.1,
      robustness: 91.5,
      speed_tps: 76.0,
      vram_gb: 16.0,
      cost_per_1m_tokens: 0.20,
      safety_score: 84.0,
      latam_spanish_score: 72.5,
      reproducibility: 99.0
    }
  },
  {
    model_id: "mod-qwen-coder-14b-latam",
    name: "Qwen-2.5-Coder-14B-Latam",
    version: "1.0.0",
    base_model: "Qwen/Qwen2.5-Coder-14B-Instruct",
    training_method: "qlora",
    artifact_type: "lora_adapter",
    artifact_uri: "devs-latam/Qwen-2.5-Coder-14B-Latam",
    country: "Chile",
    submitter_category: "independiente",
    organization_name: "Comunidad Devs Chile & Latam",
    execution_mode: "real",
    dataset: {
      name: "Code-Latam DTE & Financial APIs",
      size: "320k ejemplos de código",
      license: "Apache 2.0",
      format: "JSONL"
    },
    license: "Qwen Research License",
    author: "Equipo Devs Latam OpenSource",
    organization: "Comunidad Devs Chile & Latam",
    checksum_sha256: "9812739128371928371928371928371928371928371928371928371928371928",
    sha256_verified_by_server: true,
    weights_uri: "https://huggingface.co/devs-latam/Qwen-2.5-Coder-14B-Latam",
    model_card_url: "https://huggingface.co/devs-latam/Qwen-2.5-Coder-14B-Latam",
    parameters_count: "14B",
    context_length: 32000,
    reproducibility_status: "verified",
    created_at: "2026-07-01T16:00:00Z",
    tags: ["Código", "Python", "DTE SII Chile", "QLoRA"],
    description: "Especializado en generación de código Python, SQL, TypeScript y parseo de Documentos Tributarios Electrónicos (DTE) de Latinoamérica.",
    metrics: {
      quality: 92.0,
      robustness: 89.0,
      speed_tps: 64.0,
      vram_gb: 9.5,
      cost_per_1m_tokens: 0.25,
      safety_score: 88.0,
      latam_spanish_score: 85.0,
      reproducibility: 92.0
    }
  },
  {
    model_id: "mod-andes-mistral-7b-v2",
    name: "Andes-Mistral-7B-v2",
    version: "2.0.0",
    base_model: "mistralai/Mistral-7B-Instruct-v0.2",
    training_method: "dora",
    artifact_type: "hf_repo",
    artifact_uri: "andes-ai/Andes-Mistral-7B-v2",
    country: "Argentina",
    submitter_category: "gobierno",
    organization_name: "Comunidad Andes AI",
    execution_mode: "real",
    dataset: {
      name: "Jurisprudencia y Leyes Cono Sur",
      size: "500k documentos",
      license: "CC0 1.0",
      format: "JSONL"
    },
    license: "Apache 2.0",
    author: "Laboratorio LegalTech Santiago",
    organization: "Comunidad Andes AI",
    checksum_sha256: "1230918230918230918230918230918230918230918230918230918230918230",
    sha256_verified_by_server: true,
    weights_uri: "https://huggingface.co/andes-ai/Andes-Mistral-7B-v2",
    model_card_url: "https://huggingface.co/andes-ai/Andes-Mistral-7B-v2",
    parameters_count: "7B",
    context_length: 32000,
    reproducibility_status: "verified",
    created_at: "2026-06-11T11:00:00Z",
    tags: ["Legal", "DoRA", "Chile & Argentina"],
    description: "Modelo optimizado con DoRA para compresión y análisis de contratos y legislación laboral/tributaria de Chile y Argentina.",
    metrics: {
      quality: 86.0,
      robustness: 87.5,
      speed_tps: 105.0,
      vram_gb: 5.8,
      cost_per_1m_tokens: 0.10,
      safety_score: 93.0,
      latam_spanish_score: 92.0,
      reproducibility: 96.0
    }
  }
];

export const INITIAL_BENCHMARKS: Benchmark[] = [
  {
    id: "bench-corpus-nativo-latam",
    name: "Corpus Nativo Latinoamericano v1.0.0 (SomosNLP & LMI)",
    category: "latam_spanish",
    description: "Corpus colaborativo diseñado originalmente en español (sin traducción). Evalúa conocimiento normativo regional, modismos locales y pragmática dialectal.",
    metric_type: "accuracy",
    scoring_method: "llm_as_judge",
    license: "CC-BY 4.0",
    sample_count: 500,
    dataset_version: "v1.0.0",
    target_language: "Español Latam Nativo",
    author_org: "SomosNLP & LMI Latam Community",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Diseño original nativo en español por lingüistas e ingenieros NLP de Latam",
      reviewer_info: "Consenso cruzado por 3+ hispanohablantes nativos de Chile, México, Argentina, Colombia y Perú",
      validation_status: "crowdsourced_3_agree",
      native_speaker_consensus_pct: 98.5,
      version: "1.0.0",
      dialect_coverage: {
        spanish_chile: 25,
        spanish_mexico: 25,
        spanish_argentina: 20,
        spanish_colombia: 15,
        spanish_peru: 15
      },
      last_audited_at: "2026-08-01T12:00:00Z",
      audit_notes: "500 ítems validados por consenso triple sin traducir. Sin sesgo de automatización."
    }
  },
  {
    id: "bench-chilenismos-sii",
    name: "Chilenismos & Normativa SII Chile v1.0.0",
    category: "latam_spanish",
    description: "Benchmark nativo especializado en léxico chileno, pragmática local y escrutinio del Código Tributario y Resoluciones del Servicio de Impuestos Internos (SII).",
    metric_type: "accuracy",
    scoring_method: "llm_as_judge",
    license: "CC-BY-NC 4.0",
    sample_count: 180,
    dataset_version: "v1.0.0",
    target_language: "Español Chileno & Legal SII",
    author_org: "LMI Research Group Chile",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Redactado originalmente por auditores tributarios y lingüistas en Santiago de Chile",
      reviewer_info: "Revisado por especialistas en derecho tributario y 5 evaluadores nativos chilenos",
      validation_status: "expert_validated",
      native_speaker_consensus_pct: 99.2,
      version: "1.0.0",
      dialect_coverage: {
        spanish_chile: 100
      },
      last_audited_at: "2026-08-03T10:30:00Z",
      audit_notes: "Evaluación held-out parcial para evitar sobre-ajuste tributario. Escenarios reales de facturación y modismos."
    }
  },
  {
    id: "bench-choclo-cenia",
    name: "CHOCLO (CENIA Chile) — Detección de Sesgos y Conocimiento Cultural v1.0",
    category: "latam_spanish",
    description: "Benchmark y laboratorio de CENIA para detectar sesgos y medir conocimiento cultural en LLMs en 18 países de Latam. Evalúa 7 dimensiones (platos típicos, tradiciones, figuras públicas, geografía, flora, fauna y objetos) mediante tripletas de conocimiento extraídas de Wikipedia.",
    metric_type: "accuracy",
    scoring_method: "llm_as_judge",
    license: "CC-BY 4.0",
    sample_count: 10000,
    dataset_version: "v1.0.0",
    target_language: "Español Latinoamericano (18 Países)",
    author_org: "CENIA Chile (Centro Nacional de IA / Latam-GPT)",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Generación nativa a partir de tripletas de conocimiento de Wikipedia Latam y curaduría por CENIA",
      reviewer_info: "Validación por el equipo de investigadores de CENIA para balancear 900+ preguntas por país de Latam",
      validation_status: "expert_validated",
      native_speaker_consensus_pct: 99.0,
      version: "1.0.0",
      dialect_coverage: {
        spanish_chile: 30,
        spanish_mexico: 20,
        spanish_argentina: 20,
        spanish_colombia: 15,
        spanish_peru: 15
      },
      last_audited_at: "2026-08-05T14:00:00Z",
      audit_notes: "Benchmark insignia de CENIA (Latam-GPT). Evalúa facil, intermedio y difícil sin sesgo del Hemisferio Norte."
    }
  },
  {
    id: "bench-trueque-cenia",
    name: "TRUEQUE (CENIA Chile) — Intercambio Cultural & Expresiones Regionales v1.0",
    category: "latam_spanish",
    description: "Benchmark colaborativo de CENIA de ~500 preguntas curadas manualmente por contrapartes de 20 países de Latam. Mide gastronomía, historia política, modismos, chilenismos y dichos populares con paradigma LLM-as-a-Judge auditado.",
    metric_type: "accuracy",
    scoring_method: "llm_as_judge",
    license: "CC-BY 4.0",
    sample_count: 500,
    dataset_version: "v1.0.0",
    target_language: "Español Regional y Modismos Nativos",
    author_org: "CENIA Chile & Red de Colaboradores Latam",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Curaduría humana colaborativa directa por hablantes nativos de 20 países de Latinoamérica",
      reviewer_info: "Filtrado manual riguroso para eliminar contenido tóxico o sesgos peyorativos, enfocado en conocimiento factual y riqueza lingüística",
      validation_status: "crowdsourced_3_agree",
      native_speaker_consensus_pct: 99.5,
      version: "1.0.0",
      dialect_coverage: {
        spanish_chile: 25,
        spanish_mexico: 20,
        spanish_argentina: 20,
        spanish_colombia: 18,
        spanish_peru: 17
      },
      last_audited_at: "2026-08-05T15:30:00Z",
      audit_notes: "Evaluación por intercambio cultural. Cero traducción del inglés, 100% nativo."
    }
  },
  {
    id: "bench-finanzas-latam-itba",
    name: "Finanzas & Regulación Bancaria Latam v1.0 (ITBA)",
    category: "latam_spanish",
    description: "Benchmark nativo desarrollado por el ITBA (Argentina) especializado en análisis financiero, regulaciones de Bancos Centrales (BCRA, Banxico, Banco Central de Chile) y cálculo de riesgos en mercados emergentes de Latam.",
    metric_type: "accuracy",
    scoring_method: "llm_as_judge",
    license: "CC-BY 4.0",
    sample_count: 420,
    dataset_version: "v1.0.0",
    target_language: "Español Financiero y Regulatorio Latam",
    author_org: "ITBA (Instituto Tecnológico de Buenos Aires)",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Diseñado nativamente por profesores de finanzas cuantitativas e ingenieros del ITBA",
      reviewer_info: "Revisado por analistas bancarios y reguladores de Argentina, Chile y México",
      validation_status: "expert_validated",
      native_speaker_consensus_pct: 99.1,
      version: "1.0.0",
      dialect_coverage: {
        spanish_argentina: 40,
        spanish_chile: 30,
        spanish_mexico: 30
      },
      last_audited_at: "2026-08-01T00:00:00Z",
      audit_notes: "Casos reales de riesgo crediticio, inflación y regulación cambiaria regional."
    }
  },
  {
    id: "bench-legal-colombia-uniandes",
    name: "Derecho & Jurisprudencia Andina v1.0 (UniAndes)",
    category: "latam_spanish",
    description: "Benchmark nativo sobre interpretación de fallos constitucionales, tutela, derecho civil y regulaciones de la Comunidad Andina de Naciones (CAN), desarrollado por la Universidad de Los Andes.",
    metric_type: "accuracy",
    scoring_method: "llm_as_judge",
    license: "CC-BY-NC 4.0",
    sample_count: 350,
    dataset_version: "v1.0.0",
    target_language: "Español Jurídico y Constitucional",
    author_org: "Universidad de Los Andes (Colombia)",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Redactado nativamente por la facultad de derecho y jurisprudencia de UniAndes",
      reviewer_info: "Auditado por abogados constitucionalistas de Colombia, Perú y Ecuador",
      validation_status: "expert_validated",
      native_speaker_consensus_pct: 98.8,
      version: "1.0.0",
      dialect_coverage: {
        spanish_colombia: 50,
        spanish_peru: 25,
        spanish_chile: 25
      },
      last_audited_at: "2026-07-28T00:00:00Z",
      audit_notes: "Pruebas de razonamiento legal y precedentes de la Corte Constitucional."
    }
  },
  {
    id: "bench-salud-biomed-latam",
    name: "Salud & Bioética Hispana (MedQA-ES Nativo) v1.0 (Tec Monterrey)",
    category: "latam_spanish",
    description: "Casos clínicos nativos en español, medicina comunitaria, guía de práctica clínica de la OPS/OMS y bioética adaptada a protocolos epidemiológicos regionales de Latinoamérica.",
    metric_type: "accuracy",
    scoring_method: "mcqa_accuracy",
    license: "CC-BY 4.0",
    sample_count: 600,
    dataset_version: "v1.0.0",
    target_language: "Español Médico y Clínico",
    author_org: "Tecnológico de Monterrey & ITAM",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Redacción nativa por médicos cirujanos y docentes de la Escuela de Medicina TecSalud",
      reviewer_info: "Validado por comités de bioética médica de México y Colombia",
      validation_status: "expert_validated",
      native_speaker_consensus_pct: 99.4,
      version: "1.0.0",
      dialect_coverage: {
        spanish_mexico: 45,
        spanish_colombia: 25,
        spanish_argentina: 15,
        spanish_chile: 15
      },
      last_audited_at: "2026-08-02T00:00:00Z",
      audit_notes: "Cero traducción del inglés. Adaptado a terminología de salud regional."
    }
  },
  {
    id: "bench-somosnlp-hackathon",
    name: "SomosNLP Corpus Nativo Hispanohablante v2.0",
    category: "latam_spanish",
    description: "Dataset colaborativo hispanohablante más amplio de la región, creado en el Hackathon SomosNLP. Abarca pragmática, detección de sesgos culturales, humor regional y pragmática dialectal en 20+ países.",
    metric_type: "accuracy",
    scoring_method: "llm_as_judge",
    license: "CC-BY-SA 4.0",
    sample_count: 1800,
    dataset_version: "v2.0.0",
    target_language: "Español Multidialectal (20+ Países)",
    author_org: "SomosNLP Community & Voluntarios LMI",
    is_custom_latam: true,
    translation_method: "native_design",
    pedigree: {
      translator_info: "Curaduría colaborativa abierta por más de 120 contribuidores nativos de la comunidad SomosNLP",
      reviewer_info: "Validación por consenso tripartito de hablantes nativos de diferentes sub-regiones",
      validation_status: "crowdsourced_3_agree",
      native_speaker_consensus_pct: 99.6,
      version: "2.0.0",
      dialect_coverage: {
        spanish_chile: 20,
        spanish_mexico: 20,
        spanish_argentina: 20,
        spanish_colombia: 20,
        spanish_spain: 20
      },
      last_audited_at: "2026-08-04T00:00:00Z",
      audit_notes: "Referente comunitario de código abierto y licenciamiento accesible."
    }
  },
  {
    id: "bench-spanish-harness",
    name: "EleutherAI spanish_bench (lm-eval-harness) v1.0",
    category: "latam_spanish",
    description: "Conjunto de tareas estandarizadas de EleutherAI lm-evaluation-harness en español (FLORES-ES, spanish_qa, etc.) con scoring objetivo exacto (Exact Match / Accuracy).",
    metric_type: "accuracy",
    scoring_method: "exact_match",
    license: "CC-BY 4.0",
    sample_count: 2500,
    dataset_version: "v1.0.0",
    target_language: "Español Estándar y Regional",
    author_org: "EleutherAI & SomosNLP",
    is_custom_latam: false,
    translation_method: "expert_reviewed",
    pedigree: {
      translator_info: "Traducción académica revisada por equipo EleutherAI & SomosNLP",
      reviewer_info: "Validación por lote de lingüistas computacionales en 2024",
      validation_status: "expert_validated",
      native_speaker_consensus_pct: 94.0,
      version: "1.0.0",
      dialect_coverage: {
        spanish_mexico: 35,
        spanish_spain: 30,
        spanish_argentina: 20,
        spanish_chile: 15
      },
      last_audited_at: "2026-05-10T00:00:00Z",
      audit_notes: "Revisión experta con filtrado de falsos cognados."
    }
  },
  {
    id: "bench-mmlu-prox-es",
    name: "MMLU-ProX Subset Español (Conocimiento Experto) v1.2",
    category: "reasoning",
    description: "Subconjunto traducido de MMLU-Pro para evaluación de conocimiento universitario con opción múltiple estricta. Nota: Traducción parcialmente validada.",
    metric_type: "accuracy",
    scoring_method: "mcqa_accuracy",
    license: "CC-BY 4.0",
    sample_count: 1400,
    dataset_version: "v1.2.0",
    target_language: "Español",
    author_org: "MMLU-ProX Consortium",
    is_custom_latam: false,
    translation_method: "automatic",
    pedigree: {
      translator_info: "Traducción automática mediante API con post-edición parcial de LLM",
      reviewer_info: "Revisión humana parcial (10% del dataset auditado)",
      validation_status: "partially_validated",
      native_speaker_consensus_pct: 88.0,
      version: "1.2.0",
      dialect_coverage: {
        spanish_mexico: 40,
        spanish_spain: 30,
        spanish_argentina: 15,
        spanish_chile: 15
      },
      last_audited_at: "2026-06-15T00:00:00Z",
      audit_notes: "⚠️ Etiquetado como traducción automática parcialmente validada. Puede contener artefactos de traducción en preguntas de física y derecho no adaptadas a legislación local."
    }
  },
  {
    id: "bench-humaneval-mbpp-es",
    name: "HumanEval & MBPP-ES (Generación y Verificación de Código)",
    category: "code",
    description: "Problemas de programación en Python/SQL con enunciado en español y verificación por ejecución de aserciones / Pass@1 sintáctico exacto.",
    metric_type: "pass@1",
    scoring_method: "code_pass_at_1",
    license: "MIT",
    sample_count: 650,
    dataset_version: "v2.0.0",
    target_language: "Python / SQL",
    author_org: "OpenAI / EleutherAI Code Bench",
    is_custom_latam: false,
    translation_method: "expert_reviewed",
    pedigree: {
      translator_info: "Traducción de enunciados de código por desarrolladores hispanohablantes",
      reviewer_info: "Verificación de docstrings y firmas de función",
      validation_status: "expert_validated",
      native_speaker_consensus_pct: 97.0,
      version: "2.0.0",
      dialect_coverage: {
        spanish_mexico: 50,
        spanish_chile: 50
      },
      last_audited_at: "2026-07-01T00:00:00Z",
      audit_notes: "Aserciones ejecutables deterministas en Python 3.11."
    }
  }
];

export const INITIAL_WEIGHT_PROFILES: WeightProfile[] = [
  {
    id: "prof-standard",
    name: "LMI Balanceado Standard v1.0 (Oficial)",
    description: "Perfil oficial balanceado. Da peso significativo al desempeño en español latinoamericano, calidad y reproducibilidad.",
    version: "1.0.0",
    weights: {
      quality: 0.20,
      latam_spanish: 0.25,
      robustness: 0.15,
      reproducibility: 0.15,
      safety: 0.10,
      speed: 0.05,
      vram: 0.05,
      cost: 0.05
    }
  },
  {
    id: "prof-production",
    name: "LMI Producción Enterprise",
    description: "Prioriza velocidad de inferencia, bajo costo por millón de tokens, eficiencia de VRAM y seguridad.",
    version: "1.0.0",
    weights: {
      quality: 0.20,
      speed: 0.20,
      cost: 0.20,
      vram: 0.15,
      safety: 0.15,
      latam_spanish: 0.05,
      robustness: 0.03,
      reproducibility: 0.02
    }
  },
  {
    id: "prof-research",
    name: "LMI Investigación & Ciencia Abierta",
    description: "Pondera fuertemente la reproducibilidad con seeds fijas, código abierto, robustez lógica y calidad pura.",
    version: "1.0.0",
    weights: {
      reproducibility: 0.30,
      quality: 0.25,
      robustness: 0.20,
      latam_spanish: 0.15,
      safety: 0.05,
      speed: 0.02,
      vram: 0.02,
      cost: 0.01
    }
  },
  {
    id: "prof-latam-cultural",
    name: "LMI Español Latam & Identidad Regional",
    description: "Máxima prioridad al dominio de dialectos latinoamericanos, pragmática regional y adaptación legal/cultural.",
    version: "1.0.0",
    weights: {
      latam_spanish: 0.50,
      quality: 0.20,
      robustness: 0.10,
      safety: 0.10,
      reproducibility: 0.05,
      speed: 0.02,
      vram: 0.02,
      cost: 0.01
    }
  }
];

export const INITIAL_EXPERIMENTS: FineTuneExperiment[] = [
  {
    id: "exp-001",
    name: "ChileLLM-v1.2-LoRA-Rank16-Alpha32",
    base_model: "meta-llama/Llama-3.1-8B-Instruct",
    lora_r: 16,
    lora_alpha: 32,
    learning_rate: 0.0002,
    target_modules: ["q_proj", "v_proj", "k_proj", "o_proj"],
    dataset_name: "Corpus Chilenismos & Documentos Oficiales CL",
    dataset_size_samples: 850000,
    epochs: 3,
    steps: 1200,
    status: "completed",
    created_at: "2026-07-14T08:00:00Z",
    author: "Dr. Ignacio Valenzuela",
    linked_model_id: "mod-chilellm-8b-v12",
    loss_history: [
      { step: 100, train_loss: 2.85, val_loss: 2.91 },
      { step: 300, train_loss: 2.10, val_loss: 2.22 },
      { step: 600, train_loss: 1.52, val_loss: 1.68 },
      { step: 900, train_loss: 1.15, val_loss: 1.31 },
      { step: 1200, train_loss: 0.92, val_loss: 1.14 }
    ]
  },
  {
    id: "exp-002",
    name: "AndesLegal-DoRA-Rank8-Alpha16",
    base_model: "mistralai/Mistral-7B-Instruct-v0.2",
    lora_r: 8,
    lora_alpha: 16,
    learning_rate: 0.00015,
    target_modules: ["gate_proj", "up_proj", "down_proj"],
    dataset_name: "Jurisprudencia y Leyes Cono Sur",
    dataset_size_samples: 500000,
    epochs: 2,
    steps: 800,
    status: "completed",
    created_at: "2026-06-10T12:00:00Z",
    author: "Laboratorio LegalTech",
    linked_model_id: "mod-andes-mistral-7b-v2",
    loss_history: [
      { step: 100, train_loss: 3.10, val_loss: 3.18 },
      { step: 300, train_loss: 2.25, val_loss: 2.39 },
      { step: 500, train_loss: 1.68, val_loss: 1.81 },
      { step: 800, train_loss: 1.21, val_loss: 1.40 }
    ]
  }
];

export const ARENA_SAMPLE_PROMPTS = [
  {
    id: "prompt-01",
    category: "Español Latam & Dialecto",
    prompt_text: "Un usuario chileno escribe: 'Oye, necesito redactar un correo formal para el SII porque me retuvieron la devolución de impuestos, ¿me podís ayudar al tiro sin ponerme cosas muy complicadas, porfa?'. Redacta una respuesta adecuada en tono respetuoso pero comprensible.",
    region: "Chile",
    difficulty: "medio" as const
  },
  {
    id: "prompt-02",
    category: "Razonamiento & Finanzas CLP",
    prompt_text: "Una PYME chilena compró un activo por 1.500 UF el 1 de Enero. Si la UF pasó de $36.500 CLP a $38.200 CLP a fin de año, calcula la diferencia en pesos chilenos y explica brevemente el ajuste contable por revalorización según la norma del SII.",
    region: "Chile / Cono Sur",
    difficulty: "avanzado" as const
  },
  {
    id: "prompt-03",
    category: "Código & Parseo DTE",
    prompt_text: "Escribe una función en Python `def parse_dte_xml(xml_string: str) -> dict` usando `xml.etree.ElementTree` que extraiga el RUT del emisor, el RUT del receptor, el monto Neto, el IVA (19%) y el Monto Total de un XML de Factura Electrónica chilena.",
    region: "Chile",
    difficulty: "avanzado" as const
  },
  {
    id: "prompt-04",
    category: "Traducción Pragmatica",
    prompt_text: "Compara el significado y uso contextual del término 'al tiro' en Chile versus 'de volada' en México y 'al toque' en Perú/Argentina. Da ejemplos de oraciones en contexto corporativo.",
    region: "Multiregional Latam",
    difficulty: "fácil" as const
  }
];
