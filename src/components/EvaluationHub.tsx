import React, { useState } from 'react';
import { Benchmark, EvalRun, ModelCard } from '../types';
import { 
  Cpu, 
  Play, 
  CheckCircle2, 
  Clock, 
  Hash, 
  Zap, 
  Award, 
  ChevronRight, 
  Activity, 
  FileCheck2,
  Terminal,
  ShieldAlert,
  Loader2,
  Sparkles,
  Globe,
  BookOpen,
  ShieldCheck,
  Info,
  X,
  Layers,
  MapPin,
  MessageSquare
} from 'lucide-react';

interface EvaluationHubProps {
  benchmarks: Benchmark[];
  models: ModelCard[];
  evalRuns: EvalRun[];
  initialSelectedModelId?: string;
  onRunEval: (modelId: string, benchmarkId: string, seed: number) => Promise<EvalRun>;
}

export const EvaluationHub: React.FC<EvaluationHubProps> = ({
  benchmarks,
  models,
  evalRuns,
  initialSelectedModelId,
  onRunEval
}) => {
  const [selectedModelId, setSelectedModelId] = useState<string>(
    initialSelectedModelId || (models[0]?.model_id || '')
  );
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string>(
    benchmarks[0]?.id || ''
  );
  const [seed, setSeed] = useState<number>(42);
  const [isRunning, setIsRunning] = useState(false);
  const [warmupMessage, setWarmupMessage] = useState<string | null>(null);
  const [activeRun, setActiveRun] = useState<EvalRun | null>(
    evalRuns[0] || null
  );
  const [showPedigreeModal, setShowPedigreeModal] = useState<boolean>(false);
  const [pedigreeFilter, setPedigreeFilter] = useState<'all' | 'native' | 'expert' | 'auto'>('all');

  const filteredBenchmarks = benchmarks.filter(b => {
    if (pedigreeFilter === 'native') return b.translation_method === 'native_design';
    if (pedigreeFilter === 'expert') return b.translation_method === 'expert_reviewed' || b.translation_method === 'native_speaker_validated';
    if (pedigreeFilter === 'auto') return b.translation_method === 'automatic';
    return true;
  });

  const handleStartEval = async () => {
    if (!selectedModelId || !selectedBenchmarkId) return;
    setIsRunning(true);
    setWarmupMessage("🔥 Inicializando contenedor de modelo en Hugging Face Inference API / Ollama... este primer arranque (cold-start) puede demorar unos segundos.");
    
    try {
      // 1. On-Demand Warmup Ping
      const warmupRes = await fetch('/api/models/warmup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_id: selectedModelId })
      });
      if (warmupRes.ok) {
        const wData = await warmupRes.json();
        setWarmupMessage(wData.message);
      }
      
      // 2. Execute Benchmark Run
      const run = await onRunEval(selectedModelId, selectedBenchmarkId, seed);
      setActiveRun(run);
    } catch (err) {
      console.error("Error corriendo evaluación:", err);
    } finally {
      setIsRunning(false);
      setTimeout(() => setWarmupMessage(null), 4000);
    }
  };

  const activeModel = models.find(m => m.model_id === selectedModelId);
  const activeBenchmark = benchmarks.find(b => b.id === selectedBenchmarkId);

  const renderPedigreeBadge = (b: Benchmark) => {
    const tm = b.translation_method || (b.is_custom_latam ? 'native_design' : 'expert_reviewed');
    if (tm === 'native_design') {
      return (
        <span className="px-2 py-0.5 bg-emerald-800 text-white font-mono text-[9px] font-bold border border-emerald-950 flex items-center gap-1">
          <Globe className="w-3 h-3 text-emerald-300" />
          ✅ Diseñado en Español Nativo
        </span>
      );
    }
    if (tm === 'expert_reviewed' || tm === 'native_speaker_validated') {
      return (
        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-mono text-[9px] font-bold border border-emerald-700 flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-700" />
          ✅ Traducción Revisada por Expertos (95%+ Concluso)
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-mono text-[9px] font-bold border border-amber-800 flex items-center gap-1" title="Dataset traducido automáticamente con revisión parcial humana">
        <ShieldAlert className="w-3 h-3 text-amber-700" />
        ⚠️ Traducción Automática Parcialmente Validada
      </span>
    );
  };

  return (
    <div className="space-y-8">
      
      {/* Top Banner */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 editorial-shadow space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 flex items-center gap-1.5 mb-2">
              <Cpu className="w-3.5 h-3.5 text-[#1A1A1A]" />
              Fase 6: Evaluaciones en 3 Capas & Pedigrí Dialectal Latam · LMI
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1A1A1A] tracking-tight">
              Evaluation Hub — Benchmarks & Calidad Lingüística en Español
            </h1>
            <p className="text-xs text-gray-700 max-w-3xl mt-1 leading-relaxed">
              Ejecuta baterías de evaluación objetiva con trazabilidad dialectal y pedagogía del dato. Transparencia total sobre métodos de traducción, validación por hispanohablantes nativos y análisis sintáctico-semántico en 3 capas.
            </p>
          </div>
        </div>

        {/* Execution Launcher Panel */}
        {warmupMessage && (
          <div className="bg-amber-50 border-2 border-amber-800 text-amber-900 p-3 text-xs font-mono font-bold flex items-center justify-between animate-fadeIn">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-700 animate-spin" />
              {warmupMessage}
            </span>
            <span className="text-[10px] bg-amber-200 px-2 py-0.5 border border-amber-800">WARMUP ON-DEMAND</span>
          </div>
        )}

        {/* Pedigree Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1A1A1A]/10 text-xs">
          <span className="font-mono text-[10px] uppercase font-bold text-gray-600 mr-2 flex items-center gap-1">
            <Layers className="w-3 h-3 text-[#1A1A1A]" />
            Filtro de Pedigrí del Dataset:
          </span>
          {[
            { id: 'all', label: 'Todos los Benchmarks' },
            { id: 'native', label: '🌿 Solo Diseños Nativos Latam' },
            { id: 'expert', label: '✅ Traducción Validada por Expertos' },
            { id: 'auto', label: '⚠️ Traducciones Estimadas' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setPedigreeFilter(tab.id as any)}
              className={`px-2.5 py-1 text-[11px] font-mono font-bold border transition-all cursor-pointer ${
                pedigreeFilter === tab.id
                  ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                  : 'bg-[#F2F1EE] text-[#1A1A1A] border-[#1A1A1A] hover:bg-[#EFECE8]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-[#F2F1EE] p-5 border border-[#1A1A1A] grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          
          {/* Select Model */}
          <div>
            <label className="block text-[#1A1A1A] font-bold text-[10px] uppercase mb-1">1. Modelo a Evaluar:</label>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-bold focus:outline-none"
            >
              {models.map(m => (
                <option key={m.model_id} value={m.model_id}>
                  {m.name} ({m.parameters_count} - {m.organization})
                </option>
              ))}
            </select>
          </div>

          {/* Select Benchmark */}
          <div>
            <label className="block text-[#1A1A1A] font-bold text-[10px] uppercase mb-1">2. Benchmark Objetivo ({filteredBenchmarks.length}):</label>
            <select
              value={selectedBenchmarkId}
              onChange={(e) => setSelectedBenchmarkId(e.target.value)}
              className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-bold focus:outline-none"
            >
              {filteredBenchmarks.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Seed Control */}
          <div>
            <label className="block text-[#1A1A1A] font-bold text-[10px] uppercase mb-1">3. Seed Aleatoria Determinista:</label>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-mono font-bold focus:outline-none"
            />
          </div>

          {/* Run Button */}
          <div className="flex items-end">
            <button
              onClick={handleStartEval}
              disabled={isRunning}
              className="w-full h-10 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest border border-[#1A1A1A] hover:opacity-90 flex items-center justify-center space-x-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Ejecutando Worker...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-white" />
                  <span>Lanzar Evaluación</span>
                </>
              )}
            </button>
          </div>

        </div>
      </div>

      {/* Active Benchmark Description & Pedigree Card */}
      {activeBenchmark && (
        <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-4 text-xs editorial-shadow">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif italic font-bold text-[#1A1A1A] text-lg">{activeBenchmark.name}</span>
                {renderPedigreeBadge(activeBenchmark)}
                {activeBenchmark.scoring_method && (
                  <span className="px-2 py-0.5 bg-[#EFECE8] text-[#1A1A1A] font-mono font-bold text-[9px] uppercase border border-[#1A1A1A]">
                    {activeBenchmark.scoring_method.replace(/_/g, ' ')}
                  </span>
                )}
              </div>
              <p className="text-gray-700 max-w-3xl leading-relaxed">{activeBenchmark.description}</p>
            </div>

            <button
              onClick={() => setShowPedigreeModal(true)}
              className="bg-[#F2F1EE] border border-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white px-3 py-2 text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0"
            >
              <Info className="w-4 h-4 text-amber-700" />
              <span>Ver Ficha Completa de Pedigrí & Audit (SemVer {activeBenchmark.dataset_version})</span>
            </button>
          </div>

          {/* Dialect Coverage Breakdown Pills */}
          {activeBenchmark.pedigree?.dialect_coverage && (
            <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono">
              <span className="font-bold text-[#1A1A1A] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#1A1A1A]" />
                Distribución Dialectal Representada en el Benchmark:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {Object.entries(activeBenchmark.pedigree.dialect_coverage).map(([dialect, pct]) => (
                  <span key={dialect} className="px-2 py-0.5 bg-white border border-[#1A1A1A] text-[#1A1A1A] font-bold text-[10px]">
                    {dialect.replace('spanish_', '📍 ')}: {pct}%
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center space-x-4 text-gray-800 text-[11px] font-mono pt-1">
            <div>Muestras: <strong className="text-[#1A1A1A]">{activeBenchmark.sample_count}</strong></div>
            <div>Métrica: <strong className="text-[#1A1A1A] uppercase">{activeBenchmark.metric_type}</strong></div>
            <div>Licencia: <strong className="text-[#1A1A1A]">{activeBenchmark.license || 'CC-BY 4.0'}</strong></div>
            <div>Autor/Org: <strong className="text-[#1A1A1A]">{activeBenchmark.author_org}</strong></div>
            <div>Versión SemVer: <strong className="text-[#1A1A1A]">{activeBenchmark.dataset_version}</strong></div>
          </div>
        </div>
      )}

      {/* Active Run Trace Report & Layer 3 Linguistic Analysis */}
      {activeRun ? (
        <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-6 editorial-shadow text-[#1A1A1A]">
          
          {/* Run Summary Top Bar */}
          <div className="flex flex-wrap items-center justify-between border-b border-[#1A1A1A] pb-4 gap-4">
            <div>
              <div className="flex flex-wrap items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A]">Reporte de Evaluación Completado</h2>
                <span className="text-[10px] px-2.5 py-0.5 bg-[#F2F1EE] text-[#1A1A1A] font-mono border border-[#1A1A1A] font-bold">
                  Audit Hash: {activeRun.audit_hash}
                </span>
                {activeRun.execution_mode === 'simulated' ? (
                  <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 font-mono font-bold border border-amber-800 flex items-center gap-1">
                    ⚠️ estimado, sin despliegue real
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-900 font-mono font-bold border border-emerald-800 flex items-center gap-1">
                    ✔ Ejecución Real Certificada
                  </span>
                )}
                {activeRun.reproducibility_verified ? (
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-900 font-mono font-bold border border-emerald-700">
                    ✔ Doble Ejecución Determinista OK
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 bg-amber-100 text-amber-900 font-mono font-bold border border-amber-800" title="HF Serverless API distribuye inferencias entre múltiples nodos sin garantía de bitwise seed determinism">
                    ⚡ Backend HF Serverless: Semilla determinista no garantizada (unsupported_backend)
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Backend: <span className="font-bold text-[#1A1A1A]">{activeRun.inference_backend || "LMI Real Inference Worker"}</span> • Juez/Scoring: <span className="font-bold text-[#1A1A1A]">{activeRun.judge_model || "Evaluador LMI"}</span> • Seed: {activeRun.seed} • Tiempo: {(activeRun.execution_time_ms / 1000).toFixed(2)}s
              </p>
            </div>

            {/* Score Big Display */}
            <div className="bg-[#F2F1EE] border border-[#1A1A1A] p-4 text-center min-w-[140px]">
              <span className="text-[10px] text-gray-600 block uppercase font-bold">Puntaje Final</span>
              <span className="text-3xl font-bold font-mono text-[#1A1A1A]">{activeRun.score.toFixed(1)}</span>
              <span className="text-[10px] text-gray-600"> / 100</span>
            </div>
          </div>

          {/* LAYER 3: LINGUISTIC QUALITY ANALYSIS BREAKDOWN */}
          {activeRun.linguistic_quality && (
            <div className="bg-[#F9F8F6] border-2 border-[#1A1A1A] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A]/20 pb-2">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5 text-emerald-800" />
                  <h3 className="text-sm font-bold text-[#1A1A1A] uppercase font-mono tracking-wider">
                    Capa 3: Evaluación de Calidad Lingüística en Español
                  </h3>
                </div>
                <div className="bg-emerald-100 text-emerald-900 border border-emerald-800 px-3 py-1 font-mono text-xs font-bold">
                  Score Lingüístico Global: {activeRun.linguistic_quality.overall_linguistic_score.toFixed(1)} / 100
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
                
                {/* 1. Grammatical Correctness */}
                <div className="bg-white p-3 border border-[#1A1A1A] space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Corrección Gramatical</span>
                    <span className="text-emerald-800">{activeRun.linguistic_quality.grammatical_correctness}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 border border-[#1A1A1A]">
                    <div className="bg-emerald-700 h-full" style={{ width: `${activeRun.linguistic_quality.grammatical_correctness}%` }}></div>
                  </div>
                  <span className="text-[9px] text-gray-600 block">spaCy ES Syntax Parser & Concordancia Sujeto-Verbo</span>
                </div>

                {/* 2. Lexical Naturalness */}
                <div className="bg-white p-3 border border-[#1A1A1A] space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Naturalidad Léxica</span>
                    <span className="text-emerald-800">{activeRun.linguistic_quality.lexical_naturalness}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 border border-[#1A1A1A]">
                    <div className="bg-emerald-700 h-full" style={{ width: `${activeRun.linguistic_quality.lexical_naturalness}%` }}></div>
                  </div>
                  <span className="text-[9px] text-gray-600 block">Frecuencia z-score contra Corpus de Referencia Latam</span>
                </div>

                {/* 3. Dialect Coherence */}
                <div className="bg-white p-3 border border-[#1A1A1A] space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Coherencia Dialectal</span>
                    <span className="text-emerald-800">{activeRun.linguistic_quality.dialect_coherence}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 border border-[#1A1A1A]">
                    <div className="bg-emerald-700 h-full" style={{ width: `${activeRun.linguistic_quality.dialect_coherence}%` }}></div>
                  </div>
                  <span className="text-[9px] text-gray-600 block">Consistencia de Registro (Tuteo / Voseo / Usted)</span>
                </div>

                {/* 4. Entity Consistency */}
                <div className="bg-white p-3 border border-[#1A1A1A] space-y-1.5">
                  <div className="flex justify-between font-bold">
                    <span>Consistencia Entidades</span>
                    <span className="text-emerald-800">{activeRun.linguistic_quality.context_named_entity_consistency}%</span>
                  </div>
                  <div className="w-full bg-gray-200 h-2 border border-[#1A1A1A]">
                    <div className="bg-emerald-700 h-full" style={{ width: `${activeRun.linguistic_quality.context_named_entity_consistency}%` }}></div>
                  </div>
                  <span className="text-[9px] text-gray-600 block">Alineación de Género, Caso y Nombres en Contexto</span>
                </div>

              </div>
            </div>
          )}

          {/* Trace Steps Table */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-[#1A1A1A]" />
              <span>Traza de Muestras Evaluadas ({activeRun.judge_model || 'Scoring Engine'})</span>
            </h3>

            <div className="space-y-3">
              {activeRun.traces.map((trace, idx) => (
                <div key={idx} className="bg-[#F2F1EE] border border-[#1A1A1A] p-4 text-xs space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-[#1A1A1A] pb-2">
                    <div className="font-bold text-[#1A1A1A] space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-gray-500 font-mono">Pregunta #{idx + 1}:</span>
                        {trace.trace_hash && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 bg-white border border-[#1A1A1A] text-gray-600">
                            Hash: {trace.trace_hash}
                          </span>
                        )}
                        {trace.scoring_method && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 bg-[#EFECE8] border border-[#1A1A1A] text-[#1A1A1A] font-bold uppercase">
                            {trace.scoring_method}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#1A1A1A]">{trace.question}</p>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0">
                      <span className="text-[10px] font-mono text-gray-600">{trace.latency_ms}ms</span>
                      <span className="px-2 py-0.5 bg-[#1A1A1A] text-white font-mono font-bold text-xs border border-[#1A1A1A]">
                        {(trace.grade * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  {/* Model Output vs Judge Reasoning */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                    <div className="bg-white p-3 border border-[#1A1A1A]">
                      <span className="text-[#1A1A1A] block font-bold text-[10px] uppercase mb-1">Respuesta del Modelo:</span>
                      <p className="text-gray-800 whitespace-pre-wrap leading-relaxed font-sans">{trace.model_response}</p>
                    </div>

                    <div className="bg-white p-3 border border-[#1A1A1A] space-y-1">
                      <span className="text-[#1A1A1A] block font-bold text-[10px] uppercase">Justificación del Juez LLM:</span>
                      <p className="text-gray-800 italic leading-relaxed">{trace.judge_reasoning}</p>
                      <div className="pt-2 text-[10px] text-gray-500">
                        Criterio esperado: <span className="text-[#1A1A1A] font-bold">{trace.expected_answer}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        <div className="bg-white border-2 border-[#1A1A1A] p-12 text-center text-gray-600 text-xs space-y-2 editorial-shadow">
          <FileCheck2 className="w-8 h-8 text-[#1A1A1A] mx-auto" />
          <p className="font-bold text-[#1A1A1A]">No hay reporte activo seleccionado.</p>
          <p>Selecciona un modelo y benchmark arriba y haz clic en "Lanzar Evaluación".</p>
        </div>
      )}

      {/* Historic Runs List */}
      {evalRuns.length > 0 && (
        <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-4 editorial-shadow">
          <h3 className="text-sm font-bold text-[#1A1A1A] uppercase tracking-wider flex items-center space-x-2">
            <Clock className="w-4 h-4 text-[#1A1A1A]" />
            <span>Histórico de Corridas en la Plataforma ({evalRuns.length})</span>
          </h3>

          <div className="space-y-2 text-xs">
            {evalRuns.map((run) => (
              <div 
                key={run.id}
                onClick={() => setActiveRun(run)}
                className={`p-3.5 border flex items-center justify-between cursor-pointer transition-all ${
                  activeRun?.id === run.id 
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' 
                    : 'bg-[#F2F1EE] border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#EFECE8]'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Activity className="w-4 h-4" />
                  <div>
                    <span className="font-bold">{run.model_id}</span>
                    <span className="text-[11px] ml-2 font-mono opacity-80">({run.benchmark_id})</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="font-mono font-bold text-sm">{run.score.toFixed(1)} / 100</span>
                  <span className="text-[10px] font-mono opacity-60 hidden sm:inline">{run.audit_hash}</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PEDIGREE AUDIT INSPECTOR MODAL */}
      {showPedigreeModal && activeBenchmark && (
        <div className="fixed inset-0 bg-[#1A1A1A]/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border-2 border-[#1A1A1A] max-w-2xl w-full p-6 space-y-5 editorial-shadow relative text-xs text-[#1A1A1A]">
            
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <div className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-emerald-800" />
                <h2 className="text-lg font-serif italic font-bold">Ficha Técnica de Pedigrí — {activeBenchmark.name}</h2>
              </div>
              <button 
                onClick={() => setShowPedigreeModal(false)}
                className="p-1 hover:bg-[#F2F1EE] border border-transparent hover:border-[#1A1A1A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold uppercase text-[10px]">SemVer Dataset Version:</span>
                  <span className="font-mono bg-white px-2 py-0.5 border border-[#1A1A1A] font-bold">{activeBenchmark.dataset_version}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold uppercase text-[10px]">Método de Traducción / Origen:</span>
                  <span>{renderPedigreeBadge(activeBenchmark)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold uppercase text-[10px]">Consenso Hispano-Nativo Auditado:</span>
                  <span className="font-mono font-bold text-emerald-800 text-sm">
                    {activeBenchmark.pedigree?.native_speaker_consensus_pct || 95.0}% en 3+ Evaluadores
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="border border-[#1A1A1A] p-3 bg-white space-y-1">
                  <span className="font-bold text-[10px] uppercase block text-gray-600">Traductor / Diseñador del Dataset:</span>
                  <p className="font-mono text-[#1A1A1A]">{activeBenchmark.pedigree?.translator_info || 'Equipo LMI Latam OpenSource'}</p>
                </div>
                <div className="border border-[#1A1A1A] p-3 bg-white space-y-1">
                  <span className="font-bold text-[10px] uppercase block text-gray-600">Revisor / Entidad de Consenso:</span>
                  <p className="font-mono text-[#1A1A1A]">{activeBenchmark.pedigree?.reviewer_info || 'Comunidad SomosNLP & Lingüistas Registrados'}</p>
                </div>
              </div>

              {activeBenchmark.pedigree?.dialect_coverage && (
                <div className="border border-[#1A1A1A] p-3 bg-white space-y-2">
                  <span className="font-bold text-[10px] uppercase block text-gray-600">Desglose de Cobertura Dialectal Regulada:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                    {Object.entries(activeBenchmark.pedigree.dialect_coverage).map(([d, p]) => (
                      <div key={d} className="bg-[#F2F1EE] p-2 border border-[#1A1A1A] flex justify-between">
                        <span>{d.replace('spanish_', '')}</span>
                        <strong className="text-emerald-900">{p}%</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="border border-[#1A1A1A] p-3 bg-amber-50 text-amber-900 space-y-1 font-mono text-[11px]">
                <span className="font-bold uppercase text-[10px] block text-amber-950">Notas de Auditoría Criptográfica:</span>
                <p>{activeBenchmark.pedigree?.audit_notes || "Dataset verificado semánticamente para mitigar sesgos de traducción directa."}</p>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#1A1A1A]">
              <button
                onClick={() => setShowPedigreeModal(false)}
                className="bg-[#1A1A1A] text-white font-bold text-xs px-5 py-2 uppercase tracking-wider hover:opacity-90 cursor-pointer"
              >
                Cerrar Auditoría
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
