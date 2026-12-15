"use client";

import { Dices, ShieldPlus } from "lucide-react";
import { baseDeathSavePenalty } from "@/lib/cyberpunk/criticalInjuries";
import { currentEmp, deathSaveSucceeds, isCyberpsycho, rollD, seriousThreshold } from "@/lib/cyberpunk/rules";
import { Button, Note, Panel, Stat } from "@/components/kit";
import { Vital, vars } from "./parts";
import { armorPenaltyOf, clamp, moveOf, woundOf, type TabProps } from "./sheetModel";

const WOUND_LABEL = { ok: "Ileso", leve: "Levemente ferido", grave: "Gravemente ferido (−2 em Ações)", mortal: "Mortalmente ferido" } as const;

/**
 * Faixa de vitais fixa acima de todas as abas: HP, Humanidade e Sorte ficam à
 * mão em qualquer tela da ficha, junto dos avisos que não podem passar batido
 * (ferimento mortal e ciberpsicose).
 */
export function VitalsBand({ sh, patch, push }: Pick<TabProps, "sh" | "patch" | "push">) {
  const wound = woundOf(sh);
  const dsPenalty = sh.deathSavePenalty + baseDeathSavePenalty(sh.criticalInjuries.map((c) => c.key));
  const empNow = currentEmp(sh.humanity);
  const move = moveOf(sh);
  const armorPen = armorPenaltyOf(sh);

  function rollDeathSave() {
    const natural = rollD(10);
    const ok = deathSaveSucceeds(sh.body, dsPenalty, natural);
    push({
      label: "Salvaguarda contra a Morte", total: natural, sides: 10,
      detail: `d10 ${natural} + penalidade ${dsPenalty} deve ficar abaixo de CORPO ${sh.body}${natural === 10 ? " (10 natural sempre falha)" : ""}`,
      tone: ok ? "success" : "fail", badge: ok ? "Sobrevive" : "Morre",
    });
    if (ok) patch({ deathSavePenalty: sh.deathSavePenalty + 1 });
  }

  return (
    <div className="k-stack">
      {wound.state === "mortal" && (
        <Note tone="bad">
          <b>Mortalmente ferido: salvaguarda a cada turno.</b>
          <p style={{ margin: "4px 0 10px" }}>
            Ações −4 e MOV −6. Role 1d10 e some a penalidade acumulada ({dsPenalty}); precisa ficar <b>abaixo</b> do CORPO ({sh.body}). Um 10 sempre falha.
            Estabilizar exige Primeiros Socorros ou Paramédico (DV {wound.stabilizeDv}).
          </p>
          <div className="cpx-actions">
            <Button variant="primary" icon={<Dices />} onClick={rollDeathSave}>Rolar salvaguarda</Button>
            <Button icon={<ShieldPlus />} onClick={() => patch({ hpCurrent: 1, deathSavePenalty: 0 })}>Estabilizado: voltar com 1 HP</Button>
          </div>
        </Note>
      )}
      {isCyberpsycho(sh.humanity) && (
        <Note tone="bad">
          <b>Ciberpsicose: Humanidade abaixo de zero.</b> O personagem perdeu o controle e, pela regra, passa a ser conduzido pelo Mestre até receber terapia.
        </Note>
      )}

      <Panel pad="tight" tone="glow">
        <div className="cpx-vitals">
          <Vital
            label="HP" cur={sh.hpCurrent} max={sh.hpMax} tone="auto"
            note={WOUND_LABEL[wound.state]}
            onDelta={(d) => patch({ hpCurrent: clamp(sh.hpCurrent + d, 0, sh.hpMax) })}
          />
          <Vital
            label="Humanidade" cur={sh.humanity} max={sh.humanityMax} min={-100} tone={sh.humanity < 0 ? "bad" : "mana"}
            note={`EMP ${empNow}`}
            onDelta={(d) => patch({ humanity: clamp(sh.humanity + d, -100, sh.humanityMax) })}
          />
          <Vital
            label="Sorte" cur={sh.luckCurrent} max={sh.luck} tone="accent"
            onDelta={(d) => patch({ luckCurrent: clamp(sh.luckCurrent + d, 0, sh.luck) })}
          />
        </div>
      </Panel>

      <div className="cpx-chips" style={vars({})}>
        <Stat label="MOV" value={move} sub={armorPen < 0 ? `armadura ${armorPen}` : undefined} />
        <Stat label="Grave abaixo de" value={seriousThreshold(sh.hpMax)} />
        <Stat label="Salvaguarda" value={`< ${sh.body}`} title="Rolar 1d10 abaixo do CORPO" />
        <Stat label="EMP atual" value={`${empNow}/${sh.emp}`} />
        <Stat label="Eurobucks" value={sh.eurobucks.toLocaleString("pt-BR")} />
        <Stat label="IP" value={sh.improvementPoints} title="Pontos de Melhoria" />
      </div>
    </div>
  );
}
