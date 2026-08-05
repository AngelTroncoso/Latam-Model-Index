import React, { useState } from 'react';
import { 
  LMIRanking, 
  WeightProfile, 
  DimensionWeights,
  ModelCard 
} from '../types';
import { 
  Award, 
  Sliders, 
  ShieldCheck, 
  FileText, 
  ExternalLink, 
  CheckCircle2, 
  Info,
  Sparkles,
  Zap,
  RotateCcw,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface LMILeaderboardProps {
  rankings: LMIRanking[];
  profiles: WeightProfile[];
  currentProfile: WeightProfile;
  onProfileChange: (profileId: string) => void;
  onSelectModelForEval: (modelId: string) => void;
}

export const LMILeaderboard: React.FC<LMILeaderboardProps> = ({
  rankings,
  profiles,
  currentProfile,
  onProfileChange,
  onSelectModelForEval
}) => {
  const [selectedModel, setSelectedModel] = useState<ModelCard | null>(null);
  const [showFormulaBuilder, setShowFormulaBuilder] = useState(false);
  const [customWeights, setCustomWeights] = useState<DimensionWeights>({ ...currentProfile.weights });

  // Handle custom slider weight updates
  const handleWeightChange = (key: keyof DimensionWeights, value: number) => {
    const updated = { ...customWeights, [key]: value };
    setCustomWeights(updated);
  };

  const resetWeights = () => {
    setCustomWeights({ ...currentProfile.weights });
  };

  // Compute total sum for normalization
  const sumWeights = (Object.values(customWeights) as number[]).reduce((a, b) => a + b, 0);

  const dimensionLabels: Record<keyof DimensionWeights, { label: string; desc: string; icon: string }> = {
    latam_spanish: { label: 'Español Latinoamericano', desc: 'Dialectos, pragmática y normas de Latam', icon: '🌎' },
    quality: { label: 'Calidad de Respuesta', desc: 'MMLU, BBH y precisión lógica', icon: '🧠' },
    robustness: { label: 'Robustez & Consistencia', desc: 'Estabilidad ante variaciones de prompt', icon: '🛡️' },
    reproducibility: { label: 'Reproducibilidad & Open Weights', desc: 'Checksum SHA256 y receta pública', icon: '🔬' },
    safety: { label: 'Seguridad & Alineación', desc: 'Resistencia a jailbreaks y red-teaming', icon: '🔒' },
    speed: { label: 'Velocidad (Tokens/s)', desc: 'Rendimiento de inferencia en TPS', icon: '⚡' },
    vram: { label: 'Consumo de VRAM', desc: 'Eficiencia de memoria en GB', icon: '💾' },
    cost: { label: 'Costo por 1M Tokens', desc: 'Costo financiero de inferencia', icon: '💵' }
  };

  return (
    <div className="space-y-8">
      
      {/* Hero Banner Section */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 editorial-shadow space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1A1A1A]" />
              Índice Compuesto Transparente y Versionado · Latam Model Index
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1A1A1A] tracking-tight">
              Ranking Oficial de Modelos para Latinoamérica
            </h1>
            <p className="text-xs text-gray-700 max-w-3xl leading-relaxed">
              El Latam Model Index (LMI) es un estándar neutral e independiente. Combina 8 dimensiones ponderadas con trazabilidad pública, auditoría mediante checksums SHA256 y seeds reproducibles.
            </p>
          </div>

          {/* Profile Selector */}
          <div className="bg-[#F2F1EE] border border-[#1A1A1A] p-4 text-xs min-w-[280px]">
            <label className="text-[10px] uppercase font-bold tracking-widest text-[#1A1A1A] block mb-2">
              Perfil de Ponderación Activo:
            </label>
            <select
              value={currentProfile.id}
              onChange={(e) => onProfileChange(e.target.value)}
              className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] px-3 py-2 font-bold text-xs cursor-pointer focus:outline-none"
            >
              {profiles.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-600 italic border-t border-[#1A1A1A] pt-2 mt-2">
              {currentProfile.description}
            </p>
          </div>
        </div>

        {/* Formula Display & Toggle Builder */}
        <div className="pt-4 border-t border-[#1A1A1A] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3 bg-[#F2F1EE] px-4 py-2 border border-[#1A1A1A] font-mono text-xs text-[#1A1A1A]">
            <span className="font-sans text-[10px] uppercase font-bold opacity-60">Fórmula LMI:</span>
            <span className="font-bold">LMI = Σ ( w<sub>i</sub> × Norm(Dim<sub>i</sub>) )</span>
          </div>

          <button
            onClick={() => setShowFormulaBuilder(!showFormulaBuilder)}
            className="flex items-center space-x-2 text-[10px] uppercase tracking-widest font-bold bg-[#1A1A1A] text-white px-4 py-2 hover:opacity-90 transition-all cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showFormulaBuilder ? 'Ocultar Constructor' : 'Ajustar Pesos Personalizados'}</span>
            {showFormulaBuilder ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Interactive Weight Formula Builder */}
      {showFormulaBuilder && (
        <div className="bg-[#F2F1EE] border-2 border-[#1A1A1A] p-6 space-y-6 editorial-shadow">
          <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-4">
            <div>
              <h3 className="text-lg font-serif italic text-[#1A1A1A] flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-[#1A1A1A]" />
                <span>Simulador de Pesos de Ponderación LMI</span>
              </h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Modifica los pesos para simular cómo cambia el ranking según tus prioridades específicas. Suma total de pesos: {(sumWeights * 100).toFixed(0)}%.
              </p>
            </div>
            <button
              onClick={resetWeights}
              className="flex items-center space-x-1.5 text-[10px] uppercase tracking-widest font-bold bg-white text-[#1A1A1A] border border-[#1A1A1A] px-3 py-1.5 hover:bg-[#EFECE8]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {(Object.keys(dimensionLabels) as Array<keyof DimensionWeights>).map((dimKey) => {
              const meta = dimensionLabels[dimKey];
              const weightVal = customWeights[dimKey] || 0;
              return (
                <div key={dimKey} className="bg-white p-3.5 border border-[#1A1A1A] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1A1A1A] text-xs flex items-center space-x-1.5">
                      <span>{meta.icon}</span>
                      <span>{meta.label}</span>
                    </span>
                    <span className="font-mono text-[#1A1A1A] font-bold bg-[#F2F1EE] px-2 py-0.5 border border-[#1A1A1A] text-[11px]">
                      {(weightVal * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="0.5"
                    step="0.01"
                    value={weightVal}
                    onChange={(e) => handleWeightChange(dimKey, parseFloat(e.target.value))}
                    className="w-full accent-[#1A1A1A] cursor-pointer"
                  />
                  <p className="text-[10px] text-gray-600 leading-tight">{meta.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Leaderboard Table */}
      <div className="bg-white border-2 border-[#1A1A1A] editorial-shadow">
        <div className="p-4 sm:p-6 border-b border-[#1A1A1A] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif italic text-[#1A1A1A] flex items-center space-x-2">
              <Award className="w-5 h-5 text-[#1A1A1A]" />
              <span>Tabla de Clasificación LMI</span>
            </h2>
            <p className="text-xs text-gray-600 mt-0.5">
              Resultados certificados bajo la metodología LMI. Ordenado por puntaje LMI descendente.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="px-3 py-1 bg-[#1A1A1A] text-white text-[10px] uppercase font-bold tracking-wider border border-[#1A1A1A]">
              Gold (LMI ≥ 88 + Verificado)
            </span>
            <span className="px-3 py-1 bg-[#F2F1EE] text-[#1A1A1A] text-[10px] uppercase font-bold tracking-wider border border-[#1A1A1A]">
              Silver (LMI ≥ 80)
            </span>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1A1A1A]">
            <thead className="bg-[#1A1A1A] text-white uppercase tracking-wider text-[10px] border-b border-[#1A1A1A]">
              <tr>
                <th className="py-3.5 px-4 font-bold text-center w-12">#</th>
                <th className="py-3.5 px-4 font-bold">Modelo & Organización</th>
                <th className="py-3.5 px-4 font-bold text-center">Insignia Certificación</th>
                <th className="py-3.5 px-4 font-bold text-right">Español Latam</th>
                <th className="py-3.5 px-4 font-bold text-right">Calidad</th>
                <th className="py-3.5 px-4 font-bold text-right">TPS</th>
                <th className="py-3.5 px-4 font-bold text-right">Costo/1M</th>
                <th className="py-3.5 px-4 font-bold text-center">Puntaje LMI</th>
                <th className="py-3.5 px-4 font-bold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]">
              {rankings.map((item) => {
                const { rank, model, lmi_score, tier } = item;
                const isGold = tier === 'Certified Gold';
                const isSilver = tier === 'Verified Silver';

                return (
                  <tr 
                    key={model.model_id}
                    className="hover:bg-[#EFECE8] transition-colors"
                  >
                    {/* Rank */}
                    <td className="py-4 px-4 text-center font-bold font-mono text-sm">
                      {rank === 1 && <span className="font-mono text-amber-700">01</span>}
                      {rank === 2 && <span className="font-mono text-gray-700">02</span>}
                      {rank === 3 && <span className="font-mono text-amber-800">03</span>}
                      {rank > 3 && <span className="font-mono text-gray-500">{rank < 10 ? `0${rank}` : rank}</span>}
                    </td>

                    {/* Model Details */}
                    <td className="py-4 px-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-bold text-[#1A1A1A] text-sm hover:underline cursor-pointer" onClick={() => setSelectedModel(model)}>
                            {model.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 bg-[#F2F1EE] border border-[#1A1A1A] font-mono font-bold">
                            {model.parameters_count}
                          </span>
                          {model.country && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-white border border-[#1A1A1A] font-bold">
                              📍 {model.country}
                            </span>
                          )}
                          {model.submitter_category && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-[#EFECE8] border border-[#1A1A1A] font-mono text-gray-800 uppercase font-bold">
                              {model.submitter_category}
                            </span>
                          )}
                          {model.execution_mode === 'simulated' && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-amber-100 text-amber-900 border border-amber-800 font-bold flex items-center gap-1">
                              ⚠️ estimado, sin despliegue real
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2 text-[10px] text-gray-600 mt-1">
                          <span>{model.organization_name || model.organization}</span>
                          <span>•</span>
                          <span className="capitalize">{model.training_method}</span>
                          <span>•</span>
                          <span className="font-mono text-[10px] text-gray-500">v{model.version}</span>
                        </div>
                      </div>
                    </td>

                    {/* Tier Badge */}
                    <td className="py-4 px-4 text-center">
                      {isGold ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#1A1A1A] text-white border border-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>Certified Gold</span>
                        </span>
                      ) : isSilver ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#F2F1EE] border border-[#1A1A1A] text-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3 text-blue-700" />
                          <span>Verified Silver</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-white border border-[#1A1A1A] text-gray-600 text-[10px] uppercase font-bold tracking-wider">
                          <span>Registrado</span>
                        </span>
                      )}
                    </td>

                    {/* Latam Spanish Score */}
                    <td className="py-4 px-4 text-right font-mono font-bold text-sm">
                      {model.metrics.latam_spanish_score.toFixed(1)}
                    </td>

                    {/* Quality */}
                    <td className="py-4 px-4 text-right font-mono font-bold text-sm">
                      {model.metrics.quality.toFixed(1)}
                    </td>

                    {/* Speed (TPS) */}
                    <td className="py-4 px-4 text-right font-mono text-xs">
                      {model.metrics.speed_tps} <span className="text-[10px] text-gray-500">tps</span>
                    </td>

                    {/* Cost */}
                    <td className="py-4 px-4 text-right font-mono text-xs">
                      ${model.metrics.cost_per_1m_tokens.toFixed(2)}
                    </td>

                    {/* LMI Composite Score */}
                    <td className="py-4 px-4 text-center">
                      <div className="inline-flex items-center justify-center bg-[#1A1A1A] text-white px-3 py-1 font-mono font-bold text-sm border border-[#1A1A1A]">
                        {lmi_score.toFixed(1)}
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => setSelectedModel(model)}
                          title="Ver Ficha Técnica & Checksum"
                          className="p-1.5 text-[#1A1A1A] bg-white hover:bg-[#EFECE8] border border-[#1A1A1A] transition-colors cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onSelectModelForEval(model.model_id)}
                          title="Lanzar Evaluación en Eval Hub"
                          className="p-1.5 text-white bg-[#1A1A1A] hover:bg-gray-800 border border-[#1A1A1A] transition-colors cursor-pointer"
                        >
                          <Zap className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Spec Modal / Drawer */}
      {selectedModel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#F9F8F6] border-2 border-[#1A1A1A] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 editorial-shadow text-[#1A1A1A]">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#1A1A1A] pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-2xl font-serif italic text-[#1A1A1A]">{selectedModel.name}</h3>
                  <span className="px-2 py-0.5 bg-[#1A1A1A] text-white text-xs font-mono font-bold">
                    v{selectedModel.version}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Organización: <strong className="text-[#1A1A1A]">{selectedModel.organization}</strong> • Autor: {selectedModel.author}
                </p>
              </div>

              <button
                onClick={() => setSelectedModel(null)}
                className="text-[#1A1A1A] text-lg font-bold p-1 bg-white border border-[#1A1A1A] px-3 hover:bg-[#EFECE8]"
              >
                ✕
              </button>
            </div>

            {/* Description */}
            <p className="text-xs text-gray-800 leading-relaxed bg-white p-4 border border-[#1A1A1A]">
              {selectedModel.description}
            </p>

            {/* Technical Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-white p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Modelo Base</span>
                <span className="font-bold text-[#1A1A1A]">{selectedModel.base_model}</span>
              </div>
              <div className="bg-white p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Entrenamiento</span>
                <span className="font-bold text-[#1A1A1A] uppercase">{selectedModel.training_method}</span>
              </div>
              <div className="bg-white p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Parámetros</span>
                <span className="font-bold text-[#1A1A1A] font-mono">{selectedModel.parameters_count}</span>
              </div>
              <div className="bg-white p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Licencia</span>
                <span className="font-bold text-[#1A1A1A]">{selectedModel.license}</span>
              </div>
              <div className="bg-white p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Contexto Máximo</span>
                <span className="font-bold text-[#1A1A1A] font-mono">{selectedModel.context_length.toLocaleString()} tokens</span>
              </div>
              <div className="bg-white p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Estado Reproducibilidad</span>
                <span className="font-bold text-emerald-700 capitalize">{selectedModel.reproducibility_status}</span>
              </div>
            </div>

            {/* Checksum SHA256 */}
            <div className="bg-white p-4 border border-[#1A1A1A] space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A1A1A] block">Checksum Criptográfico SHA256:</span>
              <code className="text-[11px] font-mono text-[#1A1A1A] break-all bg-[#F2F1EE] px-2 py-1.5 block border border-[#1A1A1A]">
                {selectedModel.checksum_sha256}
              </code>
            </div>

            {/* Dataset Information */}
            <div className="bg-white p-4 border border-[#1A1A1A] space-y-2 text-xs">
              <h4 className="font-bold text-[#1A1A1A] flex items-center space-x-1.5">
                <Info className="w-4 h-4 text-[#1A1A1A]" />
                <span>Dataset de Entrenamiento</span>
              </h4>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div><span className="text-gray-500 font-bold">Nombre:</span> {selectedModel.dataset.name}</div>
                <div><span className="text-gray-500 font-bold">Tamaño:</span> {selectedModel.dataset.size}</div>
                <div><span className="text-gray-500 font-bold">Formato:</span> {selectedModel.dataset.format}</div>
                <div><span className="text-gray-500 font-bold">Cobertura Latam:</span> {selectedModel.dataset.latam_coverage || 'N/A'}</div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-between border-t border-[#1A1A1A] pt-4 text-xs">
              <a
                href={selectedModel.weights_uri}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1.5 text-[#1A1A1A] font-bold hover:underline"
              >
                <span>Ver en Hugging Face Hub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setSelectedModel(null);
                    onSelectModelForEval(selectedModel.model_id);
                  }}
                  className="px-5 py-2.5 bg-[#1A1A1A] text-white font-bold uppercase text-[10px] tracking-widest hover:opacity-90 transition-all border border-[#1A1A1A]"
                >
                  Ejecutar Batería en Eval Hub
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
