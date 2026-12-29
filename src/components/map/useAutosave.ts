"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MapBoard } from "@/lib/map/board";
import { applyOps, diffBoard, type BoardOp } from "@/lib/map/ops";
import type { MapScene } from "@/lib/map/service";
import type { MapAction, Presence, SyncReply } from "@/lib/map/sync";

/** Erro já com a mensagem do servidor, pronta para a tela. */
export async function callMaps<T>(path: string, method: string, body?: unknown, keepalive = false): Promise<T> {
  const res = await fetch(`/api/maps${path}`, {
    method, keepalive,
    ...(body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Não foi possível falar com o servidor.");
  return data;
}

/** O que esta pessoa está fazendo agora, mandado a cada volta. */
export interface MyPresence {
  x: number | null;
  y: number | null;
  action: MapAction;
  tokenId: string | null;
  drag: { x: number; y: number } | null;
}

/** Intervalo entre voltas: rápido com gente mexendo, devagar sozinho, parado com a aba escondida. */
const PACE = { pending: 120, busy: 450, together: 900, alone: 2500, hidden: 5000 };
const UNDO_LIMIT = 40;

/**
 * Cena aberta e sincronizada com quem mais estiver nela. Cada mudança vira uma
 * lista de operações por peça (lib/map/ops.ts); o servidor junta as de todos e
 * devolve o tabuleiro atualizado. O que ainda não foi aceito é refeito por cima
 * do que chegou, para a tela não piscar de volta.
 */
export function useSceneSync(sceneId: string | null, share: string | null) {
  const [scene, setScene] = useState<MapScene | null>(null);
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const [error, setError] = useState("");
  const [presence, setPresence] = useState<Presence[]>([]);
  const [players, setPlayers] = useState<Record<string, string>>({});
  const [mine, setMine] = useState<string[]>([]);
  const [table, setTable] = useState<SyncReply["table"] | null>(null);
  const [undoSize, setUndoSize] = useState(0);

  const server = useRef<{ board: MapBoard; version: number } | null>(null);
  const local = useRef<MapBoard | null>(null);
  const queued = useRef<BoardOp[]>([]);
  const undos = useRef<BoardOp[][]>([]);
  const me = useRef<MyPresence>({ x: null, y: null, action: "", tokenId: null, drag: null });
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const crowd = useRef(0);
  const imageAt = useRef<string | null>(null);
  const tick = useRef<() => Promise<void>>(async () => {});

  const query = share ? `?share=${encodeURIComponent(share)}` : "";

  // Outra cena: a tela da anterior some na hora, sem esperar o carregamento.
  const [openFor, setOpenFor] = useState(sceneId);
  if (openFor !== sceneId) {
    setOpenFor(sceneId);
    setScene(null);
    setPresence([]);
    setError("");
    setUndoSize(0);
  }

  const show = useCallback((board: MapBoard) => {
    local.current = board;
    setScene((s) => s && { ...s, board });
  }, []);

  const schedule = useCallback((ms?: number) => {
    clearTimeout(timer.current);
    const pace = queued.current.length ? PACE.pending
      : typeof document !== "undefined" && document.visibilityState !== "visible" ? PACE.hidden
        : me.current.action ? PACE.busy
          : crowd.current ? PACE.together : PACE.alone;
    timer.current = setTimeout(() => tick.current(), ms ?? pace);
  }, []);

  // Abre a cena e começa as voltas; trocar de cena manda o que faltou da anterior.
  useEffect(() => {
    if (!sceneId) return;
    let alive = true;
    server.current = null;
    local.current = null;
    queued.current = [];
    undos.current = [];

    tick.current = async () => {
      if (!alive || busy.current || !server.current) return schedule();
      if (document.visibilityState !== "visible" && !queued.current.length) return schedule();
      busy.current = true;
      const sending = queued.current;
      queued.current = [];
      try {
        const reply = await callMaps<SyncReply>(`/${sceneId}/sync${query}`, "POST", {
          since: server.current.version, ops: sending, presence: me.current,
        });
        if (!alive) return;
        if (reply.board) {
          server.current = { board: reply.board, version: reply.version };
          if (reply.players) setPlayers(reply.players);
          if (reply.mine) setMine(reply.mine);
        }
        // Mudança recusada (quem só vê) some; a que ainda não foi volta por cima.
        if (reply.board || sending.length) show(queued.current.length ? applyOps(server.current.board, queued.current) : server.current.board);
        crowd.current = reply.presence.length;
        setPresence(reply.presence);
        if (reply.table) setTable(reply.table);
        if (reply.imageAt !== imageAt.current) {
          imageAt.current = reply.imageAt;
          callMaps<{ scene: MapScene }>(`/${sceneId}${query}`, "GET")
            .then(({ scene: fresh }) => { if (alive) setScene((s) => s && { ...s, image: fresh.image, imageAt: fresh.imageAt }); })
            .catch(() => {});
        }
        setStatus(queued.current.length ? "saving" : "saved");
      } catch {
        if (!alive) return;
        queued.current = [...sending, ...queued.current];
        setStatus("error");
      } finally {
        busy.current = false;
        if (alive) schedule();
      }
    };

    callMaps<{ scene: MapScene }>(`/${sceneId}${query}`, "GET")
      .then(({ scene: loaded }) => {
        if (!alive) return;
        server.current = { board: loaded.board, version: loaded.version };
        local.current = loaded.board;
        imageAt.current = loaded.imageAt;
        setScene(loaded);
        tick.current();
      })
      .catch((e: Error) => { if (alive) setError(e.message); });

    const wake = () => schedule(0);
    document.addEventListener("visibilitychange", wake);
    // Fechar a aba não pode perder o último movimento.
    const leave = () => {
      if (queued.current.length && server.current) {
        callMaps(`/${sceneId}/sync${query}`, "POST", { since: server.current.version, ops: queued.current, presence: me.current }, true).catch(() => {});
        queued.current = [];
      }
    };
    window.addEventListener("pagehide", leave);
    return () => {
      alive = false;
      clearTimeout(timer.current);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [sceneId, query, schedule, show]);

  /** Troca o tabuleiro pelo novo e manda só a diferença. */
  const change = useCallback((next: MapBoard) => {
    const now = local.current;
    if (!now) return;
    const ops = diffBoard(now, next);
    if (!ops.length) return;
    undos.current = [...undos.current.slice(-(UNDO_LIMIT - 1)), diffBoard(next, now)];
    setUndoSize(undos.current.length);
    queued.current = [...queued.current, ...ops];
    setStatus("saving");
    show(next);
    schedule();
  }, [schedule, show]);

  /** Desfaz o último passo desta pessoa, sem apagar o que os outros fizeram depois. */
  const undo = useCallback(() => {
    const back = undos.current.pop();
    setUndoSize(undos.current.length);
    if (!back || !local.current) return;
    queued.current = [...queued.current, ...back];
    setStatus("saving");
    show(applyOps(local.current, back));
    schedule();
  }, [schedule, show]);

  /** Presença: guardada em ref, sem desenhar de novo; começar ou parar um gesto apressa a volta. */
  const point = useCallback((p: Partial<MyPresence>) => {
    const was = me.current.action;
    me.current = { ...me.current, ...p };
    if (was !== me.current.action) schedule(was ? 0 : undefined);
  }, [schedule]);

  /** Manda agora o que falta e espera terminar. */
  const flush = useCallback(async () => {
    for (let i = 0; i < 20 && (busy.current || queued.current.length); i++) {
      if (!busy.current) await tick.current();
      else await new Promise((r) => setTimeout(r, 100));
    }
  }, []);

  const retry = useCallback(() => schedule(0), [schedule]);

  return { scene, setScene, status, error, presence, players, mine, table, change, undo, canUndo: undoSize > 0, point, flush, retry };
}
