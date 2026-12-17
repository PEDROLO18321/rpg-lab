"use client";

import { useEffect, useRef, useState } from "react";
import type { ForgeView } from "./forge-ui";

/**
 * Etapas da Forja: onde o jogador está, até onde já pode pular e a rolagem da
 * ficha até a parte que a etapa preenche. `gaps[i]` é o que falta na etapa i
 * (null quando está completa); `headSteps` são as primeiras etapas que escrevem
 * no cabeçalho da ficha, sem seção própria para rolar.
 */
export function useSteps<S extends { id: string }>(steps: readonly S[], gaps: (string | null)[], headSteps: number) {
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [view, setView] = useState<ForgeView>("escolhas");
  const sheetRef = useRef<HTMLElement>(null);
  const top = () => window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

  useEffect(() => {
    top();
    const box = sheetRef.current;
    if (!box) return;
    const part = step >= headSteps ? box.querySelector<HTMLElement>(".fx-sec[data-now]") : null;
    const y = part ? part.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 12 : 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }, [step, headSteps]);

  function go(i: number) {
    setStep(i);
    setVisited((v) => Math.max(v, i));
    setView("escolhas");
  }

  // Dá para pular para qualquer etapa já vista, desde que nada antes dela falte.
  const firstGap = gaps.findIndex((g) => g !== null);
  const reach = Math.max(step, firstGap === -1 ? visited : Math.min(visited, firstGap));
  const indexOf = (id: string) => steps.findIndex((s) => s.id === id);

  return {
    step, go, visited, indexOf,
    id: steps[step].id as S["id"],
    /** Props de navegação da `ForgeFrame`. */
    frame: {
      steps, step, reach, onStep: go,
      pending: gaps[step], canAdvance: gaps[step] === null,
      onBack: () => go(Math.max(step - 1, 0)),
      onNext: () => go(Math.min(step + 1, steps.length - 1)),
      view, onView: (v: ForgeView) => { setView(v); top(); },
      sheetRef,
    },
    /** Estado ao vivo da ficha; a revisão não acende nenhuma parte. */
    live: {
      part: steps[step].id === "review" ? null : steps[step].id,
      canEdit: (p: string) => indexOf(p) >= 0 && indexOf(p) <= reach,
      onEdit: (p: string) => go(indexOf(p)),
    },
  };
}
