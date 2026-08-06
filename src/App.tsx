/**
 * Latam Model Index (LMI) — Main Application Component
 */

import React, { useState, useEffect } from 'react';
import { Header, TabType } from './components/Header';
import { LMILeaderboard } from './components/LMILeaderboard';
import { Rankings } from './components/Rankings';
import { ModelRegistry } from './components/ModelRegistry';
import { EvaluationHub } from './components/EvaluationHub';
import { ArenaPairwise } from './components/ArenaPairwise';
import { FineTuneLab } from './components/FineTuneLab';
import { MethodologyDoc } from './components/MethodologyDoc';
import { InstitutionalHub } from './components/InstitutionalHub';
import { NetlifyGroqModal } from './components/NetlifyGroqModal';

import { 
  ModelCard, 
  Benchmark, 
  EvalRun, 
  WeightProfile, 
  LMIRanking, 
  ArenaBattle, 
  EloRating, 
  FineTuneExperiment 
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('lmi-index');

  // Core App State
  const [models, setModels] = useState<ModelCard[]>([]);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [evalRuns, setEvalRuns] = useState<EvalRun[]>([]);
  const [profiles, setProfiles] = useState<WeightProfile[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string>('prof-standard');
  const [rankings, setRankings] = useState<LMIRanking[]>([]);
  const [arenaPrompts, setArenaPrompts] = useState<any[]>([]);
  const [experiments, setExperiments] = useState<FineTuneExperiment[]>([]);
  const [selectedModelForEval, setSelectedModelForEval] = useState<string | undefined>(undefined);
  const [isNetlifyModalOpen, setIsNetlifyModalOpen] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initial Data Load
  useEffect(() => {
    loadAllData();
  }, []);

  // Reload Rankings whenever profile changes
  useEffect(() => {
    if (currentProfileId) {
      loadRankings(currentProfileId);
    }
  }, [currentProfileId]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [modelsRes, benchRes, runsRes, profRes, promptsRes, expRes] = await Promise.all([
        fetch('/api/models').then(r => r.json()),
        fetch('/api/eval/benchmarks').then(r => r.json()),
        fetch('/api/eval/runs').then(r => r.json()),
        fetch('/api/lmi/profiles').then(r => r.json()),
        fetch('/api/arena/prompts').then(r => r.json()),
        fetch('/api/finetune/experiments').then(r => r.json())
      ]);

      setModels(modelsRes);
      setBenchmarks(benchRes);
      setEvalRuns(runsRes);
      setProfiles(profRes);
      setArenaPrompts(promptsRes);
      setExperiments(expRes);

      if (profRes.length > 0) {
        await loadRankings(profRes[0].id);
      }
    } catch (err: any) {
      console.error("Error cargando datos de LMI:", err);
      setError("No se pudo conectar con el servidor de la infraestructura LMI.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadRankings = async (profileId: string) => {
    try {
      const res = await fetch(`/api/lmi/rankings?profile_id=${profileId}`);
      const data = await res.json();
      setRankings(data.rankings);
    } catch (err) {
      console.error("Error cargando rankings LMI:", err);
    }
  };

  // Handlers
  const handleAddModel = async (newModelData: Partial<ModelCard>) => {
    const res = await fetch('/api/models', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newModelData)
    });
    const created = await res.json();
    setModels(prev => [created, ...prev]);
    await loadRankings(currentProfileId);
  };

  const handleRunEval = async (modelId: string, benchmarkId: string, seed: number): Promise<EvalRun> => {
    const res = await fetch('/api/eval/run-benchmark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model_id: modelId, benchmark_id: benchmarkId, seed })
    });
    const run: EvalRun = await res.json();
    setEvalRuns(prev => [run, ...prev]);
    
    // Refresh models & rankings
    const updatedModels = await fetch('/api/models').then(r => r.json());
    setModels(updatedModels);
    await loadRankings(currentProfileId);

    return run;
  };

  const handleGenerateBattle = async (
    promptText: string, 
    modelAId: string, 
    modelBId: string, 
    category: string
  ): Promise<ArenaBattle> => {
    const res = await fetch('/api/arena/generate-battle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt_text: promptText, model_a_id: modelAId, model_b_id: modelBId, category })
    });
    return await res.json();
  };

  const handleVoteBattle = async (
    battleId: string, 
    winnerId: 'model_a' | 'model_b' | 'tie' | 'both_bad'
  ) => {
    await fetch('/api/arena/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ battle_id: battleId, winner_id: winnerId })
    });
  };

  const handleFetchLeaderboard = async (): Promise<EloRating[]> => {
    const res = await fetch('/api/arena/leaderboard');
    return await res.json();
  };

  const handleCreateExperiment = async (expData: Partial<FineTuneExperiment>) => {
    const res = await fetch('/api/finetune/experiments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expData)
    });
    const created = await res.json();
    setExperiments(prev => [created, ...prev]);
  };

  const handleRegisterToHub = async (experimentId: string) => {
    const res = await fetch('/api/finetune/register-to-registry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ experiment_id: experimentId })
    });
    const result = await res.json();
    if (result.model) {
      setModels(prev => [result.model, ...prev]);
      await loadRankings(currentProfileId);
    }
  };

  const handleSelectModelForEval = (modelId: string) => {
    setSelectedModelForEval(modelId);
    setActiveTab('eval-hub');
  };

  const activeProfile = profiles.find(p => p.id === currentProfileId) || profiles[0] || {
    id: 'prof-standard',
    name: 'Standard',
    description: '',
    version: '1.0.0',
    weights: { quality: 0.2, latam_spanish: 0.25, robustness: 0.15, reproducibility: 0.15, safety: 0.1, speed: 0.05, vram: 0.05, cost: 0.05 }
  };

  const verifiedCount = models.filter(m => m.reproducibility_status === 'verified').length;

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#1A1A1A] flex flex-col font-sans antialiased selection:bg-[#1A1A1A] selection:text-white">
      
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        modelsCount={models.length}
        verifiedCount={verifiedCount}
        onOpenNetlifyGroqModal={() => setIsNetlifyModalOpen(true)}
      />

      <NetlifyGroqModal 
        isOpen={isNetlifyModalOpen} 
        onClose={() => setIsNetlifyModalOpen(false)} 
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
            <div className="w-12 h-12 border-2 border-[#1A1A1A] border-t-transparent animate-spin" />
            <p className="text-xs font-mono uppercase tracking-widest text-[#1A1A1A] animate-pulse">
              Iniciando Infraestructura LMI Node Server...
            </p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border-2 border-[#1A1A1A] text-[#1A1A1A] p-6 text-center text-xs space-y-2 editorial-shadow">
            <p className="font-bold">{error}</p>
            <button 
              onClick={loadAllData}
              className="px-4 py-2 bg-[#1A1A1A] text-white uppercase text-[10px] font-bold tracking-widest"
            >
              Reintentar Conexión
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'lmi-index' && (
              <LMILeaderboard
                rankings={rankings}
                profiles={profiles}
                currentProfile={activeProfile}
                onProfileChange={setCurrentProfileId}
                onSelectModelForEval={handleSelectModelForEval}
              />
            )}

            {activeTab === 'rankings' && (
              <Rankings
                models={models}
                evalRuns={evalRuns}
                benchmarks={benchmarks}
              />
            )}

            {activeTab === 'registry' && (
              <ModelRegistry
                models={models}
                onAddModel={handleAddModel}
                onSelectForEval={handleSelectModelForEval}
              />
            )}

            {activeTab === 'eval-hub' && (
              <EvaluationHub
                benchmarks={benchmarks}
                models={models}
                evalRuns={evalRuns}
                initialSelectedModelId={selectedModelForEval}
                onRunEval={handleRunEval}
              />
            )}

            {activeTab === 'arena' && (
              <ArenaPairwise
                models={models}
                prompts={arenaPrompts}
                onGenerateBattle={handleGenerateBattle}
                onVoteBattle={handleVoteBattle}
                onFetchLeaderboard={handleFetchLeaderboard}
              />
            )}

            {activeTab === 'finetune-lab' && (
              <FineTuneLab
                experiments={experiments}
                models={models}
                onCreateExperiment={handleCreateExperiment}
                onRegisterToHub={handleRegisterToHub}
              />
            )}

            {activeTab === 'institutional' && (
              <InstitutionalHub models={models} />
            )}

            {activeTab === 'methodology' && (
              <MethodologyDoc />
            )}
          </>
        )}

      </main>

      {/* Platform Editorial Footer */}
      <footer className="bg-[#1A1A1A] text-white p-6 border-t-2 border-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold">Latam Model Index (LMI) Project</p>
            <p className="text-[10px] text-gray-400 mt-0.5 normal-case tracking-normal">
              Infraestructura abierta de evaluación, certificación y comparación de IA para Chile & Latinoamérica.
            </p>
          </div>

          <div className="flex items-center space-x-6 font-mono opacity-80">
            <span>METODOLOGÍA LMI v1.0</span>
            <span>•</span>
            <span>COORD: 33.4489° S, 70.6693° W</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
