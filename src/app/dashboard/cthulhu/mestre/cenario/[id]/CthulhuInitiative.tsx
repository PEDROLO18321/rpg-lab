"use client";

import { useState } from "react";
import { ArrowDownUp, Plus, RotateCcw, SkipForward, Swords, Trash2, Zap } from "lucide-react";
import { Button, Empty, Field, IconButton, Input, Panel } from "@/components/kit";
import { InitiativeValue } from "@/components/party/InitiativeValue";
import { parseJsonField } from "@/lib/characterTransfer";
import { CTHULHU_STATES } from "@/lib/cthulhu/states";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";
import type { CthulhuCombatant } from "@/lib/cthulhu/cthulhuCampaignClient";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { ConditionPicker, ConditionTags, VitalStepper } from "@/components/mesa/Vitals";

const parseConditions = (json: unknown): string[] => {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
};
const OPTIONS = CTHULHU_STATES.map((s) => ({ id: s.id, name: s.name, desc: s.desc }));
type Vital = "hp" | "san" | "mp";

export function CthulhuInitiative({ api }: { api: CthulhuApi }) {
  const combatants = api.campaign.combatants;
  const [f, setF] = useState({ name: "", dex: "", hp: "", san: "", mp: "" });
  const [isPlayer, setIsPlayer] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const [condFor, setCondFor] = useState<string | null>(null);
  const set = (p: Partial<typeof f>) => setF((c) => ({ ...c, ...p }));

  async function add() {
    const name = f.name.trim();
    if (!name) return;
    const num = (v: string) => (v !== "" ? Number(v) : null);
    const dex = f.dex !== "" ? Number(f.dex) : Math.floor(Math.random() * 70) + 30;
    const hp = num(f.hp), san = num(f.san), mp = num(f.mp);
    await api.addChild("combatants", { name, dex, hp, maxHp: hp, san, maxSan: san, mp, maxMp: mp, conditions: [], isPlayer, order: combatants.length });
    setF({ name: "", dex: "", hp: "", san: "", mp: "" }); setIsPlayer(false);
  }

  function sortByDex() {
    const sorted = [...combatants].sort((a, b) => b.dex - a.dex);
    sorted.forEach((c, i) => { if (c.order !== i) api.editChild("combatants", c.id, { order: i }); });
  }
  function nextTurn() {
    if (combatants.length === 0) return;
    if (activeId === null) { setActiveId(combatants[0].id); return; }
    const next = (combatants.findIndex((c) => c.id === activeId) + 1) % combatants.length;
    if (next === 0) setRound((r) => r + 1);
    setActiveId(combatants[next].id);
  }
  function adjust(c: CthulhuCombatant, field: Vital, delta: number) {
    const cur = c[field];
    if (cur === null) return;
    const max = field === "hp" ? c.maxHp : field === "san" ? c.maxSan : c.maxMp;
    let next = Math.max(0, cur + delta);
    if (max !== null) next = Math.min(max, next);
    api.editChild("combatants", c.id, { [field]: next });
  }
  function toggle(c: CthulhuCombatant, id: string) {
    const cur = parseConditions(c.conditions);
    api.editChild("combatants", c.id, { conditions: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
  }

  const vital = (c: CthulhuCombatant, field: Vital, label: string, tone: "auto" | "accent" | "mana") => {
    const cur = c[field], max = field === "hp" ? c.maxHp : field === "san" ? c.maxSan : c.maxMp;
    return cur === null || max === null ? null : <VitalStepper key={field} label={label} who={c.name} cur={cur} max={max} tone={tone} onStep={(d) => adjust(c, field, d)} />;
  };
  const active = combatants.find((c) => c.id === activeId);

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Swords />} title="Iniciativa" lead="A ordem de ação do combate. Mude o valor de DES de alguém para reposicioná-lo; ajuste PV, SAN e PM sem sair da cena." />

      {combatants.length > 0 && (
        <div className="mesa-round">
          <div className="mesa-round__n"><small>Rodada</small><strong>{round}</strong></div>
          <div className="mesa-round__now"><small>Agora</small><span>{active ? active.name : "Ninguém ainda"}</span></div>
          <div className="k-row">
            <Button variant="primary" icon={<SkipForward />} onClick={nextTurn}>{activeId === null ? "Começar" : "Próxima ação"}</Button>
            <Button icon={<ArrowDownUp />} onClick={sortByDex}>Ordenar por DES</Button>
            <Button variant="ghost" icon={<RotateCcw />} onClick={() => { setActiveId(null); setRound(1); }}>Zerar rodadas</Button>
          </div>
        </div>
      )}

      <div className="k-split" style={{ "--k-aside": "320px" } as React.CSSProperties}>
        {combatants.length === 0 ? (
          <Empty icon={<Swords />} title="Nenhum combatente em cena">Adicione investigadores e criaturas ao lado, ou leve uma criatura do bestiário direto para cá.</Empty>
        ) : (
          <div className="mesa-roster">
            {combatants.map((c) => {
              const conds = parseConditions(c.conditions);
              return (
                <div key={c.id} className="mesa-unit" data-active={c.id === activeId} data-side={c.isPlayer ? "pc" : "foe"}>
                  <div className="mesa-unit__row">
                    <div className="mesa-unit__init">DES<InitiativeValue api={api} field="dex" combatant={c} /></div>
                    <div className="mesa-unit__who">
                      <span className="mesa-unit__name">{c.name}</span>
                      <span className="mesa-unit__kind">{c.isPlayer ? "Investigador" : "Criatura ou NPC"}</span>
                    </div>
                    <div className="mesa-unit__vitals">{vital(c, "hp", "PV", "auto")}{vital(c, "san", "SAN", "accent")}{vital(c, "mp", "PM", "mana")}</div>
                    <div className="mesa-unit__tools">
                      <Button size="sm" variant={conds.length ? "secondary" : "ghost"} icon={<Zap />} aria-expanded={condFor === c.id}
                        aria-label={`Estados de ${c.name}`} onClick={() => setCondFor(condFor === c.id ? null : c.id)}>Estados{conds.length ? ` (${conds.length})` : ""}</Button>
                      <IconButton size="sm" label={`Tirar ${c.name} da iniciativa`} onClick={() => api.removeChild("combatants", c.id)}><Trash2 /></IconButton>
                    </div>
                  </div>
                  <ConditionTags who={c.name} active={conds} options={OPTIONS} onToggle={(id) => toggle(c, id)} />
                  {condFor === c.id && <ConditionPicker who={c.name} active={conds} options={OPTIONS} onToggle={(id) => toggle(c, id)} />}
                </div>
              );
            })}
          </div>
        )}

        <Panel title="Pôr em cena" eyebrow="Novo combatente">
          <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <Field label="Nome" htmlFor="ini-nome"><Input id="ini-nome" value={f.name} placeholder="Ex.: Cultista, Carniçal" onChange={(e) => set({ name: e.target.value })} /></Field>
            <div className="mesa-cols mesa-cols--3">
              <Field label="DES" htmlFor="ini-dex" hint="Vazio sorteia"><Input id="ini-dex" numeric type="number" value={f.dex} onChange={(e) => set({ dex: e.target.value })} /></Field>
              <Field label="PV" htmlFor="ini-pv"><Input id="ini-pv" numeric type="number" value={f.hp} onChange={(e) => set({ hp: e.target.value })} /></Field>
              <Field label="SAN" htmlFor="ini-san"><Input id="ini-san" numeric type="number" value={f.san} onChange={(e) => set({ san: e.target.value })} /></Field>
              <Field label="PM" htmlFor="ini-pm" hint="Pontos de magia"><Input id="ini-pm" numeric type="number" value={f.mp} onChange={(e) => set({ mp: e.target.value })} /></Field>
            </div>
            <label className="mesa-check"><input type="checkbox" checked={isPlayer} onChange={(e) => setIsPlayer(e.target.checked)} />É um investigador (jogador)</label>
            <Button type="submit" variant="primary" icon={<Plus />} disabled={!f.name.trim()}>Adicionar à ordem</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
