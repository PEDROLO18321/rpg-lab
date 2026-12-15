"use client";

import { useId, useMemo, useState } from "react";
import { ChevronsRight, Search, Skull, Swords } from "lucide-react";
import { Badge, Button, Empty, Field, Input, Panel, Select, Stat } from "@/components/kit";
import type { StarWarsApi } from "@/lib/starwars/useStarWarsCampaign";
import { BESTIARY, MODULE_GROUPS, BOOK_LABEL, type BestiaryBook, type StarWarsCreature, type ThreatLevel } from "@/lib/starwars/bestiary";
import { Fold, ToolHead } from "./mesa-parts";

// Fora do componente: a aleatoriedade roda em handlers de evento, não no
// render — mantém o componente puro para o React Compiler.
/** Rolagem de 1d20. */
function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

const BOOKS: BestiaryBook[] = ["criaturas", "jedi", "sith", "sensitivos", "mandalorianos", "militares", "civis", "fauna"];

const THREAT_ORDER: ThreatLevel[] = [
  "Muito Fraco", "Fraco", "Médio", "Forte", "Elite",
  "Chefe", "Chefe Lendário", "Ameaça Planetária", "Ameaça Galáctica",
];

type Tone = "neutral" | "good" | "accent" | "gold" | "bad" | "brand";
const THREAT_TONE: Record<ThreatLevel, Tone> = {
  "Muito Fraco": "neutral", "Fraco": "good", "Médio": "accent", "Forte": "gold", "Elite": "gold",
  "Chefe": "bad", "Chefe Lendário": "bad", "Ameaça Planetária": "brand", "Ameaça Galáctica": "brand",
};

function attrMod(n: number) { return n >= 0 ? `+${n}` : `${n}`; }

