// ─── Mestre IA: chamada aos provedores ───────────────────────────────────────
// A chamada sai do navegador direto para o provedor, com a chave do próprio
// usuário. Escolha deliberada:
//   - a chave nunca passa pelo servidor do Ficha Forge, não vai para log nem banco;
//   - a resposta longa não esbarra no limite de tempo das funções da Vercel;
//   - o custo é de quem tem a chave, não do projeto.
// O preço é o aviso de sempre: a chave fica visível para quem tem acesso a este
// navegador. Por isso ela mora no sessionStorage, salvo se o usuário pedir.

import Anthropic from "@anthropic-ai/sdk";

export type IaProvider = "anthropic" | "openai" | "gemini";

export const IA_PROVIDERS: { id: IaProvider; label: string; modelos: string[]; chaveDica: string; painel: string }[] = [
  {
    id: "anthropic", label: "Claude (Anthropic)",
    modelos: ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"],
    chaveDica: "sk-ant-…", painel: "https://console.anthropic.com/settings/keys",
  },
  {
    id: "openai", label: "ChatGPT (OpenAI)",
    modelos: ["gpt-4.1-mini", "gpt-4.1", "gpt-4o"],
    chaveDica: "sk-…", painel: "https://platform.openai.com/api-keys",
  },
  {
    id: "gemini", label: "Gemini (Google)",
    modelos: ["gemini-3.1-flash-lite", "gemini-flash-lite-latest", "gemini-3-flash-preview", "gemini-3.8-flash"],
    chaveDica: "AIza…", painel: "https://aistudio.google.com/app/apikey",
  },
];

export interface IaMensagem {
  role: "user" | "assistant";
  content: string;
}

export interface IaChamada {
  provider: IaProvider;
  apiKey: string;
  model: string;
  system: string;
  messages: IaMensagem[];
  /** Recebe o texto acumulado conforme chega (Claude transmite em tempo real). */
  onText?: (acumulado: string) => void;
  signal?: AbortSignal;
}

const MAX_TOKENS = 16000;

/** Mensagem curta e em português para os erros que o usuário consegue resolver. */
function explica(status: number, bruto: string): string {
  if (status === 401 || status === 403) return "Chave recusada pelo provedor. Confira se ela está certa e ativa.";
  if (status === 404) return "Modelo não encontrado para esta chave. Escolha outro modelo.";
  if (status === 429) return "Limite ou crédito do provedor esgotado. Espere um pouco ou confira o saldo da conta.";
  if (status >= 500) return "O provedor está instável agora. Tente de novo em instantes.";
  return `O provedor recusou o pedido (${status}). ${bruto.slice(0, 200)}`;
}

async function chamaClaude(c: IaChamada): Promise<string> {
  const client = new Anthropic({ apiKey: c.apiKey, dangerouslyAllowBrowser: true });
  try {
    // Streaming: a campanha completa passa de mil palavras, e o texto
    // aparecendo aos poucos é o que impede a tela de parecer travada.
    const stream = client.beta.messages.stream(
      {
        model: c.model,
        max_tokens: MAX_TOKENS,
        system: c.system,
        messages: c.messages,
        // Se um filtro de segurança recusar um pedido legítimo (ficção de
        // horror, violência de combate), o próprio servidor tenta outro modelo.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      },
      { signal: c.signal },
    );
    let texto = "";
    stream.on("text", (delta) => { texto += delta; c.onText?.(texto); });
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") {
      return texto || "O modelo recusou este pedido. Reformule a cena ou o tema.";
    }
    return texto;
  } catch (e) {
    if (e instanceof Anthropic.APIError && typeof e.status === "number") throw new Error(explica(e.status, e.message));
    throw e;
  }
}

async function chamaOpenAI(c: IaChamada): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: c.signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${c.apiKey}` },
    body: JSON.stringify({
      model: c.model,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "system", content: c.system }, ...c.messages],
    }),
  });
  if (!res.ok) throw new Error(explica(res.status, await res.text()));
  const data = await res.json();
  const texto: string = data?.choices?.[0]?.message?.content ?? "";
  c.onText?.(texto);
  return texto;
}

// O Google devolve 503 ("high demand") com frequência no plano gratuito, e
// cada modelo lota de forma independente. Em vez de mostrar erro, tenta o
// modelo escolhido e depois os outros da lista, na ordem.
async function chamaGemini(c: IaChamada): Promise<string> {
  const lista = IA_PROVIDERS.find((p) => p.id === "gemini")!.modelos;
  const ordem = [c.model, ...lista.filter((m) => m !== c.model)];
  let ultimo: Error | null = null;
  for (const model of ordem) {
    try {
      return await chamaGeminiModelo(c, model);
    } catch (e) {
      if (!(e instanceof ErroLotado)) throw e;
      ultimo = e;
    }
  }
  throw ultimo ?? new Error(explica(503, ""));
}

class ErroLotado extends Error {}

async function chamaGeminiModelo(c: IaChamada, model: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    signal: c.signal,
    headers: { "Content-Type": "application/json", "x-goog-api-key": c.apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: c.system }] },
      contents: c.messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { maxOutputTokens: MAX_TOKENS },
    }),
  });
  if (!res.ok) {
    const msg = explica(res.status, await res.text());
    throw res.status === 503 || res.status === 500 || res.status === 404 ? new ErroLotado(msg) : new Error(msg);
  }
  const data = await res.json();
  const partes: { text?: string; thought?: boolean }[] = data?.candidates?.[0]?.content?.parts ?? [];
  const texto = partes.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
  c.onText?.(texto);
  return texto;
}

export function chamaIa(c: IaChamada): Promise<string> {
  if (!c.apiKey.trim()) return Promise.reject(new Error("Cole a sua chave de API primeiro."));
  switch (c.provider) {
    case "anthropic": return chamaClaude(c);
    case "openai": return chamaOpenAI(c);
    case "gemini": return chamaGemini(c);
  }
}
