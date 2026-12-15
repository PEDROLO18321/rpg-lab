// Contrato mínimo que as peças compartilhadas da Mesa exigem da campanha.
// Cada peça pede só o recurso que usa (`"clocks"`, `"clues"`…): assim a API de
// qualquer sistema serve, porque o parâmetro `resource` dela é uma união maior.

export type Mutations<R extends string> = {
  addChild: <T = unknown>(resource: R, data: Record<string, unknown>) => Promise<T>;
  editChild: (resource: R, id: string, data: Record<string, unknown>) => Promise<void>;
  removeChild: (resource: R, id: string) => Promise<void>;
};

export interface SessionLite {
  id: string; number: number; name: string; objective: string;
  events: string; summary: string; sessionDate: string;
}

export function sessionLabel(s: Pick<SessionLite, "number" | "name">): string {
  return `Sessão ${s.number}${s.name ? ` · ${s.name}` : ""}`;
}

/** Nome do vínculo de um item/pista com a sessão em que apareceu. */
export function sessionName(sessions: SessionLite[], id: string | null): string {
  if (!id) return "Geral";
  const s = sessions.find((x) => x.id === id);
  return s ? sessionLabel(s) : "Sessão";
}

export type ClockKind = "ameaca" | "missao" | "neutro";
export interface ClockLite { id: string; name: string; segments: number; filled: number; kind: ClockKind; notes: string }
export interface ClueLite { id: string; title: string; content: string; source: string; discovered: boolean; sessionId: string | null }
