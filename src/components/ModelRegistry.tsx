import React, { useState } from 'react';
import { ModelCard, TrainingMethod, SubmitterCategory, UserProfile } from '../types';
import { EditModelModal } from './EditModelModal';
import { uploadModelArtifactToStorage } from '../services/firebaseSync';
import { 
  Database, 
  Plus, 
  Search, 
  Filter, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  Code,
  Edit3,
  Trash2,
  Star,
  Upload,
  Lock
} from 'lucide-react';

interface ModelRegistryProps {
  models: ModelCard[];
  currentUser?: UserProfile | null;
  onOpenAuthModal?: () => void;
  onAddModel: (newModel: Partial<ModelCard>) => Promise<void>;
  onUpdateModel?: (updatedModel: ModelCard) => Promise<void>;
  onDeleteModel?: (modelId: string) => Promise<void>;
  onSelectForEval: (modelId: string) => void;
}

export const ModelRegistry: React.FC<ModelRegistryProps> = ({
  models,
  currentUser,
  onOpenAuthModal,
  onAddModel,
  onUpdateModel,
  onDeleteModel,
  onSelectForEval
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);
  const [viewingJson, setViewingJson] = useState<ModelCard | null>(null);
  const [editingModel, setEditingModel] = useState<ModelCard | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [artifactFile, setArtifactFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Form State for Registering a New Model
  const [formData, setFormData] = useState({
    name: '',
    version: '1.0.0',
    base_model: 'meta-llama/Llama-3.1-8B-Instruct',
    training_method: 'lora' as TrainingMethod,
    license: 'Apache 2.0',
    author: currentUser?.name || '',
    owner_email: currentUser?.email || '',
    organization: currentUser?.organization || '',
    country: currentUser?.country || 'Chile',
    submitter_category: 'independiente' as SubmitterCategory,
    checksum_sha256: '',
    weights_uri: '',
    model_card_url: '',
    parameters_count: '8B',
    context_length: 128000,
    description: '',
    artifact_type: 'hf_repo',
    artifact_uri: '',
    dataset_name: '',
    dataset_size: '',
    dataset_license: 'CC-BY 4.0'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredModels = models.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.base_model.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesMethod = methodFilter === 'all' || m.training_method === methodFilter;

    return matchesSearch && matchesMethod;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0] || null;
    if (!file) {
      setArtifactFile(null);
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('El archivo excede el límite gratuito de 25 MB. Sube los pesos completos a Hugging Face y pega la URI.');
      setArtifactFile(null);
      return;
    }
    if (!/\.(json|jsonl|md|txt|yaml|yml|safetensors|bin|gguf)$/i.test(file.name)) {
      setUploadError('Formato no soportado. Usa .json, .jsonl, .md, .yaml, .safetensors, .bin o .gguf.');
      setArtifactFile(null);
      return;
    }
    setArtifactFile(file);
  };

  const handleSubmitNewModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.checksum_sha256) return;
    if (!currentUser) {
      setUploadError('Debes iniciar sesión con Firebase Auth para registrar un modelo.');
      return;
    }

    setIsSubmitting(true);
    setUploadError(null);
    try {
      const tempModelId = `mod-${Date.now().toString(36)}`;
      let storageArtifactUrl: string | undefined;
      if (artifactFile) {
        storageArtifactUrl = await uploadModelArtifactToStorage(tempModelId, artifactFile);
      }

      await onAddModel({
        model_id: tempModelId,
        name: formData.name,
        version: formData.version,
        base_model: formData.base_model,
        training_method: formData.training_method,
        license: formData.license,
        author: formData.author || currentUser.name || 'Investigador Independiente',
        owner_uid: currentUser.id,
        owner_email: currentUser.email,
        organization: formData.organization || currentUser.organization || 'Comunidad LMI',
        country: formData.country,
        submitter_category: formData.submitter_category,
        organization_name: formData.organization || currentUser.organization || 'Comunidad LMI',
        execution_mode: 'simulated',
        checksum_sha256: formData.checksum_sha256,
        weights_uri: formData.weights_uri || storageArtifactUrl || 'https://huggingface.co/local-model',
        storage_artifact_url: storageArtifactUrl,
        model_card_url: formData.model_card_url || storageArtifactUrl || 'https://huggingface.co/local-model',
        artifact_type: formData.artifact_type as any,
        artifact_uri: formData.artifact_uri || formData.weights_uri || 'local/model',
        parameters_count: formData.parameters_count,
        context_length: Number(formData.context_length),
        description: formData.description || 'Modelo registrado en la plataforma Latam AI Benchmark.',
        dataset: {
          name: formData.dataset_name || 'Corpus Personalizado',
          size: formData.dataset_size || '100k muestras',
          license: formData.dataset_license,
          format: 'JSONL / ChatML'
        },
        tags: ['Registrado', formData.training_method.toUpperCase()]
      });

      setShowAddModal(false);
      setArtifactFile(null);
      setFormData({
        name: '',
        version: '1.0.0',
        base_model: 'meta-llama/Llama-3.1-8B-Instruct',
        training_method: 'lora',
        license: 'Apache 2.0',
        author: currentUser.name || '',
        owner_email: currentUser.email || '',
        organization: currentUser.organization || '',
        country: 'Chile',
        submitter_category: 'independiente',
        checksum_sha256: '',
        weights_uri: '',
        model_card_url: '',
        parameters_count: '8B',
        context_length: 128000,
        description: '',
        artifact_type: 'hf_repo',
        artifact_uri: '',
        dataset_name: '',
        dataset_size: '',
        dataset_license: 'CC-BY 4.0'
      });
    } catch (err: any) {
      console.error("Error al registrar modelo:", err);
      setUploadError(err?.message || 'Error al registrar el modelo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyChecksum = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Registration CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white border-2 border-[#1A1A1A] p-6 editorial-shadow">
        <div>
          <h1 className="text-2xl font-serif italic text-[#1A1A1A] flex items-center space-x-2">
            <Database className="w-5 h-5 text-[#1A1A1A]" />
            <span>Model Registry — Fichas Técnicas Oficiales</span>
          </h1>
          <p className="text-xs text-gray-700 mt-1 max-w-2xl">
            Registro central auditado para modelos entrenados o adaptados en Latinoamérica. Cada ficha almacena checksums SHA256, origen de datos y especificaciones reproducibles.
          </p>
        </div>

        <button
          onClick={() => {
            if (!currentUser && onOpenAuthModal) {
              onOpenAuthModal();
            } else {
              setUploadError(null);
              setShowAddModal(true);
            }
          }}
          className="flex items-center space-x-2 px-4 py-2.5 bg-[#1A1A1A] text-white text-[10px] uppercase font-bold tracking-widest border border-[#1A1A1A] hover:opacity-90 transition-all cursor-pointer"
        >
          {currentUser ? <Plus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          <span>{currentUser ? 'Registrar Nuevo Modelo' : 'Inicia Sesión para Registrar'}</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F2F1EE] p-4 border border-[#1A1A1A] text-xs">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#1A1A1A]" />
          <input
            type="text"
            placeholder="Buscar por nombre, organización, autor o modelo base..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] pl-9 pr-4 py-2 focus:outline-none font-medium"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-3.5 h-3.5 text-[#1A1A1A]" />
          <span className="text-[#1A1A1A] font-bold text-[10px] uppercase tracking-wider">Método:</span>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="bg-white border border-[#1A1A1A] text-[#1A1A1A] px-3 py-2 font-bold text-xs focus:outline-none cursor-pointer"
          >
            <option value="all">Todos los Métodos</option>
            <option value="lora">LoRA</option>
            <option value="qlora">QLoRA</option>
            <option value="full-ft">Full Fine-Tune</option>
            <option value="dpo">DPO</option>
            <option value="dora">DoRA</option>
          </select>
        </div>
      </div>

      {/* Grid of Model Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredModels.map((model) => {
          const isOwner = Boolean(
            currentUser && 
            (
              (model.owner_uid && model.owner_uid === currentUser.id) ||
              (model.owner_email && model.owner_email.toLowerCase() === currentUser.email.toLowerCase())
            )
          );

          return (
            <div 
              key={model.model_id}
              className={`bg-white border-2 border-[#1A1A1A] p-5 flex flex-col justify-between space-y-4 hover:shadow-[4px_4px_0px_#1A1A1A] transition-all relative ${
                isOwner ? 'ring-2 ring-emerald-600/40 bg-emerald-50/10' : ''
              }`}
            >
              <div className="space-y-3">
                
                {/* Card Top Title & Badges */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="font-serif italic text-[#1A1A1A] font-bold text-lg hover:underline cursor-pointer">
                        {model.name}
                      </h3>
                      {isOwner && (
                        <span className="px-2 py-0.5 bg-emerald-800 text-white font-mono text-[9px] font-bold uppercase border border-emerald-950 flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                          <span>Tu Modelo</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] text-gray-600 mt-0.5">
                      <span className="font-bold text-[#1A1A1A]">{model.organization}</span>
                      <span>•</span>
                      <span className="font-mono text-[10px]">v{model.version}</span>
                      {model.owner_email && (
                        <>
                          <span>•</span>
                          <span className="font-mono text-[9px] text-gray-500" title={`Propietario registrado: ${model.owner_email}`}>
                            {model.owner_email}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <span className="px-2 py-0.5 bg-[#1A1A1A] text-white font-mono text-[10px] font-bold border border-[#1A1A1A] shrink-0">
                    {model.parameters_count}
                  </span>
                </div>

                {/* Artifact Type & Server Verification Badge */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {model.artifact_type && (
                    <span className="px-2 py-0.5 bg-[#EFECE8] text-[#1A1A1A] font-mono text-[9px] font-bold uppercase border border-[#1A1A1A]">
                      {model.artifact_type.replace('_', ' ')}
                    </span>
                  )}
                  {model.sha256_verified_by_server ? (
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 font-mono text-[9px] font-bold uppercase border border-emerald-800 flex items-center space-x-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-700" />
                      <span>SHA256 Verificado</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-mono text-[9px] font-bold uppercase border border-amber-800">
                      SHA256 Calculando...
                    </span>
                  )}
                  {model.reproducibility_status === 'verified' && (
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-900 font-mono text-[9px] font-bold border border-emerald-800">
                      ✔ Reproducible
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-gray-800 line-clamp-2 leading-relaxed">
                  {model.description}
                </p>

                {/* Specs & Tags */}
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between text-gray-600 bg-[#F2F1EE] p-2 border border-[#1A1A1A]">
                    <span className="font-bold text-[10px] uppercase">Modelo Base:</span>
                    <span className="font-mono text-[#1A1A1A] font-bold">{model.base_model}</span>
                  </div>

                  <div className="flex items-center justify-between text-gray-600 bg-[#F2F1EE] p-2 border border-[#1A1A1A]">
                    <span className="font-bold text-[10px] uppercase">Entrenamiento:</span>
                    <span className="font-mono font-bold text-[#1A1A1A] uppercase">{model.training_method}</span>
                  </div>

                  <div className="flex items-center justify-between text-gray-600 bg-[#F2F1EE] p-2 border border-[#1A1A1A]">
                    <span className="font-bold text-[10px] uppercase">Licencia:</span>
                    <span className="text-[#1A1A1A] font-semibold">{model.license}</span>
                  </div>
                </div>

                {/* Checksum SHA256 */}
                <div className="bg-[#F2F1EE] p-2.5 border border-[#1A1A1A] flex items-center justify-between gap-2">
                  <div className="truncate text-[10px] font-mono text-[#1A1A1A]">
                    <span className="text-gray-500 font-bold block uppercase text-[9px]">SHA256 Checksum:</span>
                    <span className="font-bold truncate">{model.checksum_sha256}</span>
                  </div>
                  <button
                    onClick={() => copyChecksum(model.model_id, model.checksum_sha256)}
                    className="p-1.5 text-[#1A1A1A] bg-white border border-[#1A1A1A] hover:bg-[#EFECE8] transition-colors shrink-0 cursor-pointer"
                    title="Copiar Checksum"
                  >
                    {copiedId === model.model_id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-[#1A1A1A] flex items-center justify-between text-xs gap-2">
                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => setViewingJson(model)}
                    className="p-1.5 text-[#1A1A1A] bg-white hover:bg-[#EFECE8] border border-[#1A1A1A] cursor-pointer"
                    title="Ver Especificación JSON/YAML"
                  >
                    <Code className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={model.weights_uri}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 text-[#1A1A1A] bg-white hover:bg-[#EFECE8] border border-[#1A1A1A]"
                    title="Abrir en Hugging Face"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {/* Owner Controls: Edit & Delete Buttons */}
                  {isOwner && (
                    <>
                      <button
                        onClick={() => setEditingModel(model)}
                        className="px-2 py-1.5 bg-emerald-800 text-white font-bold text-[10px] uppercase border border-emerald-950 hover:bg-emerald-900 transition-all cursor-pointer flex items-center gap-1"
                        title="Modificar especificaciones de tu modelo"
                      >
                        <Edit3 className="w-3 h-3 text-white" />
                        <span>Editar</span>
                      </button>

                      {confirmDeleteId === model.model_id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={async () => {
                              if (onDeleteModel) await onDeleteModel(model.model_id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 bg-rose-700 text-white text-[10px] font-bold uppercase border border-[#1A1A1A] cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 bg-white text-[#1A1A1A] text-[10px] font-bold uppercase border border-[#1A1A1A] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(model.model_id)}
                          className="p-1.5 bg-rose-700 text-white hover:bg-rose-800 border border-[#1A1A1A] cursor-pointer"
                          title="Eliminar tu modelo registrado"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-white" />
                        </button>
                      )}
                    </>
                  )}
                </div>

                <button
                  onClick={() => onSelectForEval(model.model_id)}
                  className="px-3 py-1.5 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-wider border border-[#1A1A1A] hover:opacity-90 transition-all cursor-pointer shrink-0"
                >
                  Evaluar en Hub
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Register New Model */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#F9F8F6] border-2 border-[#1A1A1A] max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 editorial-shadow text-[#1A1A1A]">
            
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <h3 className="text-xl font-serif italic text-[#1A1A1A] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#1A1A1A]" />
                <span>Registrar Nuevo Modelo en LMI</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#1A1A1A] hover:bg-[#EFECE8] font-bold text-lg px-2 border border-[#1A1A1A]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitNewModel} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Nombre del Modelo *</label>
                  <input
                    type="text"
                    required
                    placeholder="ej. ChileLLM-8B-v2"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Versión (SemVer) *</label>
                  <input
                    type="text"
                    required
                    placeholder="1.0.0"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Modelo Base *</label>
                  <input
                    type="text"
                    required
                    placeholder="meta-llama/Llama-3.1-8B-Instruct"
                    value={formData.base_model}
                    onChange={(e) => setFormData({ ...formData, base_model: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-medium focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Método de Entrenamiento</label>
                  <select
                    value={formData.training_method}
                    onChange={(e) => setFormData({ ...formData, training_method: e.target.value as TrainingMethod })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="lora">LoRA</option>
                    <option value="qlora">QLoRA</option>
                    <option value="full-ft">Full Fine-Tune</option>
                    <option value="dpo">DPO</option>
                    <option value="rlhf">RLHF</option>
                    <option value="dora">DoRA</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">País de Origen / Desarrollo *</label>
                  <select
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="Chile">Chile 🇨🇱</option>
                    <option value="México">México 🇲🇽</option>
                    <option value="Brasil">Brasil 🇧🇷</option>
                    <option value="Argentina">Argentina 🇦🇷</option>
                    <option value="Colombia">Colombia 🇨🇴</option>
                    <option value="Perú">Perú 🇵🇪</option>
                    <option value="Uruguay">Uruguay 🇺🇾</option>
                    <option value="Ecuador">Ecuador 🇪🇨</option>
                    <option value="Otro">Otro / Regional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Categoría de Entidad *</label>
                  <select
                    value={formData.submitter_category}
                    onChange={(e) => setFormData({ ...formData, submitter_category: e.target.value as SubmitterCategory })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="universidad">Universidad / Academia</option>
                    <option value="independiente">Comunidad / Independiente</option>
                    <option value="empresa">Empresa / Startup AI</option>
                    <option value="gobierno">Gobierno / Sector Público</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Organización</label>
                  <input
                    type="text"
                    placeholder="ej. Universidad de Chile / SomosNLP"
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Autor Responsable</label>
                  <input
                    type="text"
                    placeholder="ej. Dr. Ignacio Valenzuela"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Checksum Criptográfico SHA256 *</label>
                <input
                  type="text"
                  required
                  placeholder="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
                  value={formData.checksum_sha256}
                  onChange={(e) => setFormData({ ...formData, checksum_sha256: e.target.value })}
                  className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 font-mono text-[11px] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">URI de Pesos (Hugging Face / GCS / S3)</label>
                <input
                  type="url"
                  placeholder="https://huggingface.co/org/model-name"
                  value={formData.weights_uri}
                  onChange={(e) => setFormData({ ...formData, weights_uri: e.target.value })}
                  className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 focus:outline-none"
                />
              </div>

              <div className="bg-[#F2F1EE] border border-[#1A1A1A] p-3 space-y-2">
                <label className="flex items-center gap-1.5 text-[#1A1A1A] font-bold text-[10px] uppercase">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir Artefacto Pequeño a Firebase Storage ($0 Spark · Máx 25 MB)</span>
                </label>
                <input
                  type="file"
                  accept=".json,.jsonl,.md,.txt,.yaml,.yml,.safetensors,.bin,.gguf"
                  onChange={handleFileChange}
                  className="w-full text-[11px] font-mono file:mr-3 file:py-1 file:px-3 file:border file:border-[#1A1A1A] file:bg-white file:text-[#1A1A1A] file:font-bold file:cursor-pointer"
                />
                <p className="text-[10px] text-gray-600">
                  Ideal para adaptadores LoRA ligeros, tarjetas de modelo (.md) o configs JSON. Pesos completos (&gt;25 MB) deben alojarse en Hugging Face.
                </p>
                {artifactFile && (
                  <p className="text-[10px] font-mono text-emerald-800 font-bold">
                    Archivo listo: {artifactFile.name} ({(artifactFile.size / (1024 * 1024)).toFixed(2)} MB)
                  </p>
                )}
              </div>

              {uploadError && (
                <div className="p-2.5 bg-rose-50 border border-rose-400 text-rose-800 text-[11px] font-semibold">
                  {uploadError}
                </div>
              )}

              <div>
                <label className="block text-[#1A1A1A] mb-1 font-bold text-[10px] uppercase">Descripción y Propósito del Modelo</label>
                <textarea
                  rows={3}
                  placeholder="Breve resumen de la arquitectura, objetivo metodológico y casos de uso en Latinoamérica..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-white border border-[#1A1A1A] text-[#1A1A1A] p-2.5 focus:outline-none"
                />
              </div>

              <div className="border-t border-[#1A1A1A] pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-white text-[#1A1A1A] border border-[#1A1A1A] font-bold text-[10px] uppercase tracking-widest hover:bg-[#EFECE8]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest border border-[#1A1A1A] hover:opacity-90 transition-all"
                >
                  {isSubmitting ? 'Registrando...' : 'Confirmar Registro'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Modal: View Spec JSON */}
      {viewingJson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#F9F8F6] border-2 border-[#1A1A1A] max-w-2xl w-full p-6 space-y-4 editorial-shadow text-[#1A1A1A]">
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3">
              <h3 className="text-lg font-serif italic text-[#1A1A1A] flex items-center space-x-2">
                <Code className="w-4 h-4 text-[#1A1A1A]" />
                <span>Ficha Técnica JSON — {viewingJson.name}</span>
              </h3>
              <button onClick={() => setViewingJson(null)} className="text-[#1A1A1A] hover:bg-[#EFECE8] font-bold px-2 border border-[#1A1A1A]">✕</button>
            </div>

            <pre className="bg-white p-4 border border-[#1A1A1A] font-mono text-[11px] text-[#1A1A1A] max-h-96 overflow-y-auto leading-relaxed">
              {JSON.stringify(viewingJson, null, 2)}
            </pre>

            <div className="flex justify-end">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(viewingJson, null, 2));
                  setCopiedJson(true);
                  setTimeout(() => setCopiedJson(false), 2000);
                }}
                className="px-4 py-2 bg-[#1A1A1A] text-white font-bold text-[10px] uppercase tracking-widest border border-[#1A1A1A] cursor-pointer"
              >
                {copiedJson ? '✔ JSON Copiado' : 'Copiar JSON'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Owner Model Specs */}
      <EditModelModal
        isOpen={Boolean(editingModel)}
        onClose={() => setEditingModel(null)}
        model={editingModel}
        currentUser={currentUser || null}
        onSaveModel={async (updatedModel) => {
          if (onUpdateModel) {
            await onUpdateModel(updatedModel);
          }
        }}
      />

    </div>
  );
};
