"use client";

import { useState } from "react";
import { ArrowDownUp, Focus, Play, Plus, RotateCcw, ShieldAlert, Swords, Trash2 } from "lucide-react";
import { Badge, Button, Chip, Empty, IconButton, Input, Meter, Panel } from "@/components/kit";
import type { DndApi } from "@/lib/dnd/useDndCampaign";
import type { DndCombatant } from "@/lib/dnd/dndCampaignClient";
import { DND_CONDITIONS, DND_CONDITION_BY_ID } from "@/lib/dnd/conditions";
import { InitiativeValue } from "@/components/party/InitiativeValue";
import { parseJsonField } from "@/lib/characterTransfer";
import { TextField, ToolHead } from "../../mesa-ui";

function rollD20() { return Math.floor(Math.random() * 20) + 1; }

function parseConditions(json: unknown): string[] {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
}

export function InitiativeTracker({ api }: { api: DndApi }) {
  const combatants = api.campaign.combatants;
  const [name, setName] = useState("");
  const [initVal, setInitVal] = useState("");
  const [hp, setHp] = useState("");
  const [ac, setAc] = useState("");
  const [isPlayer, setIsPlayer] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const [condFor, setCondFor] = useState<string | null>(null);

  async function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const initiative = initVal !== "" ? Number(initVal) : rollD20();
    const hpNum = hp !== "" ? Number(hp) : null;
    await api.addChild("combatants", {
      name: trimmed, initiative, hp: hpNum, maxHp: hpNum, tempHp: 0,
      ac: ac !== "" ? Number(ac) : null, conditions: [], concentration: false, isPlayer, order: combatants.length,
    });
    setName(""); setInitVal(""); setHp(""); setAc(""); setIsPlayer(false);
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
    if (nextIdx === 0) setRound((r) => r + 1);
    setActiveId(combatants[nextIdx].id);
  }

  function heal(c: DndCombatant, amount: number) {
    if (c.hp === null) return;
    const max = c.maxHp ?? c.hp + amount;
    api.editChild("combatants", c.id, { hp: Math.min(max, c.hp + amount) });
  }
  // Dano consome primeiro os PV temporários, depois os PV normais.
  function damage(c: DndCombatant, raw: number) {
    if (c.hp === null) return;
    let dmg = raw, temp = c.tempHp;
    if (temp > 0) { const absorbed = Math.min(temp, dmg); temp -= absorbed; dmg -= absorbed; }
    api.editChild("combatants", c.id, { hp: Math.max(0, c.hp - dmg), tempHp: temp });
  }
  function toggleCondition(c: DndCombatant, id: string) {
    const cur = parseConditions(c.conditions);
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    api.editChild("combatants", c.id, { conditions: next });
  }

  const active = combatants.find((c) => c.id === activeId);

  return (
    <div className="mz-tool">
      <ToolHead icon={<Swords />} title="Combate" lead="Monte a ordem de iniciativa, passe os turnos e mantenha os PV de todo mundo à vista." />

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
            <Button variant="ghost" icon={<RotateCcw />} onClick={() => { setActiveId(null); setRound(1); }}>Zerar rodadas</Button>
          </div>
        </Panel>
      )}

      <Panel title="Entrar no combate">
        <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <div className="mz-addgrid">
            <TextField label="Nome" value={name} onChange={setName} placeholder="Ex.: goblin arqueiro" className="mz-addgrid__name" />
            <TextField label="Iniciativa" type="number" value={initVal} onChange={setInitVal} placeholder="d20 auto" />
            <TextField label="PV" type="number" value={hp} onChange={setHp} />
            <TextField label="CA" type="number" value={ac} onChange={setAc} />
          </div>
          <div className="k-row">
            <Chip on={isPlayer} onClick={() => setIsPlayer((v) => !v)}>Personagem de jogador</Chip>
            <Button type="submit" variant="primary" icon={<Plus />} disabled={!name.trim()}>Adicionar</Button>
          </div>
        </form>
      </Panel>

      {combatants.length === 0 ? (
        <Empty icon={<Swords />} title="Ninguém no combate">Adicione monstros, NPCs e jogadores acima. Sem valor de iniciativa, o sistema rola 1d20.</Empty>
      ) : (
        <div className="mz-units">
          {combatants.map((c) => {
            const isActive = c.id === activeId;
            const conds = parseConditions(c.conditions);
            return (
              <div key={c.id} className="mz-unit" data-active={isActive || undefined} data-player={c.isPlayer || undefined}>
                <div className="mz-unit__row">
                  <div className="mz-unit__init">
                    <InitiativeValue api={api} field="initiative" combatant={c} />
                  </div>
                  <div className="mz-unit__id">
                    <strong className="mz-unit__name">{c.name}</strong>
                    <span className="k-small">
                      {c.isPlayer ? "Jogador" : "Monstro ou NPC"}{c.ac !== null ? ` · CA ${c.ac}` : ""}
                    </span>
                    <span className="mz-unit__tags">
                      {isActive && <Badge tone="accent">No turno</Badge>}
                      {c.concentration && <Badge tone="brand">Concentrando</Badge>}
                      {c.tempHp > 0 && <Badge tone="gold">PV temp. {c.tempHp}</Badge>}
                    </span>
                  </div>

                  {c.hp !== null && c.maxHp !== null && (
                    <div className="mz-unit__hp">
                      <Meter label="PV" value={c.hp} max={c.maxHp} tone="auto" />
                      <div className="mz-hpctl">
                        <Button size="sm" variant="danger" aria-label={`Tirar 5 PV de ${c.name}`} onClick={() => damage(c, 5)}>−5</Button>
                        <Button size="sm" variant="danger" aria-label={`Tirar 1 PV de ${c.name}`} onClick={() => damage(c, 1)}>−1</Button>
                        <Button size="sm" aria-label={`Curar 1 PV de ${c.name}`} onClick={() => heal(c, 1)}>+1</Button>
                        <Button size="sm" aria-label={`Curar 5 PV de ${c.name}`} onClick={() => heal(c, 5)}>+5</Button>
                        <DamageBox name={c.name} onApply={(n) => damage(c, n)} />
                      </div>
                    </div>
                  )}

                  <div className="mz-unit__acts">
                    <IconButton label="Concentração" aria-pressed={c.concentration} className={c.concentration ? "mz-on" : undefined} onClick={() => api.editChild("combatants", c.id, { concentration: !c.concentration })}><Focus /></IconButton>
                    <IconButton label={`Condições de ${c.name}`} aria-expanded={condFor === c.id} className={conds.length ? "mz-on" : undefined} onClick={() => setCondFor(condFor === c.id ? null : c.id)}><ShieldAlert /></IconButton>
                    <IconButton label={`Remover ${c.name} do combate`} onClick={() => api.removeChild("combatants", c.id)}><Trash2 /></IconButton>
                  </div>
                </div>

                {conds.length > 0 && (
                  <div className="mz-conds">
                    {conds.map((id) => {
                      const cd = DND_CONDITION_BY_ID[id]; if (!cd) return null;
                      return (
                        <span key={id} className="mz-cond" title={cd.desc}>
                          {cd.name}
                          <button type="button" aria-label={`Remover ${cd.name} de ${c.name}`} onClick={() => toggleCondition(c, id)}>×</button>
                        </span>
                      );
                    })}
                  </div>
                )}

                {condFor === c.id && (
                  <div className="mz-picker">
                    <span className="k-eyebrow">Marcar ou desmarcar condição</span>
                    <div className="k-row">
                      {DND_CONDITIONS.map((cd) => (
                        <Chip key={cd.id} on={conds.includes(cd.id)} title={cd.desc} onClick={() => toggleCondition(c, cd.id)}>{cd.name}</Chip>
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

/** Dano de valor livre: o campo fica sempre à vista porque é o gesto mais repetido da mesa. */
function DamageBox({ name, onApply }: { name: string; onApply: (n: number) => void }) {
  const [val, setVal] = useState("");
  const apply = () => { const n = Number(val); if (Number.isFinite(n) && n > 0) onApply(n); setVal(""); };
  return (
    <span className="mz-dmg">
      <Input numeric type="number" min={1} aria-label={`Dano em ${name}`} placeholder="Dano" value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") apply(); }} />
      <Button size="sm" variant="danger" disabled={!val} onClick={apply}>Aplicar</Button>
    </span>
  );
}
