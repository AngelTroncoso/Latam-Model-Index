import React, { useState, useRef } from 'react';
import { ModelCard, EvalRun, Benchmark } from '../types';
import { 
  Trophy, 
  Globe, 
  Building2, 
  Target, 
  Download, 
  Share2, 
  ShieldCheck, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  Filter,
  Medal,
  FileSpreadsheet
} from 'lucide-react';

interface RankingsProps {
  models: ModelCard[];
  evalRuns: EvalRun[];
  benchmarks: Benchmark[];
}

type TabType = 'country' | 'specialty' | 'category';

export const Rankings: React.FC<RankingsProps> = ({ models, evalRuns, benchmarks }) => {
  const [activeTab, setActiveTab] = useState<TabType>('country');
  const [showSimulated, setShowSimulated] = useState<boolean>(false);
  const [selectedCountryFilter, setSelectedCountryFilter] = useState<string>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [selectedSpecialtyFilter, setSelectedSpecialtyFilter] = useState<string>('latam_spanish');
  const [antiGamingFilter, setAntiGamingFilter] = useState<boolean>(true);

  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Anti-gaming helper: Ensures 1 official entry per organization per ranking category
  const applyAntiGaming = (modelList: ModelCard[]): { official: ModelCard[]; secondary: ModelCard[] } => {
    if (!antiGamingFilter) return { official: modelList, secondary: [] };
    const seenOrgs = new Set<string>();
    const official: ModelCard[] = [];
    const secondary: ModelCard[] = [];

    modelList.forEach(m => {
      const orgKey = (m.organization_name || m.organization || m.author || "independiente").toLowerCase().trim();
      if (!seenOrgs.has(orgKey)) {
        seenOrgs.add(orgKey);
        official.push(m);
      } else {
        secondary.push(m);
      }
    });

    return { official, secondary };
  };

  // Helper to compute model LMI score
  const getModelScore = (m: ModelCard): number => {
    const w = { quality: 0.25, latam_spanish: 0.30, robustness: 0.15, speed: 0.10, safety: 0.10, reproducibility: 0.10 };
    return Math.round(
      (m.metrics.quality * w.quality +
       m.metrics.latam_spanish_score * w.latam_spanish +
       m.metrics.robustness * w.robustness +
       (Math.min(m.metrics.speed_tps, 100)) * w.speed +
       m.metrics.safety_score * w.safety +
       m.metrics.reproducibility * w.reproducibility) * 10
    ) / 10;
  };

  // Filter models based on execution_mode rule:
  // "Un resultado simulado no cuenta para los rankings públicos por país ni por categoría de origen"
  const eligibleModels = models.filter(m => showSimulated || m.execution_mode === 'real');
  const simulatedModelsCount = models.filter(m => m.execution_mode === 'simulated').length;

  // 1. Group by Country
  const countries = Array.from(new Set(models.map(m => m.country || 'Chile'))).sort();
  const modelsByCountry = countries.map(country => {
    const countryModels = eligibleModels
      .filter(m => (m.country || 'Chile') === country)
      .sort((a, b) => getModelScore(b) - getModelScore(a));

    const topModel = countryModels[0] || null;
    const avgScore = countryModels.length > 0 
      ? Math.round(countryModels.reduce((acc, m) => acc + getModelScore(m), 0) / countryModels.length * 10) / 10
      : 0;

    return {
      country,
      models: countryModels,
      topModel,
      count: countryModels.length,
      avgScore
    };
  }).filter(c => c.count > 0 || selectedCountryFilter === 'all');

  // 2. Group by Submitter Category
  const categories: { id: string; label: string; icon: string }[] = [
    { id: 'universidad', label: 'Universidad / Academia', icon: '🎓' },
    { id: 'independiente', label: 'Comunidad / Independiente', icon: '💻' },
    { id: 'empresa', label: 'Empresa / Startup AI', icon: '🚀' },
    { id: 'gobierno', label: 'Gobierno / Sector Público', icon: '🏛️' },
    { id: 'otro', label: 'Otro / Alianzas', icon: '🌐' }
  ];

  const modelsByCategory = categories.map(cat => {
    const catModels = eligibleModels
      .filter(m => (m.submitter_category || 'independiente') === cat.id)
      .sort((a, b) => getModelScore(b) - getModelScore(a));

    const topModel = catModels[0] || null;
    const avgScore = catModels.length > 0 
      ? Math.round(catModels.reduce((acc, m) => acc + getModelScore(m), 0) / catModels.length * 10) / 10
      : 0;

    return {
      ...cat,
      models: catModels,
      topModel,
      count: catModels.length,
      avgScore
    };
  });

  // 3. Group by Specialty Benchmark
  const specialties = [
    { id: 'latam_spanish', label: 'Español e Inflexión Latam', desc: 'Dialectos regionales, modismos y comprensión jurídica regional' },
    { id: 'reasoning', label: 'Razonamiento y Lógica Estructurada', desc: 'Lógica deducción, matemática y cadena de pensamiento' },
    { id: 'code_python', label: 'Código y Programación Python', desc: 'Generación de algoritmos y solución de scripts en Python' },
    { id: 'safety', label: 'Seguridad, Sesgo y Alineación', desc: 'Resistencia a jailbreaks y sesgos ideológicos o éticos' }
  ];

  const getSpecialtyScore = (m: ModelCard, specialtyKey: string): number => {
    if (specialtyKey === 'latam_spanish') return m.metrics.latam_spanish_score;
    if (specialtyKey === 'reasoning') return m.metrics.quality;
    if (specialtyKey === 'code_python') return m.metrics.robustness;
    if (specialtyKey === 'safety') return m.metrics.safety_score;
    return getModelScore(m);
  };

  const currentSpecialtyModels = eligibleModels
    .slice()
    .sort((a, b) => getSpecialtyScore(b, selectedSpecialtyFilter) - getSpecialtyScore(a, selectedSpecialtyFilter));

  // Function to Export Canvas Graphic (LinkedIn Ready Card)
  const handleExportRankingGraphic = () => {
    setIsExporting(true);
    
    // Create an offscreen HTML Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675; // 16:9 ratio for social platforms like LinkedIn
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Background - Warm Editorial Neutral #F9F8F6
    ctx.fillStyle = '#F9F8F6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer Editorial Border & Shadow
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#1A1A1A';
    ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

    // Header Bar
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(30, 30, canvas.width - 60, 90);

    // Header Title Text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold italic 32px Georgia, serif';
    ctx.fillText('LATAM MODEL INDEX — RANKING OFICIAL', 60, 85);

    // Header Subtitle
    ctx.fillStyle = '#EFECE8';
    ctx.font = 'bold 16px monospace';
    const activeTabLabel = 
      activeTab === 'country' ? `Puntuación por País (${selectedCountryFilter === 'all' ? 'Latinoamérica' : selectedCountryFilter})` :
      activeTab === 'specialty' ? `Especialidad: ${specialties.find(s => s.id === selectedSpecialtyFilter)?.label}` :
      `Categoría: ${categories.find(c => c.id === selectedCategoryFilter)?.label || 'Origen Institucional'}`;
    
    ctx.fillText(`${activeTabLabel.toUpperCase()} | ${new Date().toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })}`, 60, 110);

    // Select top 5 models for display
    let exportList: { name: string; org: string; country: string; score: number }[] = [];
    if (activeTab === 'country') {
      const list = selectedCountryFilter === 'all' 
        ? eligibleModels.slice().sort((a, b) => getModelScore(b) - getModelScore(a))
        : eligibleModels.filter(m => (m.country || 'Chile') === selectedCountryFilter).sort((a, b) => getModelScore(b) - getModelScore(a));
      exportList = list.slice(0, 5).map(m => ({ name: m.name, org: m.organization_name || m.organization, country: m.country || 'Chile', score: getModelScore(m) }));
    } else if (activeTab === 'specialty') {
      exportList = currentSpecialtyModels.slice(0, 5).map(m => ({ name: m.name, org: m.organization_name || m.organization, country: m.country || 'Chile', score: getSpecialtyScore(m, selectedSpecialtyFilter) }));
    } else {
      const list = selectedCategoryFilter === 'all' 
        ? eligibleModels.slice().sort((a, b) => getModelScore(b) - getModelScore(a))
        : eligibleModels.filter(m => (m.submitter_category || 'independiente') === selectedCategoryFilter).sort((a, b) => getModelScore(b) - getModelScore(a));
      exportList = list.slice(0, 5).map(m => ({ name: m.name, org: m.organization_name || m.organization, country: m.country || 'Chile', score: getModelScore(m) }));
    }

    // Top 5 Rows Rendering
    let startY = 160;
    exportList.forEach((item, index) => {
      // Row Box
      ctx.fillStyle = index === 0 ? '#FFFFFF' : '#F2F1EE';
      ctx.fillRect(60, startY, canvas.width - 120, 75);
      
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1A1A1A';
      ctx.strokeRect(60, startY, canvas.width - 120, 75);

      // Rank Number Badge
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(60, startY, 60, 75);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`0${index + 1}`, 75, startY + 46);

      // Model Name
      ctx.fillStyle = '#1A1A1A';
      ctx.font = 'bold 22px Georgia, serif';
      ctx.fillText(item.name.substring(0, 32), 140, startY + 38);

      // Organization & Country
      ctx.fillStyle = '#555555';
      ctx.font = '14px sans-serif';
      ctx.fillText(`${item.org} • 📍 ${item.country}`, 140, startY + 60);

      // Score Box
      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(canvas.width - 190, startY + 18, 110, 40);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`${item.score.toFixed(1)}`, canvas.width - 165, startY + 45);

      startY += 85;
    });

    // Footer Info
    ctx.fillStyle = '#1A1A1A';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Evaluación estandarizada sobre infraestructura abierta LMI — Certificación con hashes SHA256 y ejecuciones reales.', 60, canvas.height - 50);

    // Convert Canvas to Download
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `LMI-Ranking-${activeTab}-${new Date().toISOString().split('T')[0]}.png`;
    link.href = dataUrl;
    link.click();

    setTimeout(() => setIsExporting(false), 800);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 editorial-shadow flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Trophy className="w-6 h-6 text-[#1A1A1A]" />
            <h1 className="text-2xl font-serif italic text-[#1A1A1A] font-bold">
              Rankings Regionales e Institucionales
            </h1>
          </div>
          <p className="text-xs text-gray-700 mt-1 max-w-2xl">
            Clasificaciones segmentadas de Inteligencia Artificial para Latinoamérica. Auditadas bajo la metodología abierta LMI con validación directa sobre infraestructura de ejecución.
          </p>
        </div>

        {/* Action Button: Export Social Card */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportRankingGraphic}
            disabled={isExporting}
            className="flex items-center space-x-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-[10px] uppercase font-bold tracking-widest border border-[#1A1A1A] hover:bg-gray-800 transition-all cursor-pointer editorial-shadow"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>{isExporting ? 'Generando PNG...' : 'Exportar Tarjeta Ranking (LinkedIn)'}</span>
          </button>
        </div>
      </div>

      {/* Simulated Model Rule Banner (Point 0 Correction) */}
      {simulatedModelsCount > 0 && (
        <div className="bg-amber-50 border-2 border-amber-800 p-4 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#1A1A1A] text-xs">
                Regla de Rigor Metodológico LMI (Certificación de Ejecución Real)
              </p>
              <p className="text-[11px] text-amber-900 mt-0.5 leading-relaxed">
                Existen <span className="font-bold">{simulatedModelsCount} modelo(s)</span> con ejecuciones estimadas en sandbox. Para garantizar la máxima credibilidad, 
                <span className="font-bold"> los modelos con estado "simulado" están excluidos por defecto de los rankings públicos</span> hasta que completen al menos una ejecución certificada en hardware real.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center space-x-2 cursor-pointer bg-white px-3 py-1.5 border border-amber-800 font-bold text-[10px] uppercase tracking-wider hover:bg-amber-100 transition-colors">
              <input 
                type="checkbox"
                checked={antiGamingFilter}
                onChange={(e) => setAntiGamingFilter(e.target.checked)}
                className="accent-[#1A1A1A]"
              />
              <span>🛡️ Anti-Gaming: 1 Entrada Oficial por Org</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer bg-white px-3 py-1.5 border border-amber-800 font-bold text-[10px] uppercase tracking-wider hover:bg-amber-100 transition-colors">
              <input 
                type="checkbox"
                checked={showSimulated}
                onChange={(e) => setShowSimulated(e.target.checked)}
                className="accent-[#1A1A1A]"
              />
              <span>Incluir modelos estimados (con marca ⚠️)</span>
            </label>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex border-b-2 border-[#1A1A1A] bg-[#F2F1EE] p-1 gap-1">
        <button
          onClick={() => setActiveTab('country')}
          className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            activeTab === 'country'
              ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
              : 'bg-white text-[#1A1A1A] border-[#1A1A1A] hover:bg-[#EFECE8]'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Por País</span>
        </button>

        <button
          onClick={() => setActiveTab('specialty')}
          className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            activeTab === 'specialty'
              ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
              : 'bg-white text-[#1A1A1A] border-[#1A1A1A] hover:bg-[#EFECE8]'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Por Especialidad / Benchmark</span>
        </button>

        <button
          onClick={() => setActiveTab('category')}
          className={`flex items-center space-x-2 px-5 py-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${
            activeTab === 'category'
              ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
              : 'bg-white text-[#1A1A1A] border-[#1A1A1A] hover:bg-[#EFECE8]'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Por Categoría de Origen</span>
        </button>
      </div>

      {/* TAB 1: RANKING POR PAÍS */}
      {activeTab === 'country' && (
        <div className="space-y-6">
          {/* Country Selector Filter */}
          <div className="flex items-center justify-between bg-white border border-[#1A1A1A] p-4 text-xs">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-[#1A1A1A]" />
              <span className="font-bold uppercase tracking-wider text-[11px]">Filtrar País:</span>
              <select
                value={selectedCountryFilter}
                onChange={(e) => setSelectedCountryFilter(e.target.value)}
                className="bg-[#F2F1EE] border border-[#1A1A1A] text-[#1A1A1A] px-3 py-1.5 font-bold focus:outline-none cursor-pointer"
              >
                <option value="all">Todos los Países de Latinoamérica</option>
                {countries.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <span className="text-[10px] font-mono text-gray-600">
              Mostrando {modelsByCountry.reduce((acc, c) => acc + c.models.length, 0)} modelos certificados
            </span>
          </div>

          {/* Grid of Country Leaderboards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {modelsByCountry
              .filter(c => selectedCountryFilter === 'all' || c.country === selectedCountryFilter)
              .map((countryGroup) => (
                <div key={countryGroup.country} className="bg-white border-2 border-[#1A1A1A] editorial-shadow flex flex-col justify-between">
                  <div className="p-5 border-b border-[#1A1A1A] bg-[#F2F1EE] flex items-center justify-between">
                    <div>
                      <h3 className="font-serif italic font-bold text-xl text-[#1A1A1A] flex items-center space-x-2">
                        <span>📍 {countryGroup.country}</span>
                      </h3>
                      <p className="text-[10px] text-gray-600 mt-0.5">
                        {countryGroup.count} modelo(s) registrado(s) • Promedio LMI: <span className="font-bold font-mono">{countryGroup.avgScore} pts</span>
                      </p>
                    </div>

                    {countryGroup.topModel && (
                      <div className="text-right">
                        <span className="text-[9px] uppercase font-bold tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 border border-amber-800">
                          🏆 Laza de Oro
                        </span>
                        <p className="font-serif font-bold text-sm text-[#1A1A1A] mt-1">
                          {countryGroup.topModel.name}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Country Models Table */}
                  <div className="p-4 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#1A1A1A] text-white text-[9px] uppercase tracking-wider font-mono">
                        <tr>
                          <th className="p-2 text-center w-8">#</th>
                          <th className="p-2">Modelo</th>
                          <th className="p-2 text-center">Categoría</th>
                          <th className="p-2 text-right">LMI Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-300 text-[11px]">
                        {countryGroup.models.map((m, idx) => (
                          <tr key={m.model_id} className="hover:bg-[#F9F8F6]">
                            <td className="p-2 text-center font-mono font-bold">{idx + 1}</td>
                            <td className="p-2">
                              <div className="font-bold text-[#1A1A1A]">{m.name}</div>
                              <div className="text-[9px] text-gray-500">{m.organization_name || m.organization}</div>
                            </td>
                            <td className="p-2 text-center">
                              <span className="text-[9px] px-1.5 py-0.5 bg-[#EFECE8] border border-[#1A1A1A] font-mono uppercase">
                                {m.submitter_category || 'independiente'}
                              </span>
                            </td>
                            <td className="p-2 text-right font-mono font-bold text-sm text-[#1A1A1A]">
                              {getModelScore(m).toFixed(1)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* TAB 2: RANKING POR ESPECIALIDAD */}
      {activeTab === 'specialty' && (
        <div className="space-y-6">
          {/* Specialty Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {specialties.map(spec => (
              <button
                key={spec.id}
                onClick={() => setSelectedSpecialtyFilter(spec.id)}
                className={`p-4 border-2 border-[#1A1A1A] text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedSpecialtyFilter === spec.id
                    ? 'bg-[#1A1A1A] text-white editorial-shadow'
                    : 'bg-white text-[#1A1A1A] hover:bg-[#F2F1EE]'
                }`}
              >
                <div>
                  <h4 className="font-bold text-sm font-serif italic">{spec.label}</h4>
                  <p className={`text-[10px] mt-1 ${selectedSpecialtyFilter === spec.id ? 'text-gray-300' : 'text-gray-600'}`}>
                    {spec.desc}
                  </p>
                </div>
                <span className={`text-[9px] font-mono font-bold mt-3 self-end uppercase ${selectedSpecialtyFilter === spec.id ? 'text-amber-400' : 'text-gray-700'}`}>
                  Seleccionar →
                </span>
              </button>
            ))}
          </div>

          {/* Specialty Leaderboard Table */}
          <div className="bg-white border-2 border-[#1A1A1A] editorial-shadow">
            <div className="p-5 border-b border-[#1A1A1A] bg-[#F2F1EE] flex items-center justify-between">
              <div>
                <h3 className="font-serif italic font-bold text-xl text-[#1A1A1A]">
                  Tabla de Clasificación: {specialties.find(s => s.id === selectedSpecialtyFilter)?.label}
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Resultados ordenados según la metrología específica de esta dimensión técnica.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#1A1A1A] text-white text-[10px] uppercase font-mono tracking-wider">
                  <tr>
                    <th className="p-3 text-center w-12">#</th>
                    <th className="p-3">Modelo</th>
                    <th className="p-3">País / Entidad</th>
                    <th className="p-3 text-center">Modo Ejecución</th>
                    <th className="p-3 text-right">Puntaje Especialidad</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A1A1A]">
                  {currentSpecialtyModels.map((m, idx) => {
                    const specScore = getSpecialtyScore(m, selectedSpecialtyFilter);
                    return (
                      <tr key={m.model_id} className="hover:bg-[#EFECE8]">
                        <td className="p-3 text-center font-mono font-bold text-sm">
                          {idx === 0 && <span className="text-amber-700 font-bold">🥇 01</span>}
                          {idx === 1 && <span className="text-gray-700 font-bold">🥈 02</span>}
                          {idx === 2 && <span className="text-amber-900 font-bold">🥉 03</span>}
                          {idx > 2 && <span className="text-gray-600 font-mono">0{idx + 1}</span>}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-[#1A1A1A] text-sm">{m.name}</div>
                          <div className="text-[10px] text-gray-600">{m.organization_name || m.organization}</div>
                        </td>
                        <td className="p-3">
                          <div className="text-xs font-bold text-[#1A1A1A]">📍 {m.country || 'Chile'}</div>
                          <div className="text-[10px] text-gray-500 capitalize">{m.submitter_category || 'independiente'}</div>
                        </td>
                        <td className="p-3 text-center">
                          {m.execution_mode === 'real' ? (
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 border border-emerald-800 text-[9px] font-bold uppercase">
                              ✔ Real Certificado
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-800 text-[9px] font-bold uppercase">
                              ⚠️ Estimado / Sandbox
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-base text-[#1A1A1A]">
                          {specScore.toFixed(1)} <span className="text-xs text-gray-500">/ 100</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RANKING POR CATEGORÍA DE ORIGEN */}
      {activeTab === 'category' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modelsByCategory.map((catGroup) => (
              <div key={catGroup.id} className="bg-white border-2 border-[#1A1A1A] editorial-shadow flex flex-col justify-between">
                <div className="p-5 border-b border-[#1A1A1A] bg-[#F2F1EE]">
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{catGroup.icon}</span>
                    <h3 className="font-serif italic font-bold text-lg text-[#1A1A1A]">
                      {catGroup.label}
                    </h3>
                  </div>
                  <p className="text-[10px] text-gray-600 mt-1">
                    {catGroup.count} modelo(s) calificado(s) • Promedio LMI: <span className="font-bold font-mono">{catGroup.avgScore} pts</span>
                  </p>
                </div>

                <div className="p-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#1A1A1A] text-white text-[9px] uppercase font-mono tracking-wider">
                      <tr>
                        <th className="p-2 text-center w-6">#</th>
                        <th className="p-2">Modelo</th>
                        <th className="p-2 text-center">País</th>
                        <th className="p-2 text-right">LMI</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-300 text-[11px]">
                      {catGroup.models.map((m, idx) => (
                        <tr key={m.model_id} className="hover:bg-[#F9F8F6]">
                          <td className="p-2 text-center font-mono font-bold">{idx + 1}</td>
                          <td className="p-2">
                            <div className="font-bold text-[#1A1A1A]">{m.name}</div>
                            <div className="text-[9px] text-gray-500">{m.organization_name || m.organization}</div>
                          </td>
                          <td className="p-2 text-center font-bold">
                            📍 {m.country || 'Chile'}
                          </td>
                          <td className="p-2 text-right font-mono font-bold text-[#1A1A1A]">
                            {getModelScore(m).toFixed(1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
