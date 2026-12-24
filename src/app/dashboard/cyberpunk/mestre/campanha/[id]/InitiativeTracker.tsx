"use client";

import { useId, useState } from "react";
import { ChevronsRight, Dices, HeartPulse, RotateCcw, ShieldPlus, Swords, Trash2, UserPlus, X, Zap } from "lucide-react";
import { Badge, Button, Chip, Empty, Field, IconButton, Input, Meter, Panel, Select } from "@/components/kit";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import type { CyberpunkCombatant, CyberpunkNpc } from "@/lib/cyberpunk/cyberpunkCampaignClient";
import { rollInitiative, seriousThreshold, woundState } from "@/lib/cyberpunk/rules";
import { InitiativeValue } from "@/components/party/InitiativeValue";
import { ToolHead } from "./mesa-parts";

const WOUND_TONE = { ok: "good", leve: "accent", grave: "gold", mortal: "bad" } as const;
const WOUND_LABEL = { ok: "Ileso", leve: "Leve", grave: "Grave", mortal: "Mortal" } as const;

export function InitiativeTracker({ api }: { api: CyberpunkApi }) {
  const { combatants, npcs } = api.campaign;
  const uid = useId();
  const [name, setName] = useState("");
  const [ref, setRef] = useState(6);
  const [hp, setHp] = useState(35);
  const [spHead, setSpHead] = useState(7);
  const [spBody, setSpBody] = useState(7);
  const [isPlayer, setIsPlayer] = useState(false);
  const [npcPick, setNpcPick] = useState("");
  const [turnId, setTurnId] = useState("");
  const [round, setRound] = useState(1);
  const [cond, setCond] = useState<Record<string, string>>({});
  const [dmg, setDmg] = useState<Record<string, string>>({});
  // O banco guarda só a iniciativa final; o REF de cada um fica na tela para o botão de rolar de novo.
  const [refs, setRefs] = useState<Record<string, number>>({});

  const sorted = [...combatants].sort((a, b) => b.initiative - a.initiative);
  // Guarda quem está na vez, e não a posição: trocar a iniciativa de alguém não passa o turno.
  const turn = Math.max(0, sorted.findIndex((c) => c.id === turnId));
  const current = sorted[turn];

  async function add() {
    if (!name.trim()) return;
    const c = await api.addChild<CyberpunkCombatant>("combatants", {
      name: name.trim(), initiative: rollInitiative(ref), hp, maxHp: hp, spHead, spBody, isPlayer, conditions: [], order: combatants.length,
    });
    setRefs((r) => ({ ...r, [c.id]: ref }));
    setName("");
  }

  async function addNpc() {
    const n: CyberpunkNpc | undefined = npcs.find((x) => x.id === npcPick);
    if (!n) return;
    const c = await api.addChild<CyberpunkCombatant>("combatants", {
      name: n.name, initiative: rollInitiative(n.ref ?? 0), hp: n.hp ?? n.hpMax ?? 0, maxHp: n.hpMax ?? n.hp ?? 0,
      spHead: n.spHead, spBody: n.spBody, isPlayer: false, conditions: [], order: combatants.length,
    });
    setRefs((r) => ({ ...r, [c.id]: n.ref ?? 0 }));
    setNpcPick("");
  }

  function reroll(c: CyberpunkCombatant) {
    api.editChild("combatants", c.id, { initiative: rollInitiative(refs[c.id] ?? 0) });
  }

  function hit(c: CyberpunkCombatant, sign: 1 | -1) {
    const n = Math.max(0, parseInt(dmg[c.id] ?? "") || 0) * sign;
    if (!n) return;
    const max = c.maxHp ?? Number.MAX_SAFE_INTEGER;
    api.editChild("combatants", c.id, { hp: Math.max(0, Math.min(max, (c.hp ?? 0) + n)) });
    setDmg((d) => ({ ...d, [c.id]: "" }));
  }

  function addCondition(c: CyberpunkCombatant) {
    const t = (cond[c.id] ?? "").trim();
    if (!t || c.conditions.includes(t)) return;
    api.editChild("combatants", c.id, { conditions: [...c.conditions, t] });
    setCond((m) => ({ ...m, [c.id]: "" }));
  }

  function nextTurn() {
    if (!sorted.length) return;
    const next = (turn + 1) % sorted.length;
    if (next === 0) setRound((r) => r + 1);
    setTurnId(sorted[next].id);
  }

  return (
    <div className="cpm-tool">
      <ToolHead
        icon={<Swords />}
        title="Iniciativa"
        lead="Iniciativa = REF + 1d10: quem fizer mais age primeiro. O HP desce com o dano que passa da armadura."
      />

      <div className="k-split" style={{ "--k-aside": "340px" } as React.CSSProperties}>
        <div className="k-stack">
          {sorted.length > 0 && (
            <Panel pad="tight">
              <div className="cpm-turnbar">
                <div className="cpm-round"><b>{round}</b><span>Rodada</span></div>
                <div className="cpm-turnbar__now"><span>Na vez</span><strong>{current?.name}</strong></div>
                <div className="k-row">
                  <Button variant="primary" icon={<ChevronsRight />} onClick={nextTurn}>Passar a vez</Button>
                  <IconButton label="Zerar rodada e turno" onClick={() => { setTurnId(""); setRound(1); }}><RotateCcw /></IconButton>
                </div>
              </div>
            </Panel>
          )}

          {sorted.length === 0 ? (
            <Panel>
              <Empty icon={<Swords />} title="Ninguém na cena">Cadastre combatentes ao lado, puxe um NPC da mesa ou traga ameaças do Bestiário.</Empty>
            </Panel>
          ) : (
            <ul className="cpm-actors k-stagger">
              {sorted.map((c, i) => {
                const w = woundState(c.hp ?? 0, c.maxHp ?? c.hp ?? 1);
                const active = current?.id === c.id;
                return (
                  <li key={c.id} className="cpm-actor" data-active={active || undefined} data-pc={c.isPlayer || undefined} style={{ "--i": Math.min(i, 8) } as React.CSSProperties}>
                    <div className="cpm-actor__top">
                      <span className="cpm-init"><InitiativeValue api={api} field="initiative" combatant={c} /></span>
                      <div className="cpm-actor__who">
                        <strong>{c.name}</strong>
                        <span>{c.isPlayer ? "Jogador" : "Ameaça"} · PA {c.spHead}/{c.spBody}{active ? " · agindo agora" : ""}</span>
                      </div>
                      <Badge tone={WOUND_TONE[w.state]} icon={<HeartPulse />}>{WOUND_LABEL[w.state]}</Badge>
                      <IconButton label={`Tirar ${c.name} da cena`} onClick={() => api.removeChild("combatants", c.id)}><Trash2 /></IconButton>
                    </div>

                    <Meter label="HP" value={c.hp ?? 0} max={c.maxHp ?? c.hp ?? 1} tone="auto" display={`${c.hp ?? 0} / ${c.maxHp ?? "?"} · grave abaixo de ${seriousThreshold(c.maxHp ?? c.hp ?? 0)}`} />

                    <div className="cpm-hit">
                      <Input aria-label={`Valor de dano ou cura para ${c.name}`} numeric type="number" min={0} value={dmg[c.id] ?? ""} placeholder="Valor" onChange={(e) => setDmg((d) => ({ ...d, [c.id]: e.target.value }))} onKeyDown={(e) => { if (e.key === "Enter") hit(c, -1); }} />
                      <Button variant="danger" icon={<Zap />} onClick={() => hit(c, -1)}>Dano</Button>
                      <Button icon={<ShieldPlus />} onClick={() => hit(c, 1)}>Cura</Button>
                    </div>

                    <div className="cpm-tags">
                      <span className="cpm-ref"><span aria-hidden>REF</span>
                        <Input numeric type="number" aria-label={`REF de ${c.name}`} value={refs[c.id] ?? 0} onChange={(e) => setRefs((r) => ({ ...r, [c.id]: parseInt(e.target.value) || 0 }))} />
                      </span>
                      <Button size="sm" icon={<Dices />} onClick={() => reroll(c)}>Rolar iniciativa</Button>
                      {c.conditions.map((t) => (
                        <Chip key={t} on title="Clique ou toque para remover" onClick={() => api.editChild("combatants", c.id, { conditions: c.conditions.filter((x) => x !== t) })}>{t}<X /></Chip>
                      ))}
                      <Input className="cpm-cond" aria-label={`Nova condição de ${c.name}`} value={cond[c.id] ?? ""} placeholder="+ condição" onChange={(e) => setCond((m) => ({ ...m, [c.id]: e.target.value }))} onKeyDown={(e) => { if (e.key === "Enter") addCondition(c); }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Panel title="Entrar na cena" eyebrow="Novo combatente" tone="glow">
          <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <Field label="Nome" htmlFor={`${uid}-n`}>
              <Input id={`${uid}-n`} value={name} maxLength={60} placeholder="Ex: Capanga da gangue" onChange={(e) => setName(e.target.value)} />
            </Field>
            <div className="cpm-form2">
              <Field label="REF" htmlFor={`${uid}-r`}><Input id={`${uid}-r`} numeric type="number" value={ref} onChange={(e) => setRef(parseInt(e.target.value) || 0)} /></Field>
              <Field label="HP" htmlFor={`${uid}-h`}><Input id={`${uid}-h`} numeric type="number" min={1} value={hp} onChange={(e) => setHp(parseInt(e.target.value) || 1)} /></Field>
              <Field label="PA cabeça" htmlFor={`${uid}-ph`}><Input id={`${uid}-ph`} numeric type="number" min={0} value={spHead} onChange={(e) => setSpHead(parseInt(e.target.value) || 0)} /></Field>
              <Field label="PA corpo" htmlFor={`${uid}-pb`}><Input id={`${uid}-pb`} numeric type="number" min={0} value={spBody} onChange={(e) => setSpBody(parseInt(e.target.value) || 0)} /></Field>
            </div>
            <label className="cpm-check"><input type="checkbox" checked={isPlayer} onChange={(e) => setIsPlayer(e.target.checked)} /> É um personagem de jogador</label>
            <Button type="submit" variant="primary" block icon={<UserPlus />} disabled={!name.trim()}>Adicionar à cena</Button>
          </form>
          {npcs.length > 0 && (
            <div className="k-stack" style={{ marginTop: "var(--sp-4)" }}>
              <hr className="k-divider" />
              <Field label="Ou traga um NPC da mesa" htmlFor={`${uid}-np`}>
                <Select id={`${uid}-np`} value={npcPick} onChange={(e) => setNpcPick(e.target.value)}>
                  <option value="">Escolher NPC…</option>
                  {npcs.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
                </Select>
              </Field>
              <Button icon={<UserPlus />} disabled={!npcPick} onClick={addNpc}>Trazer NPC</Button>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
