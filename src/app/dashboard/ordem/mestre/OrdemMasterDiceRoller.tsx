"use client";

import { DiceDesk } from "@/components/mesa/DiceDesk";

/** Rolador do Mestre: no d20, rola vários dados e vale o maior, como nos testes da Ordem. */
export function OrdemMasterDiceRoller() {
  return (
    <DiceDesk
      dice={[4, 6, 8, 10, 12, 20, 100]} firstDie={20} counts={[1, 2, 3, 4, 5, 6, 8, 10]}
      countLabel={(d) => (d === 20 ? "Quantidade de dados (vale o maior)" : "Quantidade de dados")}
      target={{ die: 20, label: "DT do teste", placeholder: "Ex.: 15", hint: (t) => `Sucesso se o resultado for ${t} ou mais` }}
      resolve={({ die, rolls, modifier, target }) => {
        const kept = die === 20 ? Math.max(...rolls) : null;
        const total = (kept ?? rolls.reduce((s, v) => s + v, 0)) + modifier;
        const detail = rolls.length > 1 ? `[${rolls.join(", ")}]${kept !== null ? ` → maior ${kept}` : ""}` : undefined;
        if (die !== 20 || target === null) return { total, detail };
        const good = total >= target;
        return { total, detail, target, verdict: { text: kept === 20 ? "Acerto crítico" : kept === 1 ? "Falha crítica" : good ? "Sucesso" : "Falha", good } };
      }}
    />
  );
}
