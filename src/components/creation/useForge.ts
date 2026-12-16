"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ForgePreview } from "@/lib/forgePreview";
import { PHASE_MS, SEAL_MS, wait, type ForgePhase } from "./forgePhases";

export interface ForgeRun {
  /** O que saiu no sorteio; vazio enquanto o servidor ainda decide. */
  preview: ForgePreview | null;
  /** Progresso real, quando houver (ex.: "Nível 7 de 12"). */
  detail: string | null;
  /** A ficha já está salva e completa. */
  ready: boolean;
}

export interface ForgeTell {
  /** Mostra o que foi sorteado. Chamar de novo só atualiza os valores. */
  show: (preview: ForgePreview) => void;
  detail: (text: string) => void;
}

// Conduz o sorteio dos seis sistemas: abre a animação, espera a ficha ser salva e
// preenchida na tela, e só então leva até ela.
export function useForge(phases: ForgePhase[]) {
  const router = useRouter();
  const [run, setRun] = useState<ForgeRun | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** `work` cria o personagem e devolve o endereço da ficha. */
  async function start(work: (tell: ForgeTell) => Promise<string>, fallback: string) {
    setError(null);
    setRun({ preview: null, detail: null, ready: false });
    let shown: Promise<void> | null = null;
    const update = (part: Partial<ForgeRun>) => setRun((r) => r && { ...r, ...part });
    try {
      const url = await work({
        show: (preview) => { shown ??= wait((phases.length - 1) * PHASE_MS); update({ preview }); },
        detail: (detail) => update({ detail }),
      });
      update({ ready: true, detail: null });
      await shown;
      await wait(SEAL_MS);
      router.push(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : fallback);
      setRun(null);
    }
  }

  return { run, error, start, loading: run !== null };
}
