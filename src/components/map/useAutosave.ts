"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MapBoard } from "@/lib/map/board";

const WAIT_MS = 700;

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

/**
 * Salva o tabuleiro sozinho. Guarda só a última versão e manda uma por vez, para
 * uma gravação lenta não chegar depois da mais nova e desfazer o que já valia.
 */
export function useAutosave() {
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const job = useRef<{ id: string; board: MapBoard } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const line = useRef(Promise.resolve());

  const send = useCallback(async (leaving: boolean) => {
    const next = job.current;
    if (!next) return;
    job.current = null;
    try {
      await callMaps(`/${next.id}`, "PATCH", { board: next.board }, leaving);
      if (!job.current) setStatus("saved");
    } catch {
      job.current ??= next;
      setStatus("error");
    }
  }, []);

  /** Manda agora o que falta e espera terminar. */
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    line.current = line.current.then(() => send(false));
    return line.current;
  }, [send]);

  const queue = useCallback((id: string, board: MapBoard) => {
    job.current = { id, board };
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, WAIT_MS);
  }, [flush]);

  // Fechar a aba ou sair da tela não pode perder o último movimento.
  useEffect(() => {
    const leave = () => { clearTimeout(timer.current); send(true); };
    window.addEventListener("pagehide", leave);
    return () => { window.removeEventListener("pagehide", leave); leave(); };
  }, [send]);

  return { status, queue, flush };
}
