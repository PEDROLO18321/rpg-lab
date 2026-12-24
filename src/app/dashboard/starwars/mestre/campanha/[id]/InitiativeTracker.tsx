"use client";

import { useId, useState } from "react";
import { ArrowDownUp, ChevronsRight, RotateCcw, Swords, Tags, Trash2, UserPlus, X } from "lucide-react";
import { Button, Chip, Empty, Field, IconButton, Input, Meter, Panel } from "@/components/kit";
import type { StarWarsApi } from "@/lib/starwars/useStarWarsCampaign";
import type { StarWarsCombatant } from "@/lib/starwars/starwarsCampaignClient";
import { InitiativeValue } from "@/components/party/InitiativeValue";
import { parseJsonField } from "@/lib/characterTransfer";
import { ToolHead } from "./mesa-parts";

interface Condition { id: string; name: string; desc: string }

const CONDITIONS: Condition[] = [
  { id: "abalado",      name: "Abalado",      desc: "-2 em testes de perícia, ataque, dano e resistência." },
  { id: "apavorado",    name: "Apavorado",    desc: "Abalado e deve fugir da fonte do medo por meios não prejudiciais." },
  { id: "atordoado",    name: "Atordoado",    desc: "Não pode agir, perde a Defesa de Agilidade." },
  { id: "caido",        name: "Caído",        desc: "-2 para atacar; corpo a corpo contra tem +2, à distância tem -2." },
  { id: "cego",         name: "Cego",         desc: "Falha em testes que exijam visão; -5 para atacar." },
  { id: "confuso",      name: "Confuso",      desc: "1d20 a cada rodada determina a ação: atacar aliado, atacar a esmo, fugir ou agir normalmente." },
  { id: "desprevenido", name: "Desprevenido", desc: "Perde a Defesa de Agilidade contra quem o pegou de surpresa." },
  { id: "enjoado",      name: "Enjoado",      desc: "Só pode realizar uma ação padrão ou de movimento por rodada, não ambas." },
  { id: "fatigado",     name: "Fatigado",     desc: "-2 em Força e Agilidade; não pode correr." },
  { id: "pasmo",        name: "Pasmo",        desc: "Perde a próxima ação; não pode realizar ações de reação." },
  { id: "surdo",        name: "Surdo",        desc: "Falha em testes que exijam audição; -4 em Iniciativa." },
];
const CONDITION_BY_ID: Record<string, Condition> = Object.fromEntries(CONDITIONS.map((c) => [c.id, c]));

function rollD20() { return Math.floor(Math.random() * 20) + 1; }

function parseConditions(json: unknown): string[] {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
}

const STEPS = [-5, -1, 1, 5];

