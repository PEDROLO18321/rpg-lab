// Regras do texto do chat, sem banco: servem ao servidor e à tela.
export const MAX_BODY = 1000;
export const MAX_CAMPAIGNS = 10;

/** Onde o chat foi aberto: a cena do Mapa (com o link, se for convidado), campanhas ou o site todo (amigos e mesas). */
export interface ChatContext { scene?: string | null; share?: string | null; campaigns?: string[]; global?: boolean }

/** Texto limpo para gravar, ou null se vazio ou longo demais. */
export function cleanBody(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const body = raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return body && body.length <= MAX_BODY ? body : null;
}

/** Lê o contexto do corpo do pedido sem confiar em nada dele. */
export function parseContext(body: Record<string, unknown>): ChatContext {
  const id = (v: unknown) => (typeof v === "string" && /^[\w-]{1,64}$/.test(v) ? v : null);
  const campaigns = Array.isArray(body.campaigns) ? body.campaigns.map(id).filter((v): v is string => !!v).slice(0, MAX_CAMPAIGNS) : [];
  return { scene: id(body.scene), share: id(body.share), campaigns, global: body.global === true };
}
