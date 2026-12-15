"use client";

import { useState } from "react";
import { Backpack, Crosshair, ScrollText, ShieldAlert } from "lucide-react";
import { Empty, Note, Orb, Panel, Stat, Tabs, Textarea } from "@/components/kit";
import { VitalBar } from "@/components/play/VitalBar";
import { RollHistory } from "@/components/play/RollHistory";
import { DicePanel, type DiceResult } from "@/components/play/DicePanel";
import { PLAY_THEME } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import {
  ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, SKILLS, peLimit, nexLevel, type AttrKey,
} from "@/lib/ordem/data";
import { SANITY_STATUS_LABEL } from "@/lib/ordem/sanity";
import type { ConfiguredItem } from "@/lib/ordem/modifications";
import type { RollOutcome } from "@/lib/dice/expression";
import {
  CursePricePanel, DegreeDot, DegreeLegend, GeneralCard, IdentityRead, ProtectionCard, RitualBook, StatusPanel, WeaponCard,
} from "./sheet-parts";
import { parse, type InsanityData, type Pool, type RollLog, type SheetCtx } from "./sheet-types";

type Bench = "testes" | "combate" | "rituais" | "estado";

export interface PlayActions {
  setPv: (v: Pool) => void;
  setPe: (v: Pool) => void;
  setSan: (v: Pool) => void;
  notes: string;
  setNotes: (v: string) => void;
  skillAttr: Record<string, AttrKey>;
  setSkillAttrFor: (id: string, k: AttrKey) => void;
  log: RollLog[];
  rollSkillRow: (id: string) => void;
  rollAttribute: (k: AttrKey) => void;
  rollDamage: (expr: string, label: string) => void;
  rollWeaponAttack: (item: ConfiguredItem) => void;
  logOutcome: (out: RollOutcome, label: string) => void;
  pushLog: (entry: Omit<RollLog, "id"> & { id?: number; faces?: number }) => void;
  clearLog: () => void;
  save: (payload: Record<string, unknown>) => void;
  onConditions: (v: string[]) => void;
  onInsanity: (v: InsanityData) => void;
}