/** Barra de vida/energia com os botões de ajuste rápido logo embaixo. */
function VitalControl({ label, who, cur, max, tone, onAdjust }: {
  label: string; who: string; cur: number; max: number; tone: "auto" | "mana"; onAdjust: (delta: number) => void;
}) {
  return (
    <div className="swm-vital">
      <Meter label={label} value={cur} max={max} tone={tone} />
      <div className="swm-vital__steps">
        {STEPS.map((d) => (
          <Button key={d} size="sm" variant="secondary" aria-label={`${d > 0 ? "Somar" : "Tirar"} ${Math.abs(d)} de ${label} de ${who}`} onClick={() => onAdjust(d)}>
            {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function InitiativeTracker({ api }: { api: StarWarsApi }) {
  const combatants = api.campaign.combatants;
  const uid = useId();
  const [name, setName] = useState("");
  const [initVal, setInitVal] = useState("");
  const [pv, setPv] = useState("");
  const [pe, setPe] = useState("");
  const [isPlayer, setIsPlayer] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const [condFor, setCondFor] = useState<string | null>(null);

  async function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const initiative = initVal !== "" ? Number(initVal) : rollD20();
    const pvNum = pv !== "" ? Number(pv) : null;
    const peNum = pe !== "" ? Number(pe) : null;
    await api.addChild("combatants", {
      name: trimmed, initiative, pv: pvNum, maxPv: pvNum, pe: peNum, maxPe: peNum,
      conditions: [], isPlayer, order: combatants.length,
    });
    setName(""); setInitVal(""); setPv(""); setPe(""); setIsPlayer(false);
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

  function adjust(c: StarWarsCombatant, field: "pv" | "pe", delta: number) {
    if (c[field] === null) return;
    const max = field === "pv" ? c.maxPv : c.maxPe;
    let next = (c[field] as number) + delta;
    next = Math.max(0, next);
    if (max !== null) next = Math.min(max, next);
    api.editChild("combatants", c.id, { [field]: next });
  }

  function toggleCondition(c: StarWarsCombatant, id: string) {
    const cur = parseConditions(c.conditions);
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    api.editChild("combatants", c.id, { conditions: next });
  }

  const current = combatants.find((c) => c.id === activeId);

  return (
    <div className="swm-tool">
      <ToolHead
        icon={<Swords />}
        title="Iniciativa"
        lead="Quem está em cena, em que ordem age e como cada um está. Edite o número da iniciativa para reordenar na hora."
      />

      <div className="k-split" style={{ "--k-aside": "320px" } as React.CSSProperties}>
        <div className="k-stack">
          {combatants.length > 0 && (
            <Panel pad="tight">
              <div className="swm-turnbar">
                <div className="swm-round"><b>{round}</b><span>Rodada</span></div>
                <div className="swm-turnbar__now">
                  <span>Na vez</span>
                  <strong>{current ? current.name : "Ninguém ainda"}</strong>
                </div>
                <div className="k-row">
                  <Button variant="primary" icon={<ChevronsRight />} onClick={nextTurn}>{activeId === null ? "Começar o combate" : "Passar a vez"}</Button>
                  <Button icon={<ArrowDownUp />} onClick={sortByInit}>Ordenar</Button>
                  <IconButton label="Zerar rodada e turno" onClick={() => { setActiveId(null); setRound(1); }}><RotateCcw /></IconButton>
                </div>
              </div>
            </Panel>
          )}

          {combatants.length === 0 ? (
            <Panel>
              <Empty icon={<Swords />} title="A cena está vazia">
                Adicione jogadores, NPCs ou criaturas pelo formulário. No Bestiário e em NPCs também há botões para trazer alguém direto para cá.
              </Empty>
            </Panel>
          ) : (
            <ul className="swm-actors k-stagger">
              {combatants.map((c, i) => {
                const isActive = c.id === activeId;
                const conds = parseConditions(c.conditions).filter((cid) => CONDITION_BY_ID[cid]);
                return (
                  <li key={c.id} className="swm-actor" data-active={isActive || undefined} data-pc={c.isPlayer || undefined} style={{ "--i": Math.min(i, 8) } as React.CSSProperties}>
                    <div className="swm-actor__top">
                      <span className="swm-init"><InitiativeValue api={api} field="initiative" combatant={c} /></span>
                      <div className="swm-actor__who">
                        <strong>{c.name}</strong>
                        <span>{c.isPlayer ? "Jogador" : "Criatura ou NPC"}{isActive ? " · agindo agora" : ""}</span>
                      </div>
                      <IconButton label={`Condições de ${c.name}`} aria-expanded={condFor === c.id} onClick={() => setCondFor(condFor === c.id ? null : c.id)}><Tags /></IconButton>
                      <IconButton label={`Tirar ${c.name} da cena`} onClick={() => api.removeChild("combatants", c.id)}><Trash2 /></IconButton>
                    </div>

                    {((c.pv !== null && c.maxPv !== null) || (c.pe !== null && c.maxPe !== null)) && (
                      <div className="swm-actor__vitals">
                        {c.pv !== null && c.maxPv !== null && <VitalControl label="PV" who={c.name} cur={c.pv} max={c.maxPv} tone="auto" onAdjust={(d) => adjust(c, "pv", d)} />}
                        {c.pe !== null && c.maxPe !== null && <VitalControl label="PE" who={c.name} cur={c.pe} max={c.maxPe} tone="mana" onAdjust={(d) => adjust(c, "pe", d)} />}
                      </div>
                    )}

                    {conds.length > 0 && (
                      <div className="swm-tags">
                        {conds.map((cid) => (
                          <Chip key={cid} on title={`${CONDITION_BY_ID[cid].desc} Clique ou toque para remover.`} onClick={() => toggleCondition(c, cid)}>
                            {CONDITION_BY_ID[cid].name}<X />
                          </Chip>
                        ))}
                      </div>
                    )}

                    {condFor === c.id && (
                      <div className="swm-picker">
                        <span className="k-small">Marque para aplicar, desmarque para tirar. Passe o mouse para ler o efeito.</span>
                        <div className="swm-tags">
                          {CONDITIONS.map((cd) => (
                            <Chip key={cd.id} on={parseConditions(c.conditions).includes(cd.id)} title={cd.desc} onClick={() => toggleCondition(c, cd.id)}>{cd.name}</Chip>
                          ))}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <Panel title="Entrar na cena" eyebrow="Novo combatente" tone="glow">
          <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <Field label="Nome" htmlFor={`${uid}-nome`}>
              <Input id={`${uid}-nome`} value={name} placeholder="Ex: Batedor de patrulha" onChange={(e) => setName(e.target.value)} />
            </Field>
            <div className="swm-form3">
              <Field label="Inic." htmlFor={`${uid}-ini`} hint="Vazio rola 1d20">
                <Input id={`${uid}-ini`} numeric type="number" value={initVal} onChange={(e) => setInitVal(e.target.value)} />
              </Field>
              <Field label="PV" htmlFor={`${uid}-pv`}>
                <Input id={`${uid}-pv`} numeric type="number" value={pv} onChange={(e) => setPv(e.target.value)} />
              </Field>
              <Field label="PE" htmlFor={`${uid}-pe`} hint="Energia da Força">
                <Input id={`${uid}-pe`} numeric type="number" value={pe} onChange={(e) => setPe(e.target.value)} />
              </Field>
            </div>
            <label className="swm-check"><input type="checkbox" checked={isPlayer} onChange={(e) => setIsPlayer(e.target.checked)} /> É um personagem de jogador</label>
            <Button type="submit" variant="primary" block icon={<UserPlus />} disabled={!name.trim()}>Adicionar à cena</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
