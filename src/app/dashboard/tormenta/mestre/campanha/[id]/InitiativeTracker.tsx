"use client";

import { useState } from "react";
import { ArrowDownUp, Play, Plus, RotateCcw, ShieldAlert, Swords, Trash2 } from "lucide-react";
import { Badge, Button, Chip, Empty, IconButton, Input, Meter, Note, Panel } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import type { TormentaCombatant } from "@/lib/tormenta/tormentaCampaignClient";
import { InitiativeValue } from "@/components/party/InitiativeValue";
import { parseJsonField } from "@/lib/characterTransfer";
import { CONDITIONS, CONDITION_BY_ID } from "@/lib/tormenta/conditions";
import { aplicar, expirar, lerCondicao, remover, situacao } from "@/lib/tormenta/rodadas";
import { TextField, ToolHead } from "../../mesa-ui";

function rollD20() { return Math.floor(Math.random() * 20) + 1; }

function parseConditions(json: unknown): string[] {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
}

export function InitiativeTracker({ api }: { api: TormentaApi }) {
  const combatants = api.campaign.combatants;
  const [name, setName] = useState("");
  const [initVal, setInitVal] = useState("");
  const [pv, setPv] = useState("");
  const [pm, setPm] = useState("");
  const [defense, setDefense] = useState("");
  const [isPlayer, setIsPlayer] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  // A rodada sobrevive a recarregar a página; a chave não pode mudar.
  const chave = `rpglab:t20:rodada:${api.campaign.id}`;
  const [round, setRoundState] = useState(() => {
    try { return Number(localStorage.getItem(chave)) || 1; } catch { return 1; }
  });
  const setRound = (n: number | ((r: number) => number)) => setRoundState((r) => {
    const v = typeof n === "function" ? n(r) : n;
    try { localStorage.setItem(chave, String(v)); } catch { /* sem storage */ }
    return v;
  });
  const [condFor, setCondFor] = useState<string | null>(null);
  const [duracao, setDuracao] = useState("");
  const [log, setLog] = useState<string[]>([]);

  async function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const initiative = initVal !== "" ? Number(initVal) : rollD20();
    const pvNum = pv !== "" ? Number(pv) : null;
    const pmNum = pm !== "" ? Number(pm) : null;
    await api.addChild("combatants", {
      name: trimmed, initiative, pv: pvNum, maxPv: pvNum, pm: pmNum, maxPm: pmNum,
      defense: defense !== "" ? Number(defense) : null, conditions: [], isPlayer, order: combatants.length,
    });
    setName(""); setInitVal(""); setPv(""); setPm(""); setDefense(""); setIsPlayer(false);
  }

  function sortByInit() {
    const sorted = [...combatants].sort((a, b) => b.initiative - a.initiative);
    for (let i = 0; i < sorted.length; i++) if (sorted[i].order !== i) api.editChild("combatants", sorted[i].id, { order: i });
  }

  function nextTurn() {
    if (combatants.length === 0) return;
    if (activeId === null) { setActiveId(combatants[0].id); return; }
    const idx = combatants.findIndex((c) => c.id === activeId);
    const nextIdx = (idx + 1) % combatants.length;
    if (nextIdx === 0) {
      // Fim da rodada: condições com duração que acabaram saem sozinhas.
      const msgs: string[] = [];
      for (const c of combatants) {
        const { restantes, expiradas } = expirar(parseConditions(c.conditions), round);
        if (expiradas.length) {
          api.editChild("combatants", c.id, { conditions: restantes });
          msgs.push(`${c.name}: ${expiradas.map((id) => CONDITION_BY_ID[id]?.name ?? id).join(", ")} terminou`);
        }
      }
      setLog(msgs);
      setRound((r) => r + 1);
    }
    setActiveId(combatants[nextIdx].id);
  }

  function adjust(c: TormentaCombatant, field: "pv" | "pm", delta: number) {
    if (c[field] === null) return;
    const max = field === "pv" ? c.maxPv : c.maxPm;
    let next = (c[field] as number) + delta;
    next = Math.max(0, next);
    if (max !== null) next = Math.min(max, next);
    api.editChild("combatants", c.id, { [field]: next });
  }
  function addCondition(c: TormentaCombatant, id: string) {
    const n = duracao.trim() === "" ? null : Math.max(1, Number(duracao) || 1);
    api.editChild("combatants", c.id, { conditions: aplicar(parseConditions(c.conditions), id, round, n) });
  }
  function removeCondition(c: TormentaCombatant, id: string) {
    api.editChild("combatants", c.id, { conditions: remover(parseConditions(c.conditions), id) });
  }

  function vital(c: TormentaCombatant, field: "pv" | "pm", label: string) {
    const cur = c[field];
    const max = field === "pv" ? c.maxPv : c.maxPm;
    if (cur === null || max === null) return null;
    return (
      <div className="mz-unit__hp">
        <Meter label={label} value={cur} max={max} tone={field === "pv" ? "auto" : "mana"} />
        <div className="mz-hpctl">
          <Button size="sm" variant={field === "pv" ? "danger" : "secondary"} aria-label={`Tirar 1 ${label} de ${c.name}`} onClick={() => adjust(c, field, -1)}>−1</Button>
          <Button size="sm" aria-label={`Devolver 1 ${label} a ${c.name}`} onClick={() => adjust(c, field, 1)}>+1</Button>
          <Button size="sm" variant={field === "pv" ? "danger" : "secondary"} aria-label={`Tirar 5 ${label} de ${c.name}`} onClick={() => adjust(c, field, -5)}>−5</Button>
          <Button size="sm" aria-label={`Devolver 5 ${label} a ${c.name}`} onClick={() => adjust(c, field, 5)}>+5</Button>
        </div>
      </div>
    );
  }

  const active = combatants.find((c) => c.id === activeId);

  return (
    <div className="mz-tool">
      <ToolHead icon={<Swords />} title="Combate" lead="Ordene a iniciativa, passe os turnos e acompanhe PV, PM e condições com duração por rodada." />

      {combatants.length > 0 && (
        <Panel pad="tight" tone="ring" className="mz-turnbar">
          <div className="mz-round">
            <span className="k-eyebrow">Rodada</span>
            <span className="k-num mz-round__n">{round}</span>
          </div>
          <div className="mz-now" aria-live="polite">
            <span className="k-small">Agindo agora</span>
            <strong>{active ? active.name : "Ninguém ainda"}</strong>
          </div>
          <div className="k-row mz-turnbar__acts">
            <Button variant="primary" icon={<Play />} onClick={nextTurn}>{activeId === null ? "Começar" : "Próximo turno"}</Button>
            <Button icon={<ArrowDownUp />} onClick={sortByInit}>Ordenar</Button>
            <Button variant="ghost" icon={<RotateCcw />} onClick={() => { setActiveId(null); setRound(1); setLog([]); }}>Zerar rodadas</Button>
          </div>
        </Panel>
      )}

      {log.length > 0 && <Note>Fim da rodada {round - 1}: {log.join(" · ")}</Note>}

      <Panel title="Entrar no combate">
        <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <div className="mz-addgrid mz-addgrid--5">
            <TextField label="Nome" value={name} onChange={setName} placeholder="Ex.: goblin arqueiro" className="mz-addgrid__name" />
            <TextField label="Iniciativa" type="number" value={initVal} onChange={setInitVal} placeholder="d20 auto" />
            <TextField label="PV" type="number" value={pv} onChange={setPv} />
            <TextField label="PM" type="number" value={pm} onChange={setPm} />
            <TextField label="Defesa" type="number" value={defense} onChange={setDefense} />
          </div>
          <div className="k-row">
            <Chip on={isPlayer} onClick={() => setIsPlayer((v) => !v)}>Personagem de jogador</Chip>
            <Button type="submit" variant="primary" icon={<Plus />} disabled={!name.trim()}>Adicionar</Button>
          </div>
        </form>
      </Panel>

      {combatants.length === 0 ? (
        <Empty icon={<Swords />} title="Ninguém no combate">Adicione criaturas, NPCs e jogadores acima. Sem valor de iniciativa, o sistema rola 1d20.</Empty>
      ) : (
        <div className="mz-units">
          {combatants.map((c) => {
            const isActive = c.id === activeId;
            const conds = parseConditions(c.conditions);
            const sit = situacao(conds, c.defense);
            return (
              <div key={c.id} className="mz-unit" data-active={isActive || undefined} data-player={c.isPlayer || undefined}>
                <div className="mz-unit__row">
                  <div className="mz-unit__init"><InitiativeValue api={api} field="initiative" combatant={c} /></div>
                  <div className="mz-unit__id">
                    <strong className="mz-unit__name">{c.name}</strong>
                    <span className="k-small mz-def">
                      {c.isPlayer ? "Jogador" : "Criatura ou NPC"}
                      {c.defense !== null && (sit.modDefesa !== 0
                        ? <> · Defesa <s>{c.defense}</s> <b title="Com as condições, pela regra de acúmulo de efeitos">{sit.defesaEfetiva}</b></>
                        : ` · Defesa ${c.defense}`)}
                    </span>
                    <span className="mz-unit__tags">{isActive && <Badge tone="accent">No turno</Badge>}</span>
                  </div>

                  {vital(c, "pv", "PV")}
                  {vital(c, "pm", "PM")}

                  <div className="mz-unit__acts">
                    <IconButton label={`Condições de ${c.name}`} aria-expanded={condFor === c.id} className={conds.length ? "mz-on" : undefined} onClick={() => setCondFor(condFor === c.id ? null : c.id)}><ShieldAlert /></IconButton>
                    <IconButton label={`Remover ${c.name} do combate`} onClick={() => api.removeChild("combatants", c.id)}><Trash2 /></IconButton>
                  </div>
                </div>

                {(conds.length > 0 || sit.ativas.length > 0) && (
                  <div className="mz-conds">
                    {conds.map((raw, i) => {
                      const { id, ate } = lerCondicao(raw);
                      const cd = CONDITION_BY_ID[id]; if (!cd) return null;
                      const resta = ate === null ? "cena" : `${Math.max(0, ate - round + 1)} rod.`;
                      return (
                        <span key={`${raw}-${i}`} className="mz-cond" title={cd.desc}>
                          {cd.name} · {resta}
                          <button type="button" aria-label={`Remover ${cd.name} de ${c.name}`} onClick={() => removeCondition(c, id)}>×</button>
                        </span>
                      );
                    })}
                    {sit.ativas.filter((id) => !conds.some((r) => lerCondicao(r).id === id)).map((id) => (
                      <span key={`d-${id}`} className="mz-cond mz-cond--derived" title={CONDITION_BY_ID[id]?.desc}>{CONDITION_BY_ID[id]?.name ?? id} (derivada)</span>
                    ))}
                  </div>
                )}
                {sit.avisos.map((a) => <p key={a} role="status" className="mz-warn">{a}</p>)}

                {condFor === c.id && (
                  <div className="mz-picker">
                    <div className="mz-dur">
                      <span className="k-eyebrow">Aplicar condição</span>
                      <label htmlFor={`dur-${c.id}`}>por</label>
                      <Input id={`dur-${c.id}`} type="number" numeric min={1} value={duracao} onChange={(e) => setDuracao(e.target.value)} placeholder="cena" />
                      <span>rodadas</span>
                    </div>
                    <p className="k-small">Escolher de novo uma condição já ativa aplica outra vez (fatigado duas vezes vira exausto).</p>
                    <div className="k-row">
                      {CONDITIONS.map((cd) => (
                        <Chip key={cd.id} on={conds.some((r) => lerCondicao(r).id === cd.id)} title={cd.desc} onClick={() => addCondition(c, cd.id)}>{cd.name}</Chip>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
