// Groq LPU Client: prefers server-side proxy (/api/groq/*) so platform API keys stay off the browser.
// Direct browser execution is used ONLY when a user supplies their own temporary BYOK key in sessionStorage.

export interface GroqInferenceOptions {
  model?: string;
  temperature?: number;
  max_tokens?: number;
  apiKey?: string;
}

const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";
const BYOK_SESSION_KEY = "lmi_groq_byok_session";

export function getSessionByokKey(): string {
  try {
    return sessionStorage.getItem(BYOK_SESSION_KEY) || "";
  } catch {
    return "";
  }
}

export function setSessionByokKey(key: string): void {
  try {
    // Migrate/purge any legacy localStorage key
    localStorage.removeItem("lmi_groq_api_key");
    if (key.trim()) {
      sessionStorage.setItem(BYOK_SESSION_KEY, key.trim());
    } else {
      sessionStorage.removeItem(BYOK_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function runGroqClientInference(
  prompt: string,
  systemPrompt: string = "Actúa como un asistente de IA especializado en español latinoamericano.",
  options: GroqInferenceOptions = {}
): Promise<{ text: string; latencyMs: number; model: string; tokensUsed: number }> {
  const userByokKey = (options.apiKey || getSessionByokKey()).trim();
  const model = options.model || DEFAULT_GROQ_MODEL;
  const t0 = performance.now();

  // 1. If user did NOT enter a personal BYOK key, route securely through the backend proxy (/api/groq/infer)
  if (!userByokKey) {
    const proxyRes = await fetch("/api/groq/infer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        systemPrompt,
        model,
        temperature: options.temperature ?? 0.2,
        max_tokens: options.max_tokens ?? 1024
      })
    });

    if (proxyRes.ok) {
      const data = await proxyRes.json();
      return {
        text: data.text || "",
        latencyMs: data.latency_ms ?? Math.round(performance.now() - t0),
        model: data.model || model,
        tokensUsed: data.tokens_used ?? 0
      };
    }

    const errData = await proxyRes.json().catch(() => ({}));
    throw new Error(
      errData.error ||
        "No hay clave de servidor GROQ_API_KEY configurada. Ingresa tu propia clave temporal (BYOK) para probar desde el navegador."
    );
  }

  // 2. Explicit BYOK (Bring Your Own Key) mode: user's own session key calls Groq directly at $0 server cost
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${userByokKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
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

  return { text, latencyMs, model, tokensUsed };
}

export async function testGroqApiKey(apiKey?: string): Promise<{ success: boolean; latencyMs: number; message: string }> {
  const userByokKey = (apiKey || getSessionByokKey()).trim();
  const t0 = performance.now();

  try {
    if (!userByokKey) {
      const res = await fetch("/api/groq/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
      const data = await res.json().catch(() => ({}));
      return {
        success: Boolean(res.ok && data.success),
        latencyMs: data.latency_ms ?? Math.round(performance.now() - t0),
        message: data.message || data.error || "Proxy de servidor Groq verificado."
      };
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${userByokKey}`,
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
        message: data.choices?.[0]?.message?.content || "Conexión BYOK a Groq LPU establecida con éxito."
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
