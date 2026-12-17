"use client";

import { useState } from "react";
import { ArrowDownUp, Plus, RotateCcw, ShieldMinus, SkipForward, Swords, Trash2, Zap } from "lucide-react";
import { Button, Empty, Field, IconButton, Input, Panel } from "@/components/kit";
import { InitiativeValue } from "@/components/party/InitiativeValue";
import { parseJsonField } from "@/lib/characterTransfer";
import { CONDITIONS, CATEGORY_COLOR } from "@/lib/ordem/conditions";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";
import type { OrdemCombatant } from "@/lib/ordem/ordemCampaignClient";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { ConditionPicker, ConditionTags, VitalStepper } from "@/components/mesa/Vitals";

const parseConditions = (json: unknown): string[] => {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
};
const OPTIONS = CONDITIONS.map((c) => ({ id: c.id, name: c.name, desc: c.desc, tone: CATEGORY_COLOR[c.category] }));
type Vital = "pv" | "pe" | "san";

export function OrdemInitiative({ api }: { api: OperacaoApi }) {
  const combatants = api.campaign.combatants;
  const [f, setF] = useState({ name: "", init: "", pv: "", pe: "", san: "", rd: "" });
  const [isPlayer, setIsPlayer] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const [condFor, setCondFor] = useState<string | null>(null);
  const set = (p: Partial<typeof f>) => setF((c) => ({ ...c, ...p }));

  async function add() {
    const name = f.name.trim();
    if (!name) return;
    const num = (v: string) => (v !== "" ? Number(v) : null);
    const init = f.init !== "" ? Number(f.init) : Math.floor(Math.random() * 20) + 1;
    const pv = num(f.pv), pe = num(f.pe), san = num(f.san);
    await api.addChild("combatants", {
      name, init, pv, maxPv: pv, pe, maxPe: pe, san, maxSan: san, rd: f.rd !== "" ? Number(f.rd) : 0,
      isPlayer, conditions: [], order: combatants.length,
    });
    setF({ name: "", init: "", pv: "", pe: "", san: "", rd: "" }); setIsPlayer(false);
  }

  function sortByInit() {
    const sorted = [...combatants].sort((a, b) => b.init - a.init);
    sorted.forEach((c, i) => { if (c.order !== i) api.editChild("combatants", c.id, { order: i }); });
  }
  function nextTurn() {
    if (combatants.length === 0) return;
    if (activeId === null) { setActiveId(combatants[0].id); return; }
    const next = (combatants.findIndex((c) => c.id === activeId) + 1) % combatants.length;
    if (next === 0) setRound((r) => r + 1);
    setActiveId(combatants[next].id);
  }
  function adjust(c: OrdemCombatant, field: Vital, delta: number) {
    const cur = c[field];
    if (cur === null) return;
    const max = field === "pv" ? c.maxPv : field === "pe" ? c.maxPe : c.maxSan;
    let next = Math.max(0, cur + delta);
    if (max !== null) next = Math.min(max, next);
    api.editChild("combatants", c.id, { [field]: next });
  }
  function applyDamage(c: OrdemCombatant, raw: number, ignoreRd: boolean) {
    if (c.pv === null) return;
    api.editChild("combatants", c.id, { pv: Math.max(0, c.pv - (ignoreRd ? raw : Math.max(0, raw - c.rd))) });
  }
  function toggle(c: OrdemCombatant, id: string) {
    const cur = parseConditions(c.conditions);
    api.editChild("combatants", c.id, { conditions: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
  }

  const vital = (c: OrdemCombatant, field: Vital, label: string, tone: "auto" | "accent" | "mana") => {
    const cur = c[field], max = field === "pv" ? c.maxPv : field === "pe" ? c.maxPe : c.maxSan;
    return cur === null || max === null ? null : <VitalStepper key={field} label={label} who={c.name} cur={cur} max={max} tone={tone} onStep={(d) => adjust(c, field, d)} />;
  };
  const active = combatants.find((c) => c.id === activeId);

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Swords />} title="Iniciativa" lead="A ordem em que cada um age. Mude o valor de alguém para reposicioná-lo; aplique dano já descontando a RD." />

      {combatants.length > 0 && (
        <div className="mesa-round">
          <div className="mesa-round__n"><small>Rodada</small><strong>{round}</strong></div>
          <div className="mesa-round__now"><small>Agora</small><span>{active ? active.name : "Ninguém ainda"}</span></div>
          <div className="k-row">
            <Button variant="primary" icon={<SkipForward />} onClick={nextTurn}>{activeId === null ? "Começar" : "Próxima ação"}</Button>
            <Button icon={<ArrowDownUp />} onClick={sortByInit}>Ordenar</Button>
            <Button variant="ghost" icon={<RotateCcw />} onClick={() => { setActiveId(null); setRound(1); }}>Zerar rodadas</Button>
          </div>
        </div>
      )}

      <div className="k-split" style={{ "--k-aside": "330px" } as React.CSSProperties}>
        {combatants.length === 0 ? (
          <Empty icon={<Swords />} title="Ninguém em cena">Adicione agentes e ameaças ao lado, ou leve uma criatura do bestiário direto para cá.</Empty>
        ) : (
          <div className="mesa-roster">
            {combatants.map((c) => {
              const conds = parseConditions(c.conditions);
              return (
                <div key={c.id} className="mesa-unit" data-active={c.id === activeId} data-side={c.isPlayer ? "pc" : "foe"}>
                  <div className="mesa-unit__row">
                    <div className="mesa-unit__init">INIC<InitiativeValue api={api} field="init" combatant={c} /></div>
                    <div className="mesa-unit__who">
                      <span className="mesa-unit__name">{c.name}</span>
                      <span className="mesa-unit__kind">{c.isPlayer ? "Agente" : "Criatura ou NPC"}{c.rd > 0 ? ` · RD ${c.rd}` : ""}</span>
                    </div>
                    <div className="mesa-unit__vitals">{vital(c, "pv", "PV", "auto")}{vital(c, "pe", "PE", "mana")}{vital(c, "san", "SAN", "accent")}</div>
                    <div className="mesa-unit__tools">
                      <DamageBox who={c.name} hasRd={c.rd > 0} onApply={(raw, ig) => applyDamage(c, raw, ig)} />
                      <Button size="sm" variant={conds.length ? "secondary" : "ghost"} icon={<Zap />} aria-expanded={condFor === c.id}
                        aria-label={`Condições de ${c.name}`} onClick={() => setCondFor(condFor === c.id ? null : c.id)}>Condições{conds.length ? ` (${conds.length})` : ""}</Button>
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
            <Field label="Nome" htmlFor="ini-nome"><Input id="ini-nome" value={f.name} placeholder="Ex.: Cultista 1" onChange={(e) => set({ name: e.target.value })} /></Field>
            <div className="mesa-cols mesa-cols--3">
              <Field label="Iniciativa" htmlFor="ini-init" hint="Vazio rola d20"><Input id="ini-init" numeric type="number" value={f.init} onChange={(e) => set({ init: e.target.value })} /></Field>
              <Field label="PV" htmlFor="ini-pv"><Input id="ini-pv" numeric type="number" value={f.pv} onChange={(e) => set({ pv: e.target.value })} /></Field>
              <Field label="PE" htmlFor="ini-pe"><Input id="ini-pe" numeric type="number" value={f.pe} onChange={(e) => set({ pe: e.target.value })} /></Field>
              <Field label="SAN" htmlFor="ini-san"><Input id="ini-san" numeric type="number" value={f.san} onChange={(e) => set({ san: e.target.value })} /></Field>
              <Field label="RD" htmlFor="ini-rd" hint="Redução de dano"><Input id="ini-rd" numeric type="number" value={f.rd} onChange={(e) => set({ rd: e.target.value })} /></Field>
            </div>
            <label className="mesa-check"><input type="checkbox" checked={isPlayer} onChange={(e) => setIsPlayer(e.target.checked)} />É um agente (jogador)</label>
            <Button type="submit" variant="primary" icon={<Plus />} disabled={!f.name.trim()}>Adicionar à ordem</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}

function DamageBox({ who, hasRd, onApply }: { who: string; hasRd: boolean; onApply: (raw: number, ignoreRd: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("");
  if (!open) return <Button size="sm" variant="ghost" icon={<ShieldMinus />} aria-label={`Aplicar dano em ${who}`} onClick={() => setOpen(true)}>Dano</Button>;
  const apply = (ignoreRd: boolean) => { const n = Number(val); if (Number.isFinite(n) && n > 0) onApply(n, ignoreRd); setVal(""); setOpen(false); };
  return (
    <span className="mesa-dmg">
      <Input numeric type="number" autoFocus value={val} placeholder="dano" aria-label={`Valor do dano em ${who}`} onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") apply(false); if (e.key === "Escape") setOpen(false); }} />
      <Button size="sm" variant="danger" title={hasRd ? "Descontando a RD" : "Aplicar o dano"} onClick={() => apply(false)}>{hasRd ? "− RD" : "Aplicar"}</Button>
      {hasRd && <Button size="sm" title="Dano cheio, sem descontar a RD" onClick={() => apply(true)}>Cru</Button>}
      <IconButton size="sm" label="Cancelar dano" onClick={() => setOpen(false)}><Trash2 /></IconButton>
    </span>
  );
}
