import React, { useState } from 'react';
import { ModelCard, ArtifactType, TrainingMethod, SubmitterCategory, UserProfile } from '../types';
import { Edit3, Save, X, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface EditModelModalProps {
  isOpen: boolean;
  onClose: () => void;
  model: ModelCard | null;
  currentUser: UserProfile | null;
  onSaveModel: (updatedModel: ModelCard) => Promise<void>;
}

export const EditModelModal: React.FC<EditModelModalProps> = ({
  isOpen,
  onClose,
  model,
  currentUser,
  onSaveModel
}) => {
  if (!isOpen || !model) return null;

  const [name, setName] = useState(model.name);
  const [version, setVersion] = useState(model.version);
  const [baseModel, setBaseModel] = useState(model.base_model);
  const [parametersCount, setParametersCount] = useState(model.parameters_count);
  const [artifactType, setArtifactType] = useState<ArtifactType>(model.artifact_type || 'hf_repo');
  const [artifactUri, setArtifactUri] = useState(model.artifact_uri);
  const [trainingMethod, setTrainingMethod] = useState<TrainingMethod>(model.training_method || 'lora');
  const [license, setLicense] = useState(model.license);
  const [submitterCategory, setSubmitterCategory] = useState<SubmitterCategory>(model.submitter_category || 'independiente');
  const [organization, setOrganization] = useState(model.organization);
  const [description, setDescription] = useState(model.description);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('El nombre del modelo es obligatorio.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const updatedModel: ModelCard = {
      ...model,
      name: name.trim(),
      version: version.trim() || '1.0.0',
      base_model: baseModel.trim(),
      parameters_count: parametersCount.trim() || '8B',
      artifact_type: artifactType,
      artifact_uri: artifactUri.trim(),
      training_method: trainingMethod,
      license: license.trim(),
      submitter_category: submitterCategory,
      organization: organization.trim(),
      description: description.trim(),
      owner_uid: model.owner_uid || currentUser?.id,
      owner_email: model.owner_email || currentUser?.email
    };

    try {
      await onSaveModel(updatedModel);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Fallo al guardar las modificaciones del modelo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white border-2 border-[#1A1A1A] p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto editorial-shadow flex flex-col space-y-5 relative">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-4">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-800 flex items-center gap-1.5">
              <Edit3 className="w-3 h-3 text-emerald-700" />
              Edición de Especificaciones por el Propietario
            </span>
            <h2 className="text-2xl font-serif italic text-[#1A1A1A] font-bold mt-1">
              Editar Modelo: {model.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#1A1A1A] hover:bg-[#EFECE8] border border-[#1A1A1A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                Nombre del Modelo *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-bold text-xs focus:outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                Versión (SemVer)
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-mono text-xs focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                Modelo Base
              </label>
              <input
                type="text"
                value={baseModel}
                onChange={(e) => setBaseModel(e.target.value)}
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-mono text-xs focus:outline-none focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                Parámetros (ej. 8B, 14B, 70B)
              </label>
              <input
                type="text"
                value={parametersCount}
                onChange={(e) => setParametersCount(e.target.value)}
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-mono text-xs focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                Tipo de Artefacto
              </label>
              <select
                value={artifactType}
                onChange={(e) => setArtifactType(e.target.value as ArtifactType)}
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-bold text-xs focus:outline-none cursor-pointer"
              >
                <option value="hf_repo">Hugging Face Full Weights</option>
                <option value="lora_adapter">LoRA / QLoRA Adapter Safetensors</option>
                <option value="gguf">GGUF Quantized Weights</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                URI / Hugging Face Repo Path
              </label>
              <input
                type="text"
                value={artifactUri}
                onChange={(e) => setArtifactUri(e.target.value)}
                placeholder="ej. org/modelo-latam"
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-mono text-xs focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                Método de Entrenamiento
              </label>
              <select
                value={trainingMethod}
                onChange={(e) => setTrainingMethod(e.target.value as TrainingMethod)}
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] font-bold text-xs focus:outline-none cursor-pointer"
              >
                <option value="lora">LoRA (Low-Rank Adaptation)</option>
                <option value="qlora">QLoRA (Quantized LoRA)</option>
                <option value="full-ft">Full Fine-Tuning</option>
                <option value="dpo">DPO (Direct Preference Optimization)</option>
                <option value="dora">DoRA (Weight-Decomposed LoRA)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
                Licencia
              </label>
              <input
                type="text"
                value={license}
                onChange={(e) => setLicense(e.target.value)}
                className="w-full bg-[#F9F8F6] border border-[#1A1A1A] px-3 py-2 text-[#1A1A1A] text-xs focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#1A1A1A] uppercase text-[10px] mb-1">
              Descripción Corta & Notas de Cambios
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#F9F8F6] border border-[#1A1A1A] p-3 text-[#1A1A1A] text-xs focus:outline-none focus:bg-white leading-relaxed"
            />
          </div>

          <div className="p-3 bg-[#F9F8F6] border border-[#1A1A1A] text-[11px] text-gray-700 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#1A1A1A]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>Verificación SHA256 Automática</span>
            </div>
            <p className="text-[10px]">
              Al guardar cambios en el repositorio o artefacto, el servidor recalculará el checksum SHA256 y actualizará el audit log.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#1A1A1A]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white text-[#1A1A1A] font-bold text-xs uppercase border border-[#1A1A1A] hover:bg-[#EFECE8]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-[#1A1A1A] text-white font-bold text-xs uppercase tracking-wider border border-[#1A1A1A] hover:bg-[#333333] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Guardando...' : 'Guardar Cambios del Propietario'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
