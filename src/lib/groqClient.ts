// Groq LPU Client for Client-Side Static SPA execution (Netlify / Vercel / GitHub Pages)

export interface GroqChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GroqInferenceOptions {
  model?: string;
  temperature?: number;
  max_tokens?: number;
  apiKey?: string;
}

const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

export async function runGroqClientInference(
  prompt: string,
  systemPrompt: string = "Actúa como un asistente de IA especializado en español latinoamericano.",
  options: GroqInferenceOptions = {}
): Promise<{ text: string; latencyMs: number; model: string; tokensUsed: number }> {
  const metaEnv = (import.meta as any).env || {};
  const apiKey = options.apiKey || metaEnv.VITE_GROQ_API_KEY || localStorage.getItem("lmi_groq_api_key") || "";
  
  if (!apiKey) {
    throw new Error("No se encontró GROQ_API_KEY. Ingresa una API key válida en el panel de Netlify o en la configuración.");
  }

  const model = options.model || DEFAULT_GROQ_MODEL;
  const t0 = performance.now();

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey.trim()}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt }
      ],
      temperature: options.temperature ?? 0.2,
      max_tokens: options.max_tokens ?? 1024
    })
  });

  const latencyMs = Math.round(performance.now() - t0);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Error Groq API (${response.status}): ${response.statusText}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || "";
  const tokensUsed = data.usage?.total_tokens || Math.floor(text.length / 4);

  return {
    text,
    latencyMs,
    model,
    tokensUsed
  };
}

export async function testGroqApiKey(apiKey: string): Promise<{ success: boolean; latencyMs: number; message: string }> {
  const t0 = performance.now();
  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: "Ping Groq LPU test" }],
        max_tokens: 10
      })
    });

    const latencyMs = Math.round(performance.now() - t0);

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        latencyMs,
        message: data.choices?.[0]?.message?.content || "Conexión a Groq LPU establecida con éxito."
      };
    } else {
      const errData = await response.json().catch(() => ({}));
      return {
        success: false,
        latencyMs,
        message: errData.error?.message || `Error HTTP ${response.status}: Autenticación fallida.`
      };
    }
  } catch (err: any) {
    return {
      success: false,
      latencyMs: Math.round(performance.now() - t0),
      message: err.message || "Error de red al intentar conectar con Groq LPU."
    };
  }
}
