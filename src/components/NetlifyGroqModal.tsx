import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Globe, 
  CheckCircle2, 
  XCircle, 
  Key, 
  Terminal, 
  ExternalLink, 
  Sparkles, 
  Cpu, 
  Copy, 
  Check, 
  X, 
  Play, 
  RefreshCw,
  Server,
  Code
} from 'lucide-react';
import { testGroqApiKey, runGroqClientInference } from '../lib/groqClient';

interface NetlifyGroqModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NetlifyGroqModal: React.FC<NetlifyGroqModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState<string>('');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success: boolean; latencyMs?: number; message?: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  // Live Playground State
  const [testPrompt, setTestPrompt] = useState<string>('Explicar el benchmark CHOCLO de CENIA Chile y cómo evalúa sesgos culturales en modelos de lenguaje.');
  const [selectedModel, setSelectedModel] = useState<string>('llama-3.3-70b-versatile');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationOutput, setGenerationOutput] = useState<{ text: string; latencyMs: number; tokens: number; model: string } | null>(null);

  useEffect(() => {
    const savedKey = localStorage.getItem('lmi_groq_api_key') || '';
    setApiKey(savedKey);
  }, []);

  if (!isOpen) return null;

  const handleSaveKey = async () => {
    if (!apiKey.trim()) {
      localStorage.removeItem('lmi_groq_api_key');
      setTestResult(null);
      return;
    }
    localStorage.setItem('lmi_groq_api_key', apiKey.trim());
    await runTestKey(apiKey.trim());
  };

  const runTestKey = async (keyToTest: string) => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await testGroqApiKey(keyToTest);
      setTestResult(res);
    } catch (e: any) {
      setTestResult({ success: false, message: e.message });
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestInference = async () => {
    setIsGenerating(true);
    setGenerationOutput(null);
    try {
      const activeKey = apiKey.trim() || undefined;
      const res = await runGroqClientInference(
        testPrompt,
        "Eres el modelo insignia LMI evaluando en la LPU de Groq con alta precisión en español de Latam.",
        { model: selectedModel, apiKey: activeKey }
      );
      setGenerationOutput({
        text: res.text,
        latencyMs: res.latencyMs,
        tokens: res.tokensUsed,
        model: res.model
      });
    } catch (e: any) {
      setGenerationOutput({
        text: `Error de inferencia Groq: ${e.message}. Asegúrate de ingresar una API key válida o configurarla en Netlify.`,
        latencyMs: 0,
        tokens: 0,
        model: selectedModel
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const netlifyTomlSnippet = `[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">Despliegue en Netlify + Groq LPU Engine</h2>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1">
                  <Globe className="w-3 h-3" /> Netlify Ready
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Inferencia LPU ultra-rápida (500–1000+ tok/s) con Llama-3.3 70B, Llama-3.1 8B y Mixtral para despliegue serverless en Netlify.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-300">
          
          {/* Section 1: Groq API Key Config & Connection Status */}
          <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-orange-400" />
                <h3 className="font-semibold text-white text-sm">Clave de API de Groq (GROQ_API_KEY)</h3>
              </div>
              <a 
                href="https://console.groq.com/keys" 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-orange-400 hover:text-orange-300 flex items-center gap-1 underline"
              >
                Obtener Clave Gratis en Console Groq <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 transition-colors font-mono"
                />
              </div>
              <button
                onClick={handleSaveKey}
                disabled={isTesting}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-slate-950 font-semibold text-sm rounded-lg transition-colors flex items-center gap-2"
              >
                {isTesting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Probar & Guardar
              </button>
            </div>

            {testResult && (
              <div className={`p-3 rounded-lg text-xs flex items-center justify-between border ${
                testResult.success 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}>
                <div className="flex items-center gap-2">
                  {testResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                  <span>{testResult.message}</span>
                </div>
                {testResult.latencyMs && (
                  <span className="font-mono bg-slate-900/60 px-2 py-0.5 rounded text-[11px] text-emerald-400">
                    ⚡ {testResult.latencyMs} ms
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Live Groq LPU Test Drive Playground */}
          <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="font-semibold text-white text-sm">Demostración en Vivo: Inferencia en Groq LPU</h3>
              </div>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-cyan-500"
              >
                <option value="llama-3.3-70b-versatile">Llama 3.3 70B Versatile (Juez High-Accuracy)</option>
                <option value="llama-3.1-8b-instant">Llama 3.1 8B Instant (1,000+ tok/sec)</option>
                <option value="mixtral-8x7b-32768">Mixtral 8x7B MoE (32k Context)</option>
                <option value="gemma2-9b-it">Gemma 2 9B IT</option>
              </select>
            </div>

            <div>
              <textarea
                rows={2}
                value={testPrompt}
                onChange={(e) => setTestPrompt(e.target.value)}
                placeholder="Escribe una pregunta para la LPU de Groq..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleTestInference}
                disabled={isGenerating}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-xs rounded-lg transition-all shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {isGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                Ejecutar Inferencia LPU en Vivo
              </button>
            </div>

            {generationOutput && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="font-mono text-cyan-300">{generationOutput.model}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-400 font-mono">⚡ Latencia: {generationOutput.latencyMs} ms</span>
                    <span className="text-slate-400">Tokens: ~{generationOutput.tokens}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                  {generationOutput.text}
                </p>
              </div>
            )}
          </div>

          {/* Section 3: Netlify 1-Click Deployment Guide */}
          <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <h3 className="font-semibold text-white text-sm">Guía de Configuración para Netlify</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px]">1</span>
                  Exportar o Git Push
                </div>
                <p className="text-slate-400">
                  Exporta el código a GitHub o súbelo a tu repositorio de preferencia.
                </p>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px]">2</span>
                  netlify.toml Listo
                </div>
                <p className="text-slate-400">
                  El archivo <code className="text-cyan-300">netlify.toml</code> ya está generado en la raíz del proyecto.
                </p>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px]">3</span>
                  Añadir Var. Entorno
                </div>
                <p className="text-slate-400">
                  En Netlify Dashboard &gt; Site settings &gt; Environment variables, añade <code className="text-orange-300">GROQ_API_KEY</code>.
                </p>
              </div>
            </div>

            {/* netlify.toml snippet viewer */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1"><Code className="w-3.5 h-3.5 text-slate-400" /> netlify.toml (Configuración Automática)</span>
                <button
                  onClick={() => copyToClipboard(netlifyTomlSnippet, 'toml')}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px]"
                >
                  {copied === 'toml' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copied === 'toml' ? '¡Copiado!' : 'Copiar Snippet'}
                </button>
              </div>
              <pre className="p-3 bg-slate-950 rounded-lg text-xs font-mono text-cyan-300 border border-slate-800 overflow-x-auto">
                {netlifyTomlSnippet}
              </pre>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Motor Groq LPU + Netlify SPA Direct Integration Listo</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg transition-colors"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
