/**
 * Latam AI Benchmark (LMI) — Main Application Component ($0 Cloud Run + Firebase Spark Architecture)
 */

import React, { useState, useEffect, useMemo } from 'react';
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
import { AuthModal } from './components/AuthModal';

import { auth, getFirebaseIdToken, testFirestoreConnection } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  INITIAL_MODELS,
  INITIAL_BENCHMARKS,
  INITIAL_WEIGHT_PROFILES,
  INITIAL_EXPERIMENTS,
  ARENA_SAMPLE_PROMPTS
} from './data/seedData';
import { calculateLMIRankings, computeEloLeaderboard } from './lib/scoring';
import {
  getModelsFromFirestore,
  saveModelToFirestore,
  updateModelInFirestore,
  deleteModelFromFirestore,
  getEvalRunsFromFirestore,
  saveEvalRunToFirestore,
  getArenaBattlesFromFirestore,
  saveArenaBattleToFirestore,
  updateArenaBattleVoteInFirestore,
  getExperimentsFromFirestore,
  saveExperimentToFirestore,
  updateExperimentStatusInFirestore,
  getUserProfileFromFirestore,
  saveUserProfileToFirestore
} from './services/firebaseSync';

import {
  ModelCard,
  Benchmark,
  EvalRun,
  WeightProfile,
  ArenaBattle,
  EloRating,
  FineTuneExperiment,
  UserProfile
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('lmi-index');

  // Authentication State (sourced strictly from Firebase Auth)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Core App State (initialized immediately from local seed bundle = 0 cold-start API calls)
  const [models, setModels] = useState<ModelCard[]>(INITIAL_MODELS);
  const [benchmarks] = useState<Benchmark[]>(INITIAL_BENCHMARKS);
  const [evalRuns, setEvalRuns] = useState<EvalRun[]>([]);
  const [profiles] = useState<WeightProfile[]>(INITIAL_WEIGHT_PROFILES);
  const [currentProfileId, setCurrentProfileId] = useState<string>('prof-standard');
  const [arenaPrompts] = useState<any[]>(ARENA_SAMPLE_PROMPTS);
  const [arenaBattles, setArenaBattles] = useState<ArenaBattle[]>([]);
  const [experiments, setExperiments] = useState<FineTuneExperiment[]>(INITIAL_EXPERIMENTS);
  const [selectedModelForEval, setSelectedModelForEval] = useState<string | undefined>(undefined);
  const [isNetlifyModalOpen, setIsNetlifyModalOpen] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (user: UserProfile) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('lmi_user_profile');
    } catch {
      // Ignore storage error
    }
  };

  // Firebase Initial connection test & Auth listener
  useEffect(() => {
    testFirestoreConnection();

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const profile = await getUserProfileFromFirestore(fbUser.uid).catch(() => null);
        if (profile) {
          handleLogin(profile);
        } else {
          const newProf: UserProfile = {
            id: fbUser.uid,
            email: (fbUser.email || '').toLowerCase(),
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Usuario Latam',
            organization: 'Comunidad Latam AI',
            country: 'Chile',
            created_at: new Date().toISOString()
          };
          await saveUserProfileToFirestore(newProf).catch(() => {});
          handleLogin(newProf);
        }
      } else {
        handleLogout();
      }
    });

    return () => unsubscribe();
  }, []);

  // Load community data exclusively from Firestore on mount ($0 Cloud Run cold starts)
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [fsModels, fsRuns, fsBattles, fsExperiments] = await Promise.all([
        getModelsFromFirestore().catch(() => []),
        getEvalRunsFromFirestore().catch(() => []),
        getArenaBattlesFromFirestore().catch(() => []),
        getExperimentsFromFirestore().catch(() => [])
      ]);

      const modelMap = new Map<string, ModelCard>();
      INITIAL_MODELS.forEach((m) => modelMap.set(m.model_id, m));
      fsModels.forEach((m) => modelMap.set(m.model_id, m));
      setModels(Array.from(modelMap.values()));

      setEvalRuns(fsRuns);
      setArenaBattles(fsBattles);

      const expMap = new Map<string, FineTuneExperiment>();
      INITIAL_EXPERIMENTS.forEach((e) => expMap.set(e.id, e));
      fsExperiments.forEach((e) => expMap.set(e.id, e));
      setExperiments(Array.from(expMap.values()));
    } catch (err) {
      console.error('Error cargando datos desde Firestore:', err);
      setError('No se pudo sincronizar con Firestore.');
    } finally {
      setIsLoading(false);
    }
  };

  const activeProfile = useMemo(
    () =>
      profiles.find((p) => p.id === currentProfileId) ||
      profiles[0] || {
        id: 'prof-standard',
        name: 'Standard',
        description: '',
        version: '1.0.0',
        weights: {
          quality: 0.2,
          latam_spanish: 0.25,
          robustness: 0.15,
          reproducibility: 0.15,
          safety: 0.1,
          speed: 0.05,
          vram: 0.05,
          cost: 0.05
        }
      },
    [profiles, currentProfileId]
  );

  // Client-side computed LMI Rankings ($0 backend cost)
  const rankings = useMemo(() => calculateLMIRankings(models, activeProfile), [models, activeProfile]);

  const buildAuthHeaders = async (): Promise<Record<string, string>> => {
    const token = await getFirebaseIdToken();
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  };

  // Handlers with Firebase Auth Bearer Token + Firestore Sync
  const handleAddModel = async (newModelData: Partial<ModelCard>) => {
    const headers = await buildAuthHeaders();
    if (!headers.Authorization) {
      setShowAuthModal(true);
      throw new Error('Inicia sesión con Firebase Auth para registrar un modelo.');
    }

    const res = await fetch('/api/models', {
      method: 'POST',
      headers,
      body: JSON.stringify(newModelData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Fallo al registrar el modelo.');
    }

    const created: ModelCard = await res.json();
    await saveModelToFirestore(created).catch((err) => {
      console.warn('Advertencia al guardar modelo en Firestore:', err);
    });

    setModels((prev) => [created, ...prev.filter((m) => m.model_id !== created.model_id)]);
  };

  const handleUpdateModel = async (updatedModel: ModelCard) => {
    const headers = await buildAuthHeaders();
    if (!headers.Authorization) {
      setShowAuthModal(true);
      throw new Error('Inicia sesión con Firebase Auth para modificar tu modelo.');
    }

    // Also persist directly to Firestore (authoritative source of truth across Cloud Run restarts)
    await updateModelInFirestore(updatedModel);

    // Sync with active server instance if present in memory (ignore 404 on cold container)
    await fetch(`/api/models/${updatedModel.model_id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updatedModel)
    }).catch(() => null);

    setModels((prev) => prev.map((m) => (m.model_id === updatedModel.model_id ? updatedModel : m)));
  };

  const handleDeleteModel = async (modelId: string) => {
    const headers = await buildAuthHeaders();
    if (!headers.Authorization) {
      setShowAuthModal(true);
      throw new Error('Inicia sesión con Firebase Auth para eliminar tu modelo.');
    }

    await deleteModelFromFirestore(modelId);

    await fetch(`/api/models/${modelId}`, {
      method: 'DELETE',
      headers
    }).catch(() => null);

    setModels((prev) => prev.filter((m) => m.model_id !== modelId));
  };

  const handleRunEval = async (modelId: string, benchmarkId: string, seed: number): Promise<EvalRun> => {
    const headers = await buildAuthHeaders();
    const res = await fetch('/api/eval/run-benchmark', {
      method: 'POST',
      headers,
      body: JSON.stringify({ model_id: modelId, benchmark_id: benchmarkId, seed })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Error al ejecutar evaluación.');
    }
    const run: EvalRun = await res.json();
    setEvalRuns((prev) => [run, ...prev]);

    if (auth.currentUser) {
      await saveEvalRunToFirestore(run).catch(() => {});
    }

    // Update local model score for immediate ranking refresh
    const targetBench = benchmarks.find((b) => b.id === benchmarkId);
    setModels((prev) =>
      prev.map((m) => {
        if (m.model_id !== modelId) return m;
        const updatedMetrics = { ...m.metrics };
        if (targetBench?.category === 'latam_spanish') updatedMetrics.latam_spanish_score = run.score;
        else if (targetBench?.category === 'reasoning') updatedMetrics.quality = run.score;
        return {
          ...m,
          execution_mode: run.execution_mode === 'real' ? 'real' : m.execution_mode,
          metrics: updatedMetrics
        };
      })
    );

    return run;
  };

  const handleGenerateBattle = async (
    promptText: string,
    modelAId: string,
    modelBId: string,
    category: string
  ): Promise<ArenaBattle> => {
    const headers = await buildAuthHeaders();
    const res = await fetch('/api/arena/generate-battle', {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt_text: promptText, model_a_id: modelAId, model_b_id: modelBId, category })
    });
    const battle: ArenaBattle = await res.json();
    setArenaBattles((prev) => [battle, ...prev]);
    if (auth.currentUser) {
      await saveArenaBattleToFirestore(battle).catch(() => {});
    }
    return battle;
  };

  const handleVoteBattle = async (
    battleId: string,
    winnerId: 'model_a' | 'model_b' | 'tie' | 'both_bad'
  ) => {
    const headers = await buildAuthHeaders();
    const res = await fetch('/api/arena/vote', {
      method: 'POST',
      headers,
      body: JSON.stringify({ battle_id: battleId, winner_id: winnerId })
    });
    const data = await res.json().catch(() => ({}));
    const updatedBattle: ArenaBattle | undefined = data.battle;

    setArenaBattles((prev) =>
      prev.map((b) =>
        b.id === battleId
          ? updatedBattle || { ...b, winner_id: winnerId, is_blind: false }
          : b
      )
    );

    if (auth.currentUser) {
      await updateArenaBattleVoteInFirestore(
        battleId,
        winnerId,
        updatedBattle?.flagged_fraud,
        updatedBattle?.fraud_reason
      ).catch(() => {});
    }
  };

  const handleFetchLeaderboard = async (): Promise<EloRating[]> => {
    return computeEloLeaderboard(models, arenaBattles);
  };

  const handleCreateExperiment = async (expData: Partial<FineTuneExperiment>) => {
    const headers = await buildAuthHeaders();
    if (!headers.Authorization) {
      setShowAuthModal(true);
      throw new Error('Inicia sesión con Firebase Auth para registrar experimentos.');
    }
    const res = await fetch('/api/finetune/experiments', {
      method: 'POST',
      headers,
      body: JSON.stringify(expData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Error al guardar experimento.');
    }
    const created: FineTuneExperiment = await res.json();
    await saveExperimentToFirestore(created).catch(() => {});
    setExperiments((prev) => [created, ...prev]);
  };

  const handleRegisterToHub = async (experimentId: string) => {
    const headers = await buildAuthHeaders();
    if (!headers.Authorization) {
      setShowAuthModal(true);
      throw new Error('Inicia sesión con Firebase Auth para exportar al registro.');
    }
    const res = await fetch('/api/finetune/register-to-registry', {
      method: 'POST',
      headers,
      body: JSON.stringify({ experiment_id: experimentId })
    });
    const result = await res.json();
    if (result.model) {
      await saveModelToFirestore(result.model).catch(() => {});
      await updateExperimentStatusInFirestore(experimentId, 'registered_to_hub', result.model.model_id).catch(() => {});
      setModels((prev) => [result.model, ...prev]);
      setExperiments((prev) =>
        prev.map((e) =>
          e.id === experimentId ? { ...e, status: 'registered_to_hub', linked_model_id: result.model.model_id } : e
        )
      );
    }
  };

  const handleSelectModelForEval = (modelId: string) => {
    setSelectedModelForEval(modelId);
    setActiveTab('eval-hub');
  };

  const verifiedCount = models.filter((m) => m.reproducibility_status === 'verified').length;

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#1A1A1A] flex flex-col font-sans antialiased selection:bg-[#1A1A1A] selection:text-white">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        modelsCount={models.length}
        verifiedCount={verifiedCount}
        currentUser={currentUser}
        onOpenAuthModal={() => setShowAuthModal(true)}
        onOpenNetlifyGroqModal={() => setIsNetlifyModalOpen(true)}
      />

      <NetlifyGroqModal isOpen={isNetlifyModalOpen} onClose={() => setIsNetlifyModalOpen(false)} />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        currentUser={currentUser}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
            <div className="w-12 h-12 border-2 border-[#1A1A1A] border-t-transparent animate-spin" />
            <p className="text-xs font-mono uppercase tracking-widest text-[#1A1A1A] animate-pulse">
              Sincronizando Catálogo Latam AI Benchmark...
            </p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border-2 border-[#1A1A1A] text-[#1A1A1A] p-6 text-center text-xs space-y-2 editorial-shadow">
            <p className="font-bold">{error}</p>
            <button
              onClick={loadAllData}
              className="px-4 py-2 bg-[#1A1A1A] text-white uppercase text-[10px] font-bold tracking-widest cursor-pointer"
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
              <Rankings models={models} evalRuns={evalRuns} benchmarks={benchmarks} />
            )}

            {activeTab === 'registry' && (
              <ModelRegistry
                models={models}
                currentUser={currentUser}
                onOpenAuthModal={() => setShowAuthModal(true)}
                onAddModel={handleAddModel}
                onUpdateModel={handleUpdateModel}
                onDeleteModel={handleDeleteModel}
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

            {activeTab === 'institutional' && <InstitutionalHub models={models} />}

            {activeTab === 'methodology' && <MethodologyDoc />}
          </>
        )}
      </main>

      <footer className="bg-[#1A1A1A] text-white p-6 border-t-2 border-[#1A1A1A] text-[10px] uppercase tracking-[0.2em] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold">Latam AI Benchmark (LMI) Project</p>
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
