"use client";

import { DiceDesk } from "@/components/mesa/DiceDesk";

/** Rolador do Guardião: d% contra o valor da perícia, com graus de sucesso. */
export function GuardianDiceRoller() {
  return (
    <DiceDesk
      dice={[3, 6, 8, 10, 100]} firstDie={100} counts={[1, 2, 3, 4, 6, 8, 10]}
      countLabel={() => "Quantidade de dados"}
      target={{ die: 100, label: "Valor da perícia", placeholder: "Ex.: 65", hint: (t) => `Difícil ≤ ${Math.floor(t / 2)} · Extremo ≤ ${Math.floor(t / 5)}` }}
      resolve={({ rolls, modifier, target }) => {
        const total = rolls.reduce((s, v) => s + v, 0) + modifier;
        if (target === null) return { total };
        const text = total <= target
          ? total <= Math.floor(target / 5) ? "Sucesso extremo" : total <= Math.floor(target / 2) ? "Sucesso difícil" : "Sucesso"
          : total === 100 ? "Falha crítica" : "Falha";
        return { total, target, verdict: { text, good: total <= target } };
      }}
    />
  );
}
