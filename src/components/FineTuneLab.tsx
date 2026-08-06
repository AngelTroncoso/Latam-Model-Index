import React, { useState } from 'react';
import { FineTuneExperiment, ModelCard } from '../types';
import { 
  FlaskConical, 
  Plus, 
  TrendingDown, 
  Layers, 
  Cpu, 
  ArrowRight, 
  CheckCircle2, 
  Send,
  Loader2,
  Code2
} from 'lucide-react';

interface FineTuneLabProps {
  experiments: FineTuneExperiment[];
  models: ModelCard[];
  onCreateExperiment: (exp: Partial<FineTuneExperiment>) => Promise<void>;
  onRegisterToHub: (experimentId: string) => Promise<void>;
}

export const FineTuneLab: React.FC<FineTuneLabProps> = ({
  experiments,
  models,
  onCreateExperiment,
  onRegisterToHub
}) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedExp, setSelectedExp] = useState<FineTuneExperiment | null>(experiments[0] || null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: 'Chile-TaxLaw-LoRA-r16',
    base_model: 'meta-llama/Llama-3.1-8B-Instruct',
    lora_r: 16,
    lora_alpha: 32,
    learning_rate: 0.0002,
    target_modules: 'q_proj,v_proj,k_proj,o_proj',
    dataset_name: 'Documentos Tributarios SII & Leyes Chile',
    dataset_size_samples: 350000,
    epochs: 3,
    steps: 1000,
    author: 'Investigador Unsloth'
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onCreateExperiment({
        name: formData.name,
        base_model: formData.base_model,
        lora_r: Number(formData.lora_r),
        lora_alpha: Number(formData.lora_alpha),
        learning_rate: Number(formData.learning_rate),
        target_modules: formData.target_modules.split(',').map(s => s.trim()),
        dataset_name: formData.dataset_name,
        dataset_size_samples: Number(formData.dataset_size_samples),
        epochs: Number(formData.epochs),
        steps: Number(formData.steps),
        author: formData.author
      });
      setShowModal(false);
    } catch (err) {
      console.error("Error creando experimento:", err);
    }
  };

  const handleRegisterToHub = async (expId: string) => {
    setIsRegistering(true);
    try {
      await onRegisterToHub(expId);
      alert("¡Modelo registrado exitosamente en el Model Registry y enviado a Evaluation Hub!");
    } catch (err) {
      console.error("Error registrando modelo:", err);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Banner */}
      <div className="bg-white border-2 border-[#1A1A1A] p-6 md:p-8 editorial-shadow flex flex-wrap items-center justify-between gap-4 text-[#1A1A1A]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-60 flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 text-[#1A1A1A]" />
              Unsloth + LoRA / PEFT Integration Tracker · Latam Model Index
            </span>
            <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 rounded uppercase tracking-wider">
              Arquitectura $0 Costo Servidor (Cómputo Delegado en Colab / GPU Usuario)
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1A1A1A] tracking-tight">
            Laboratorio de Fine-Tuning & Registro de Experimentos
          </h1>
          <p className="text-xs text-gray-700 max-w-3xl mt-1 leading-relaxed">
            Monitorea corridas de entrenamiento LoRA/Unsloth (rank `r`, `alpha`, learning rate, módulos objetivo y loss curves). Conecta cualquier corrida directamente con el Evaluation Hub en 1 clic.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-[10px] uppercase font-bold tracking-widest border border-[#1A1A1A] hover:opacity-90 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Experimento LoRA</span>
        </button>
      </div>

      {/* Main Grid: Experiments List & Loss Curve Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Experiments List */}
        <div className="bg-white border-2 border-[#1A1A1A] p-5 space-y-3 editorial-shadow text-[#1A1A1A]">
          <h3 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider flex items-center space-x-2 border-b border-[#1A1A1A] pb-2">
            <Layers className="w-4 h-4 text-[#1A1A1A]" />
            <span>Corridas Registradas ({experiments.length})</span>
          </h3>

          <div className="space-y-2.5 text-xs">
            {experiments.map((exp) => {
              const isSelected = selectedExp?.id === exp.id;
              return (
                <div
                  key={exp.id}
                  onClick={() => setSelectedExp(exp)}
                  className={`p-4 border cursor-pointer transition-all space-y-2 ${
                    isSelected 
                      ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' 
                      : 'bg-[#F2F1EE] border-[#1A1A1A] text-[#1A1A1A] hover:bg-[#EFECE8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-sm font-serif italic">{exp.name}</span>
                    <span className={`px-2 py-0.5 text-[9px] font-mono font-bold uppercase ${
                      exp.status === 'registered_to_hub' 
                        ? 'bg-white text-[#1A1A1A] border border-[#1A1A1A]'
                        : 'bg-white text-[#1A1A1A] border border-[#1A1A1A]'
                    }`}>
                      {exp.status === 'registered_to_hub' ? 'En Hub' : exp.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono opacity-80">
                    <div>Base: <span>{exp.base_model}</span></div>
                    <div>LoRA: <span>r={exp.lora_r}, α={exp.lora_alpha}</span></div>
                    <div>LR: <span>{exp.learning_rate}</span></div>
                    <div>Steps: <span>{exp.steps}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Experiment Detail & Loss History */}
        {selectedExp ? (
          <div className="lg:col-span-2 bg-white border-2 border-[#1A1A1A] p-6 space-y-6 editorial-shadow text-[#1A1A1A] text-xs">
            
            <div className="flex flex-wrap items-center justify-between border-b border-[#1A1A1A] pb-4 gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-xl font-serif italic font-bold text-[#1A1A1A]">{selectedExp.name}</h2>
                  <span className="px-2.5 py-0.5 bg-[#F2F1EE] text-[#1A1A1A] text-[10px] font-mono border border-[#1A1A1A] font-bold">
                    ID: {selectedExp.id}
                  </span>
                </div>
                <p className="text-gray-700 mt-1">
                  Autor: <strong className="text-[#1A1A1A]">{selectedExp.author}</strong> • Creado: {new Date(selectedExp.created_at).toLocaleDateString()}
                </p>
              </div>

              {selectedExp.status !== 'registered_to_hub' ? (
                <button
                  onClick={() => handleRegisterToHub(selectedExp.id)}
                  disabled={isRegistering}
                  className="px-4 py-2 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest border border-[#1A1A1A] hover:opacity-90 flex items-center space-x-2 transition-all cursor-pointer"
                >
                  {isRegistering ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 text-white" />
                  )}
                  <span>Enviar a Model Registry & Eval Hub</span>
                </button>
              ) : (
                <div className="px-3 py-1.5 bg-[#F2F1EE] text-[#1A1A1A] border border-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1A1A1A]" />
                  <span>Modelo Certificado & Registrado</span>
                </div>
              )}
            </div>

            {/* Hyperparameter Table */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-600 block uppercase font-bold">LoRA Rank (r)</span>
                <span className="text-base font-bold text-[#1A1A1A] font-mono">{selectedExp.lora_r}</span>
              </div>
              <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-600 block uppercase font-bold">LoRA Alpha</span>
                <span className="text-base font-bold text-[#1A1A1A] font-mono">{selectedExp.lora_alpha}</span>
              </div>
              <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-600 block uppercase font-bold">Learning Rate</span>
                <span className="text-base font-bold text-[#1A1A1A] font-mono">{selectedExp.learning_rate}</span>
              </div>
              <div className="bg-[#F2F1EE] p-3 border border-[#1A1A1A]">
                <span className="text-[10px] text-gray-600 block uppercase font-bold">Muestras Dataset</span>
                <span className="text-base font-bold text-[#1A1A1A] font-mono">{selectedExp.dataset_size_samples.toLocaleString()}</span>
              </div>
            </div>

            {/* Loss Trajectory Visualizer */}
            <div className="space-y-3 bg-[#F2F1EE] p-5 border border-[#1A1A1A]">
              <h4 className="font-bold text-[#1A1A1A] flex items-center space-x-2">
                <TrendingDown className="w-4 h-4 text-[#1A1A1A]" />
                <span>Curva de Convergencia (Train Loss vs Val Loss)</span>
              </h4>

              <div className="space-y-2">
                {selectedExp.loss_history.map((lh, i) => (
                  <div key={i} className="flex items-center justify-between text-[11px] font-mono bg-white p-2.5 border border-[#1A1A1A]">
                    <span className="text-gray-600 font-bold">Step {lh.step}:</span>
                    <div className="flex items-center space-x-6 text-[#1A1A1A]">
                      <div>Train Loss: <strong className="font-bold">{lh.train_loss.toFixed(2)}</strong></div>
                      <div>Val Loss: <strong className="font-bold">{lh.val_loss.toFixed(2)}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Unsloth Python Code Recipe Snippet */}
            <div className="bg-[#F2F1EE] p-4 border border-[#1A1A1A] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#1A1A1A] flex items-center space-x-2">
                  <Code2 className="w-4 h-4 text-[#1A1A1A]" />
                  <span className="text-[10px] uppercase tracking-wider">Script de Entrenamiento Gratis para Google Colab (GPU T4)</span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const fullScript = `!pip install "unsloth[colab-new] @ git+https://github.com/unslothai/unsloth.git"
!pip install --no-deps "xformers<0.0.27" "trl<0.9.4" peft accelerate bitsandbytes

from unsloth import FastLanguageModel
import torch

# 1. Cargar Modelo Base
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name = "${selectedExp.base_model}",
    max_seq_length = 4096,
    load_in_4bit = True,
)

# 2. Configurar Adaptador LoRA / PEFT
model = FastLanguageModel.get_peft_model(
    model,
    r = ${selectedExp.lora_r},
    target_modules = ${JSON.stringify(selectedExp.target_modules)},
    lora_alpha = ${selectedExp.lora_alpha},
    lora_dropout = 0,
    bias = "none",
)

print("✅ Modelo cargado con éxito para Fine-Tuning en Google Colab!")
# Entrenar y exportar pesos LoRA a Hugging Face para registrar en Latam Model Index (LMI)`;
                      navigator.clipboard.writeText(fullScript);
                      alert("¡Script completo para Google Colab copiado al portapapeles! Pégalo en un Notebook con GPU T4 gratuita.");
                    }}
                    className="px-3 py-1 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-wider border border-[#1A1A1A] hover:opacity-90 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Code2 className="w-3 h-3 text-white" />
                    Copiar Script Colab
                  </button>

                  <a
                    href="https://colab.research.google.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 bg-amber-500 text-slate-950 font-bold text-[10px] uppercase tracking-wider border border-[#1A1A1A] hover:bg-amber-400 transition-all flex items-center gap-1"
                  >
                    Abrir Google Colab ⚡
                  </a>
                </div>
              </div>

              <pre className="bg-white p-3.5 border border-[#1A1A1A] font-mono text-[11px] text-[#1A1A1A] overflow-x-auto leading-relaxed">
{`from unsloth import FastLanguageModel

model, tokenizer = FastLanguageModel.from_pretrained(
    model_name = "${selectedExp.base_model}",
    max_seq_length = 4096,
    load_in_4bit = True,
)

model = FastLanguageModel.get_peft_model(
    model,
    r = ${selectedExp.lora_r},
    target_modules = ${JSON.stringify(selectedExp.target_modules)},
    lora_alpha = ${selectedExp.lora_alpha},
    lora_dropout = 0,
)`}
              </pre>
            </div>

          </div>
        ) : (
          <div className="lg:col-span-2 bg-white border-2 border-[#1A1A1A] p-12 text-center text-gray-600 editorial-shadow">
            Selecciona una corrida a la izquierda para inspeccionar.
          </div>
        )}

      </div>

      {/* Modal: New Experiment */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-sm">
          <div className="bg-[#F9F8F6] border-2 border-[#1A1A1A] max-w-lg w-full p-6 space-y-4 editorial-shadow text-[#1A1A1A] text-xs">
            
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <h3 className="font-serif italic font-bold text-[#1A1A1A] text-lg">Registrar Nueva Corrida LoRA</h3>
              <button onClick={() => setShowModal(false)} className="text-[#1A1A1A] font-bold px-2 border border-[#1A1A1A]">✕</button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Nombre del Experimento *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-[#1A1A1A] p-2 text-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">LoRA Rank (r)</label>
                  <input
                    type="number"
                    value={formData.lora_r}
                    onChange={(e) => setFormData({ ...formData, lora_r: Number(e.target.value) })}
                    className="w-full bg-white border border-[#1A1A1A] p-2 font-mono text-[#1A1A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">LoRA Alpha</label>
                  <input
                    type="number"
                    value={formData.lora_alpha}
                    onChange={(e) => setFormData({ ...formData, lora_alpha: Number(e.target.value) })}
                    className="w-full bg-white border border-[#1A1A1A] p-2 font-mono text-[#1A1A1A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Dataset de Entrenamiento</label>
                <input
                  type="text"
                  value={formData.dataset_name}
                  onChange={(e) => setFormData({ ...formData, dataset_name: e.target.value })}
                  className="w-full bg-white border border-[#1A1A1A] p-2 text-[#1A1A1A] focus:outline-none"
                />
              </div>

              <div className="border-t border-[#1A1A1A] pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-white text-[#1A1A1A] border border-[#1A1A1A] font-bold text-[10px] uppercase tracking-widest hover:bg-[#EFECE8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest border border-[#1A1A1A] hover:opacity-90"
                >
                  Guardar Corrida
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