/** Modo Jogar: vitais com controle no topo, testes e combate à esquerda, dados à direita. */
export function SheetPlay({ ctx, a }: { ctx: SheetCtx; a: PlayActions }) {
  const { character, sheet, origin, attrs, nex, pv, pe, san, skills, weapons, protections, generals, load, armorBonus, effectiveDefense, effectiveMove, background, sanStatus, lifeStat, conditions, insanity } = ctx;
  const [bench, setBench] = useState<Bench>("testes");

  const historico: PlayRollEntry[] = a.log.map((r) => ({
    id: r.id,
    label: r.label,
    total: r.total,
    detail: `[${r.dice.join(", ")}]${r.worstChosen ? " pior" : r.dice.length > 1 ? " maior" : ""}${r.bonus ? ` +${r.bonus}` : ""}`,
  }));

  /** Dano desconta os temporários antes dos pontos atuais. */
  function damage(v: Pool, set: (d: Pool) => void, keys: { cur: string; temp: string }, delta: number) {
    if (delta >= 0) {
      const next = { ...v, cur: v.cur + delta };
      set(next); a.save({ [keys.cur]: next.cur });
      return;
    }
    let restante = -delta;
    const doTemp = Math.min(v.temp, restante);
    restante -= doTemp;
    const next = { ...v, cur: v.cur - restante, temp: v.temp - doTemp };
    set(next); a.save({ [keys.cur]: next.cur, [keys.temp]: next.temp });
  }

  const hasGear = weapons.length > 0 || protections.length > 0 || generals.length > 0;
  const knownRituals = parse<string[]>(sheet.rituals, []);
  const isOccultist = sheet.className === "ocultista" && knownRituals.length > 0;

  const tabs = [
    { id: "testes" as const, label: "Testes", icon: <Crosshair /> },
    { id: "combate" as const, label: "Combate", icon: <Backpack /> },
    ...(isOccultist ? [{ id: "rituais" as const, label: "Rituais", icon: <ScrollText /> }] : []),
    { id: "estado" as const, label: "Estado", icon: <ShieldAlert />, count: conditions.length || undefined },
  ];

  return (
    <div className="k-stack ox-mode">
      {(lifeStat === "morrendo" || sanStatus === "insano") && (
        <Note tone="bad">
          {lifeStat === "morrendo"
            ? "Com 0 PV o agente cai e precisa de ajuda para se estabilizar."
            : SANITY_STATUS_LABEL[sanStatus]}
        </Note>
      )}

      <div className="k-grid ox-playvitals" style={{ "--k-min": "280px" } as React.CSSProperties}>
        <VitalBar
          label="Pontos de Vida" color="var(--danger)" cur={pv.cur} max={pv.max} temp={pv.temp}
          onDelta={(d) => damage(pv, a.setPv, { cur: "pvCurrent", temp: "pvTemp" }, d)}
          onTemp={(t) => { const n = { ...pv, temp: t }; a.setPv(n); a.save({ pvTemp: t }); }}
          onMaxChange={(m) => { const n = { ...pv, max: m }; a.setPv(n); a.save({ pvMax: m }); }}
          note={lifeStat === "morrendo" ? "Morrendo!" : lifeStat === "machucado" ? "Machucado" : undefined}
          warn={lifeStat === "morrendo"}
        />
        <VitalBar
          label="Pontos de Esforço" color={PLAY_THEME.ordem.accentLight} cur={pe.cur} max={pe.max} temp={pe.temp}
          onDelta={(d) => damage(pe, a.setPe, { cur: "peCurrent", temp: "peTemp" }, d)}
          onTemp={(t) => { const n = { ...pe, temp: t }; a.setPe(n); a.save({ peTemp: t }); }}
          onMaxChange={(m) => { const n = { ...pe, max: m }; a.setPe(n); a.save({ peMax: m }); }}
          note={`Limite de ${peLimit(nex)} PE por turno`}
        />
        <VitalBar
          label="Sanidade" color="var(--gold)" cur={san.cur} max={san.max} temp={san.temp}
          onDelta={(d) => damage(san, a.setSan, { cur: "sanCurrent", temp: "sanTemp" }, d)}
          onTemp={(t) => { const n = { ...san, temp: t }; a.setSan(n); a.save({ sanTemp: t }); }}
          onMaxChange={(m) => { const n = { ...san, max: m }; a.setSan(n); a.save({ sanMax: m }); }}
          note={SANITY_STATUS_LABEL[sanStatus]}
          warn={sanStatus !== "estavel"}
        />
      </div>

      <div className="k-grid ox-strip" style={{ "--k-min": "120px" } as React.CSSProperties}>
        <Stat label="NEX" value={`${nex}%`} sub={`nível ${nexLevel(nex)}`} accent />
        <Stat label="Defesa" value={effectiveDefense} sub={armorBonus > 0 ? `+${armorBonus}` : undefined} />
        <Stat label="Deslocamento" value={`${effectiveMove}m`} />
        <Stat label="Carga" value={`${load.used}/${load.capacity}`} sub={load.overloaded ? "sobrecarga" : undefined} />
        <Stat label="Prestígio" value={sheet.prestige ?? 0} />
      </div>

      <div className="k-split" style={{ "--k-aside": "360px" } as React.CSSProperties}>
        <div className="k-stack">
          <Tabs<Bench> label="Mesa de jogo" items={tabs} value={bench} onChange={setBench} />

          {bench === "testes" && (
            <>
              <Panel title="Atributos" actions={<span className="k-small">Toque para rolar</span>}>
                <div className="ox-orbs">
                  {ATTR_KEYS.map((k) => (
                    <Orb key={k} label={ATTR_ABBR[k]} value={attrs[k]} title={`Rolar ${ATTR_LABEL[k]}`} onClick={() => a.rollAttribute(k)} />
                  ))}
                </div>
              </Panel>
              <Panel title="Perícias" actions={<DegreeLegend />}>
                <p className="k-small ox-hint">Toque no nome para rolar. A sigla dourada é o atributo padrão; toque nela para testar com outro.</p>
                <div className="ox-skillgrid">
                  {SKILLS.map((s) => {
                    const degree = skills[s.id] ?? "destreinado";
                    const canRoll = !(s.trainedOnly && degree === "destreinado");
                    const chosen = (a.skillAttr[s.id] ?? s.attr) as AttrKey;
                    const isDefault = chosen === s.attr;
                    return (
                      <div key={s.id} className="ox-skill" data-trained={degree !== "destreinado" ? "" : undefined}>
                        <DegreeDot degree={degree} />
                        <button type="button" className="ox-skill__roll" disabled={!canRoll} onClick={() => a.rollSkillRow(s.id)}>
                          {s.name}{s.trainedOnly && <span title="Só quem é treinado pode usar" className="ox-skill__t"> •T</span>}
                        </button>
                        <button
                          type="button"
                          className="ox-attrbtn"
                          data-default={isDefault ? "" : undefined}
                          aria-label={`Atributo-base de ${s.name}: ${ATTR_LABEL[chosen]}. Toque para trocar.`}
                          title={isDefault ? `Padrão: ${ATTR_LABEL[chosen]}` : `Usando ${ATTR_LABEL[chosen]} (padrão: ${ATTR_LABEL[s.attr]})`}
                          onClick={() => a.setSkillAttrFor(s.id, ATTR_KEYS[(ATTR_KEYS.indexOf(chosen) + 1) % ATTR_KEYS.length])}
                        >
                          {ATTR_ABBR[chosen]}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            </>
          )}

          {bench === "combate" && (
            <>
              {hasGear ? (
                <Panel title="Equipamento">
                  <div className="k-stack">
                    <div className="k-grid" style={{ "--k-min": "250px" } as React.CSSProperties}>
                      {weapons.map((c, i) => <WeaponCard key={`w${i}`} item={c} onRollDamage={a.rollDamage} onAttack={a.rollWeaponAttack} />)}
                      {protections.map((c, i) => <ProtectionCard key={`p${i}`} item={c} />)}
                      {generals.map((c, i) => <GeneralCard key={`g${i}`} item={c} />)}
                    </div>
                    <CursePricePanel weapons={weapons} protections={protections} generals={generals} />
                  </div>
                </Panel>
              ) : (
                <Empty icon={<Backpack />} title="Mãos vazias">Nenhuma arma ou item na ficha. Adicione no modo Editar.</Empty>
              )}
              <CustomItemsPanel characterId={character.id} initial={character.customItems} onRoll={a.logOutcome} />
            </>
          )}

          {bench === "rituais" && (
            <Panel title="Rituais conhecidos"><RitualBook ids={knownRituals} nex={nex} pe={pe} /></Panel>
          )}

          {bench === "estado" && (
            <Panel title="Condições e insanidade">
              <StatusPanel conditions={conditions} insanity={insanity} sanStatus={sanStatus} onConditions={a.onConditions} onInsanity={a.onInsanity} />
            </Panel>
          )}
        </div>

        <aside className="k-stack">
          <Panel title="Dados" tone="glow">
            <DicePanel
              theme={PLAY_THEME.ordem}
              onRoll={(r: DiceResult) => a.pushLog({
                label: r.label, dice: r.rolls, chosen: r.kept, bonus: r.mod, total: r.total, worstChosen: false, faces: r.sides,
              })}
            />
          </Panel>
          <Panel title="Últimas rolagens"><RollHistory log={historico} onClear={a.clearLog} /></Panel>
          {origin && <Panel title={`Poder · ${origin.powerName}`}><p className="k-text">{origin.powerDesc}</p></Panel>}
          {(background.appearance || background.personality || background.history || background.objective) && (
            <Panel title="Identidade"><IdentityRead background={background} /></Panel>
          )}
          <Panel title="Anotações da sessão">
            <Textarea rows={6} aria-label="Anotações da sessão" placeholder="Pistas, nomes, contatos, o que o mestre disse…" value={a.notes} onChange={(e) => { a.setNotes(e.target.value); a.save({ notes: e.target.value }); }} />
          </Panel>
        </aside>
      </div>
    </div>
  );
}