export function StarWarsBestiary({ api }: { api: StarWarsApi }) {
  const uid = useId();
  const [search, setSearch] = useState("");
  const [bookFilter, setBookFilter] = useState<BestiaryBook | "Todos">("Todos");
  const [threatFilter, setThreatFilter] = useState<ThreatLevel | "Todos">("Todos");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [addTarget, setAddTarget] = useState<string | null>(null);
  const [addInit, setAddInit] = useState("");
  const [showModules, setShowModules] = useState(false);

  async function addToInitiative(creature: StarWarsCreature) {
    const init = addInit !== "" ? Number(addInit) : creature.initiative + rollD20();
    await api.addChild("combatants", {
      name: creature.name, initiative: init, pv: creature.pv, maxPv: creature.pv,
      pe: creature.pe, maxPe: creature.pe, conditions: [], isPlayer: false,
      order: api.campaign.combatants.length,
    });
    setAddTarget(null);
    setAddInit("");
  }

  const filtered = useMemo(() => {
    return BESTIARY.filter((c) => {
      if (search) {
        const q = search.toLowerCase();
        if (!c.name.toLowerCase().includes(q) && !c.category.toLowerCase().includes(q) && !c.lore.toLowerCase().includes(q)) return false;
      }
      if (bookFilter !== "Todos" && c.book !== bookFilter) return false;
      if (threatFilter !== "Todos" && c.threat !== threatFilter) return false;
      return true;
    }).sort((a, b) => a.level - b.level);
  }, [search, bookFilter, threatFilter]);

  return (
    <div className="swm-tool">
      <ToolHead
        icon={<Skull />}
        title="Bestiário"
        lead={`${BESTIARY.length} ameaças prontas, de fauna a lendas da Força. Abra uma para ver a ficha e use “Pôr em cena” para levá-la à iniciativa.`}
      />

      <Panel pad="tight">
        <div className="swm-form3">
          <Field label="Buscar" htmlFor={`${uid}-q`}>
            <Input id={`${uid}-q`} type="search" value={search} placeholder="Nome, categoria ou história" onChange={(e) => setSearch(e.target.value)} />
          </Field>
          <Field label="Origem" htmlFor={`${uid}-b`}>
            <Select id={`${uid}-b`} value={bookFilter} onChange={(e) => setBookFilter(e.target.value as BestiaryBook | "Todos")}>
              <option value="Todos">Todas</option>
              {BOOKS.map((b) => <option key={b} value={b}>{BOOK_LABEL[b]}</option>)}
            </Select>
          </Field>
          <Field label="Perigo" htmlFor={`${uid}-t`}>
            <Select id={`${uid}-t`} value={threatFilter} onChange={(e) => setThreatFilter(e.target.value as ThreatLevel | "Todos")}>
              <option value="Todos">Qualquer</option>
              {THREAT_ORDER.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>
        </div>
      </Panel>

      <Fold
        open={showModules} onToggle={() => setShowModules((v) => !v)}
        title="Módulos de especialização"
        sub="Ajustes narrativos sobre uma patente base. Nunca empilhe dois no mesmo NPC."
      >
        {MODULE_GROUPS.map((group) => (
          <div key={group.id} className="swm-block">
            <span className="swm-label">{group.label}</span>
            <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
              {group.modules.map((m) => (
                <div key={m.id} className="swm-sub"><strong>{m.name}</strong><span className="k-text">{m.text}</span></div>
              ))}
            </div>
          </div>
        ))}
      </Fold>

      <p className="k-small" role="status">{filtered.length} de {BESTIARY.length} entradas</p>

      {filtered.length === 0 ? (
        <Panel><Empty icon={<Search />} title="Nada com esses filtros">Afrouxe a busca ou volte a “Qualquer” em perigo e origem.</Empty></Panel>
      ) : (
        <div className="swm-stack">
          {filtered.map((c) => {
            const isOpen = expanded === c.id;
            return (
              <div key={c.id}>
                <Fold
                  open={isOpen}
                  onToggle={() => setExpanded(isOpen ? null : c.id)}
                  title={<>{c.name}{c.epithet && <span className="k-small"> — {c.epithet}</span>}</>}
                  sub={`${c.category} · ${BOOK_LABEL[c.book]} · Nível ${c.level}`}
                  aside={<>
                    <Badge tone={THREAT_TONE[c.threat] ?? "neutral"}>{c.threat}</Badge>
                    <Button size="sm" icon={<Swords />} aria-expanded={addTarget === c.id} onClick={() => { setAddTarget(addTarget === c.id ? null : c.id); setAddInit(""); }}>Pôr em cena</Button>
                  </>}
                >
                  <p className="k-text">
                    {c.faction} · Papel {c.role} · Tamanho {c.size} · Tipo {c.type} · Planeta {c.planet} · Ambiente {c.environment} · Inteligência {c.intelligence} · Tendência {c.disposition}
                  </p>

                  <div className="swm-statrow">
                    <Stat label="PV" value={c.pv} />
                    <Stat label="PE" value={c.pe} />
                    <Stat label="Defesa" value={c.defense} />
                    <Stat label="Iniciativa" value={attrMod(c.initiative)} />
                    <Stat label="Deslocamento" value={c.speed} />
                  </div>
                  <div className="swm-statrow">
                    {([["AGI", c.attrs.agi], ["INT", c.attrs.int], ["FOR", c.attrs.forc], ["VIG", c.attrs.vig], ["PRE", c.attrs.pre], ["SEN", c.attrs.sen]] as const).map(([label, val]) => (
                      <Stat key={label} label={label} value={attrMod(val)} accent />
                    ))}
                  </div>

                  <div className="swm-block">
                    <span className="swm-label">Perícias</span>
                    <p className="k-text">{c.skills}</p>
                  </div>

                  {c.attacks.length > 0 && (
                    <div className="swm-block">
                      <span className="swm-label">Ataques</span>
                      {c.attacks.map((atk, i) => (
                        <div key={i} className="swm-sub">
                          <strong>{atk.name} <span className="k-small">· {atk.range}</span></strong>
                          <span className="k-text">Acerto {atk.hit} · Dano {atk.damage} ({atk.damageType}){atk.cost !== "—" && ` · Custo ${atk.cost}`}{atk.cooldown !== "—" && ` · Recarga ${atk.cooldown}`}</span>
                          {atk.effect !== "—" && <span className="k-text">{atk.effect}</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  {c.powers.length > 0 && (
                    <div className="swm-block">
                      <span className="swm-label">Poderes</span>
                      {c.powers.map((p, i) => (
                        <div key={i} className="swm-sub swm-sub--magic"><strong>{p.name}</strong><span className="k-text">{p.text}</span></div>
                      ))}
                    </div>
                  )}

                  {c.passives.length > 0 && (
                    <div className="swm-block">
                      <span className="swm-label">Passivas</span>
                      {c.passives.map((p, i) => <p key={i} className="k-text"><strong>{p.name}</strong> — {p.effect}</p>)}
                    </div>
                  )}

                  <div className="swm-form2">
                    <div className="swm-block"><span className="swm-label">Como luta</span><p className="k-text">{c.ai}</p></div>
                    <div className="swm-block"><span className="swm-label">Saque</span><p className="k-text">{c.loot}</p></div>
                  </div>

                  <div className="swm-sub"><span className="swm-label">História</span><p className="k-text">{c.lore}</p></div>
                </Fold>
                {addTarget === c.id && (
                  <div className="swm-inline-add">
                    <Field label="Iniciativa" htmlFor={`${uid}-i-${c.id}`} hint={`Vazio: ${attrMod(c.initiative)} + 1d20`}>
                      <Input id={`${uid}-i-${c.id}`} numeric type="number" value={addInit} autoFocus placeholder="auto" onChange={(e) => setAddInit(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addToInitiative(c)} />
                    </Field>
                    <Button variant="primary" icon={<ChevronsRight />} onClick={() => addToInitiative(c)}>Pôr {c.name} em cena</Button>
                    <Button variant="ghost" onClick={() => setAddTarget(null)}>Cancelar</Button>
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
