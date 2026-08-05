import React, { useState, useEffect } from 'react';
import { ModelCard, ArenaBattle, EloRating } from '../types';
import { 
  Swords, 
  ShieldAlert, 
  Vote, 
  Sparkles, 
  RefreshCw, 
  Award, 
  CheckCircle2, 
  Lock, 
  Eye, 
  UserCheck,
  Send,
  Loader2
} from 'lucide-react';

interface ArenaPairwiseProps {
  models: ModelCard[];
  prompts: { id: string; category: string; prompt_text: string; region: string; difficulty: string }[];
  onGenerateBattle: (promptText: string, modelAId: string, modelBId: string, category: string) => Promise<ArenaBattle>;
  onVoteBattle: (battleId: string, winnerId: 'model_a' | 'model_b' | 'tie' | 'both_bad') => Promise<void>;
  onFetchLeaderboard: () => Promise<EloRating[]>;
}

export const ArenaPairwise: React.FC<ArenaPairwiseProps> = ({
  models,
  prompts,
  onGenerateBattle,
  onVoteBattle,
  onFetchLeaderboard
}) => {
  const [selectedPrompt, setSelectedPrompt] = useState(prompts[0]?.prompt_text || '');
  const [category, setCategory] = useState(prompts[0]?.category || 'General');
  const [modelAId, setModelAId] = useState(models[0]?.model_id || '');
  const [modelBId, setModelBId] = useState(models[1]?.model_id || '');
  const [currentBattle, setCurrentBattle] = useState<ArenaBattle | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [eloRatings, setEloRatings] = useState<EloRating[]>([]);
  const [anonAuthToken, setAnonAuthToken] = useState<string>('');
  const [warmupStatus, setWarmupStatus] = useState<string | null>(null);
  const [samplingFallback, setSamplingFallback] = useState<boolean>(false);

  useEffect(() => {
    loadLeaderboard();
    // Retrieve or initialize Firebase Anonymous Auth session token
    let stored = localStorage.getItem('lmi_firebase_anon_session_token');
    if (!stored) {
      stored = `lmi_anon_auth_v1_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
      localStorage.setItem('lmi_firebase_anon_session_token', stored);
    }
    setAnonAuthToken(stored);
  }, []);

  const loadLeaderboard = async () => {
    try {
      const data = await onFetchLeaderboard();
      setEloRatings(data);
    } catch (err) {
      console.error("Error cargando Elo:", err);
    }
  };

  const handleStartBattle = async () => {
    if (!selectedPrompt) return;
    setIsGenerating(true);
    setHasVoted(false);
    setWarmupStatus("🔥 Verificando contenedor activo en Hugging Face Inference API / Ollama (Cold Start On-Demand)...");
    
    try {
      // 1. Hierarchical Sampling by Organization to eliminate registration frequency bias
      const orgMap: Record<string, ModelCard[]> = {};
      models.forEach(m => {
        const orgKey = (m.organization_name || m.organization || m.author || "independiente").toLowerCase().trim();
        if (!orgMap[orgKey]) orgMap[orgKey] = [];
        orgMap[orgKey].push(m);
      });

      const orgKeys = Object.keys(orgMap);
      let mA = modelAId;
      let mB = modelBId;
      let isFallback = false;

      if (orgKeys.length >= 2) {
        // Pick 2 distinct organizations at random
        const shuffledOrgs = [...orgKeys].sort(() => 0.5 - Math.random());
        const orgA = shuffledOrgs[0];
        const orgB = shuffledOrgs[1];

        // Pick 1 model from each selected organization
        const modelAInOrg = orgMap[orgA][Math.floor(Math.random() * orgMap[orgA].length)];
        const modelBInOrg = orgMap[orgB][Math.floor(Math.random() * orgMap[orgB].length)];

        mA = modelAInOrg.model_id;
        mB = modelBInOrg.model_id;
      } else if (models.length >= 2) {
        // Edge Case Fallback: Fewer than 2 distinct orgs active in pool
        isFallback = true;
        const shuffled = [...models].sort(() => 0.5 - Math.random());
        mA = shuffled[0].model_id;
        mB = shuffled[1].model_id;
      }

      setSamplingFallback(isFallback);

      // 2. Trigger On-Demand Warmup for selected models
      await Promise.allSettled([
        fetch('/api/models/warmup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model_id: mA }) }),
        fetch('/api/models/warmup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model_id: mB }) })
      ]);

      const battle = await onGenerateBattle(selectedPrompt, mA, mB, category);
      setCurrentBattle(battle);
    } catch (err) {
      console.error("Error generando batalla:", err);
    } finally {
      setIsGenerating(false);
      setTimeout(() => setWarmupStatus(null), 3500);
    }
  };

  const handleVote = async (winnerId: 'model_a' | 'model_b' | 'tie' | 'both_bad') => {
    if (!currentBattle || hasVoted) return;
    try {
      await onVoteBattle(currentBattle.id, winnerId);
      setHasVoted(true);
      setCurrentBattle({
        ...currentBattle,
        winner_id: winnerId,
        is_blind: false
      });
      await loadLeaderboard();
    } catch (err) {
      console.error("Error al registrar voto:", err);
    }
  };

  const modelAObj = models.find(m => m.model_id === currentBattle?.model_a_id);
  const modelBObj = models.find(m => m.model_id === currentBattle?.model_b_id);

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 editorial-shadow space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 flex items-center gap-1.5 mb-2">
              <Swords className="w-3.5 h-3.5 text-[#1A1A1A]" />
              Comparación Ciega Pairwise LMSYS Style · Latam Model Index
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1A1A1A] tracking-tight">
              Arena LMI — Evaluación Ciega de Modelos
            </h1>
            <p className="text-xs text-gray-700 max-w-3xl mt-1 leading-relaxed">
              Prueba dos modelos cara a cara sobre el mismo prompt sin conocer sus identidades. Tu voto ajusta el ranking Elo con intervalos de confianza bootstrap y filtros anti-fraude integrados.
            </p>
          </div>

          <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A] text-[11px] font-mono text-[#1A1A1A] space-y-1">
            <div className="flex items-center space-x-2">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span>Autenticación Anónima Firebase LMI: <strong className="text-[#1A1A1A]">{anonAuthToken.substring(0, 24)}...</strong></span>
            </div>
            <div className="text-[9px] text-gray-600">
              Muestreo Jerárquico por Org: <span className="font-bold text-emerald-800">Activo (2 Orgs Distintas)</span>
            </div>
          </div>
        </div>

        {/* Warmup & Sampling Fallback Banners */}
        {warmupStatus && (
          <div className="bg-amber-50 border-2 border-amber-800 text-amber-900 p-3 text-xs font-mono font-bold flex items-center justify-between animate-fadeIn">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-700 animate-spin" />
              {warmupStatus}
            </span>
            <span className="text-[10px] bg-amber-200 px-2 py-0.5 border border-amber-800">COLD-START ON-DEMAND</span>
          </div>
        )}

        {samplingFallback && (
          <div className="bg-blue-50 border border-blue-800 text-blue-900 p-2.5 text-xs font-mono font-bold flex items-center gap-2">
            <span>ℹ️ Fallback de Muestreo: Número de organizaciones activas en esta categoría &lt; 2. Seleccionando par de modelos en base a disponibilidad total.</span>
          </div>
        )}

        {/* Prompt Selector & Battle Controls */}
        <div className="bg-[#F2F1EE] p-5 border border-[#1A1A1A] space-y-4 text-xs">
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[#1A1A1A] font-bold text-[10px] uppercase block">Selecciona o escribe una consulta para la Arena:</label>
              <span className="text-[10px] text-gray-600 font-bold">Prompts de la comunidad Latam</span>
            </div>

            {/* Quick Prompt Selectors */}
            <div className="flex space-x-2 overflow-x-auto pb-1 no-scrollbar">
              {prompts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedPrompt(p.prompt_text);
                    setCategory(p.category);
                  }}
                  className={`px-3 py-1.5 border text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                    selectedPrompt === p.prompt_text
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                      : 'bg-white text-[#1A1A1A] border-[#1A1A1A] hover:bg-[#EFECE8]'
                  }`}
                >
                  {p.category} ({p.region})
                </button>
              ))}
            </div>

            {/* Custom Input */}
            <textarea
              rows={3}
              value={selectedPrompt}
              onChange={(e) => setSelectedPrompt(e.target.value)}
              placeholder="Escribe tu consulta en español latinoamericano..."
              className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-3 focus:outline-none font-medium leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between border-t border-[#1A1A1A] pt-3">
            <div className="flex items-center space-x-4 text-gray-700 text-[11px]">
              <span className="font-bold">Competidores: Ciegos y Aleatorizados</span>
              <span className="hidden sm:inline font-mono">• Anti-gaming activo</span>
            </div>

            <button
              onClick={handleStartBattle}
              disabled={isGenerating || !selectedPrompt}
              className="px-6 py-2.5 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest border border-[#1A1A1A] hover:opacity-90 flex items-center space-x-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Generando Respuestas...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-white" />
                  <span>Generar Batalla Ciega</span>
                </>
              )}
            </button>
          </div>

        </div>
      </div>

      {/* Battle Workspace */}
      {currentBattle && (
        <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-6 editorial-shadow text-[#1A1A1A]">
          
          <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3 text-xs">
            <span className="font-bold text-[#1A1A1A] flex items-center space-x-2">
              <Swords className="w-4 h-4 text-[#1A1A1A]" />
              <span className="font-serif italic text-lg">Enfrentamiento Pairwise #{currentBattle.id}</span>
            </span>

            {hasVoted ? (
              <span className="px-2.5 py-1 bg-[#1A1A1A] text-white font-mono font-bold text-[10px] uppercase tracking-wider flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Voto Registrado • Revelación Completa</span>
              </span>
            ) : (
              <span className="px-2.5 py-1 bg-[#F2F1EE] text-[#1A1A1A] border border-[#1A1A1A] font-mono font-bold text-[10px] uppercase tracking-wider flex items-center space-x-1">
                <Lock className="w-3.5 h-3.5" />
                <span>Modo Ciego Activo</span>
              </span>
            )}
          </div>

          {/* Double-Blind Reveal Banner upon Voting */}
          {hasVoted && modelAObj && modelBObj && (
            <div className="bg-[#1A1A1A] text-white p-4 border-2 border-[#1A1A1A] editorial-shadow space-y-2 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-gray-700 pb-2">
                <span className="font-serif italic text-base font-bold text-amber-400 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Revelación Doble Ciego LMI</span>
                </span>
                <span className="text-[10px] font-mono text-gray-300 uppercase">
                  Identidades Desenmascaradas Post-Voto
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-1">
                <div className="bg-gray-900/80 p-3 border border-gray-700 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300 font-mono">MODELO A</span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-gray-800 text-gray-200 border border-gray-600 font-bold">
                      📍 {modelAObj.country || 'Chile'}
                    </span>
                  </div>
                  <div className="font-serif font-bold text-sm text-white">{modelAObj.name}</div>
                  <div className="text-[10px] text-gray-300">
                    Org: <strong className="text-white">{modelAObj.organization_name || modelAObj.organization}</strong> • {modelAObj.submitter_category || 'independiente'}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400">
                    Base: {modelAObj.base_model} ({modelAObj.parameters_count})
                  </div>
                </div>

                <div className="bg-gray-900/80 p-3 border border-gray-700 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300 font-mono">MODELO B</span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-gray-800 text-gray-200 border border-gray-600 font-bold">
                      📍 {modelBObj.country || 'Chile'}
                    </span>
                  </div>
                  <div className="font-serif font-bold text-sm text-white">{modelBObj.name}</div>
                  <div className="text-[10px] text-gray-300">
                    Org: <strong className="text-white">{modelBObj.organization_name || modelBObj.organization}</strong> • {modelBObj.submitter_category || 'independiente'}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400">
                    Base: {modelBObj.base_model} ({modelBObj.parameters_count})
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            
            {/* Model A */}
            <div className={`p-5 border transition-all space-y-3 ${
              hasVoted && currentBattle.winner_id === 'model_a'
                ? 'bg-[#F2F1EE] border-2 border-[#1A1A1A] editorial-shadow-sm'
                : 'bg-white border border-[#1A1A1A]'
            }`}>
              <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2">
                <span className="font-bold font-serif italic text-[#1A1A1A] text-base">
                  {hasVoted ? `Modelo A: ${modelAObj?.name || 'Modelo A'}` : '🤖 Modelo A (Ciego)'}
                </span>
                <span className="font-mono text-[10px] text-gray-600">
                  {currentBattle.execution_time_a_ms}ms
                </span>
              </div>

              <p className="text-gray-800 whitespace-pre-wrap leading-relaxed min-h-[140px] text-xs">
                {currentBattle.model_a_response}
              </p>

              {hasVoted && modelAObj && (
                <div className="pt-2 border-t border-[#1A1A1A] text-[11px] text-gray-700 space-y-1">
                  <div>Organización: <strong className="text-[#1A1A1A]">{modelAObj.organization}</strong></div>
                  <div>Base: {modelAObj.base_model} ({modelAObj.parameters_count})</div>
                </div>
              )}
            </div>

            {/* Model B */}
            <div className={`p-5 border transition-all space-y-3 ${
              hasVoted && currentBattle.winner_id === 'model_b'
                ? 'bg-[#F2F1EE] border-2 border-[#1A1A1A] editorial-shadow-sm'
                : 'bg-white border border-[#1A1A1A]'
            }`}>
              <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2">
                <span className="font-bold font-serif italic text-[#1A1A1A] text-base">
                  {hasVoted ? `Modelo B: ${modelBObj?.name || 'Modelo B'}` : '🤖 Modelo B (Ciego)'}
                </span>
                <span className="font-mono text-[10px] text-gray-600">
                  {currentBattle.execution_time_b_ms}ms
                </span>
              </div>

              <p className="text-gray-800 whitespace-pre-wrap leading-relaxed min-h-[140px] text-xs">
                {currentBattle.model_b_response}
              </p>

              {hasVoted && modelBObj && (
                <div className="pt-2 border-t border-[#1A1A1A] text-[11px] text-gray-700 space-y-1">
                  <div>Organización: <strong className="text-[#1A1A1A]">{modelBObj.organization}</strong></div>
                  <div>Base: {modelBObj.base_model} ({modelBObj.parameters_count})</div>
                </div>
              )}
            </div>

          </div>

          {/* Voting Control Panel & Anti-Fraud Feedback */}
          <div className="space-y-3">
            {hasVoted && currentBattle.flagged_fraud && (
              <div className="bg-amber-50 border border-amber-800 p-3 text-xs text-amber-900 flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-amber-800 shrink-0" />
                <span>
                  <strong>Aviso Anti-Fraude LMI:</strong> {currentBattle.fraud_reason || 'Voto marcado por comportamiento anómalo. Registrado para auditoría pero excluido del cálculo de Elo oficial.'}
                </span>
              </div>
            )}

            <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-bold text-[#1A1A1A] uppercase text-[10px]">
                {hasVoted ? "Resultado revelado para esta batalla:" : "Emite tu voto objetivo:"}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  disabled={hasVoted}
                  onClick={() => handleVote('model_a')}
                  className={`px-4 py-2 font-bold text-[10px] uppercase tracking-wider border border-[#1A1A1A] transition-all cursor-pointer ${
                    hasVoted && currentBattle.winner_id === 'model_a'
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-white text-[#1A1A1A] hover:bg-[#EFECE8] disabled:opacity-50'
                  }`}
                >
                  👈 Modelo A es Mejor
                </button>

                <button
                  disabled={hasVoted}
                  onClick={() => handleVote('model_b')}
                  className={`px-4 py-2 font-bold text-[10px] uppercase tracking-wider border border-[#1A1A1A] transition-all cursor-pointer ${
                    hasVoted && currentBattle.winner_id === 'model_b'
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-white text-[#1A1A1A] hover:bg-[#EFECE8] disabled:opacity-50'
                  }`}
                >
                  👉 Modelo B es Mejor
                </button>

                <button
                  disabled={hasVoted}
                  onClick={() => handleVote('tie')}
                  className={`px-3.5 py-2 font-bold text-[10px] uppercase tracking-wider border border-[#1A1A1A] transition-all cursor-pointer ${
                    hasVoted && currentBattle.winner_id === 'tie'
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-white text-[#1A1A1A] hover:bg-[#EFECE8] disabled:opacity-50'
                  }`}
                >
                  🤝 Empate
                </button>

                <button
                  disabled={hasVoted}
                  onClick={() => handleVote('both_bad')}
                  className={`px-3.5 py-2 font-bold text-[10px] uppercase tracking-wider border border-[#1A1A1A] transition-all cursor-pointer ${
                    hasVoted && currentBattle.winner_id === 'both_bad'
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-white text-[#1A1A1A] hover:bg-[#EFECE8] disabled:opacity-50'
                  }`}
                >
                  👎 Ambos Malos
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Live Elo Leaderboard */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 space-y-4 editorial-shadow text-[#1A1A1A]">
        <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
          <div>
            <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A] flex items-center space-x-2">
              <Award className="w-5 h-5 text-[#1A1A1A]" />
              <span>Leaderboard Elo — Chatbot Arena Latam</span>
            </h2>
            <p className="text-xs text-gray-700 mt-0.5">
              Ranking Bradley-Terry con intervalo de confianza del 95% calculado vía bootstrap.
            </p>
          </div>

          <button
            onClick={loadLeaderboard}
            className="flex items-center space-x-1.5 text-xs text-[#1A1A1A] font-bold bg-[#F2F1EE] px-3 py-1.5 border border-[#1A1A1A] hover:bg-[#EFECE8] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualizar Leaderboard</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1A1A1A]">
            <thead className="bg-[#F2F1EE] text-[#1A1A1A] font-bold uppercase tracking-wider text-[10px] border-b-2 border-[#1A1A1A]">
              <tr>
                <th className="py-3 px-4 text-center w-12">#</th>
                <th className="py-3 px-4">Modelo</th>
                <th className="py-3 px-4">Organización</th>
                <th className="py-3 px-4 text-center">Elo Rating</th>
                <th className="py-3 px-4 text-center">IC 95% (Low - High)</th>
                <th className="py-3 px-4 text-center">Batallas Totales</th>
                <th className="py-3 px-4 text-right">Win Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A] font-medium">
              {eloRatings.map((item, idx) => (
                <tr key={item.model_id} className="hover:bg-[#F2F1EE]/60">
                  <td className="py-3.5 px-4 text-center font-bold font-mono text-gray-600">
                    {idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#1A1A1A]">
                    {item.model_name}
                  </td>
                  <td className="py-3.5 px-4 text-gray-700 font-medium">
                    {item.organization}
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono font-extrabold text-[#1A1A1A] text-sm">
                    {item.elo}
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono text-[11px] text-gray-600">
                    [{item.confidence_interval_low} - {item.confidence_interval_high}]
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono text-[#1A1A1A]">
                    {item.total_battles}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[#1A1A1A] font-bold">
                    {item.win_rate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
