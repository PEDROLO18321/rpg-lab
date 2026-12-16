"use client";

import { useId, useMemo, useState } from "react";
import { Bug, Plus, Search } from "lucide-react";
import { Badge, Button, Dialog, Empty, Field, Input, Note, Orb, Panel, Select, Stat } from "@/components/kit";
import { MONSTERS, MONSTER_TYPES, CR_ORDER, type Monster, type MonsterType } from "@/lib/dnd/monsters";
import { useBook } from "@/lib/dnd/bookContext";
import type { DndApi } from "@/lib/dnd/useDndCampaign";
import { ToolHead } from "../../mesa-ui";

type CrTone = "neutral" | "good" | "gold" | "accent" | "bad";

// Faixas de ND só para dar uma noção de perigo de relance; o número sempre aparece.
function crTone(cr: string): CrTone {
  const v = CR_ORDER[cr] ?? 0;
  if (v === 0) return "neutral";
  if (v <= 1) return "good";
  if (v <= 4) return "gold";
  if (v <= 10) return "accent";
  return "bad";
}

function mod(s: number) {
  const m = Math.floor((s - 10) / 2);
  return m >= 0 ? `+${m}` : `${m}`;
}

function rollD20() { return Math.floor(Math.random() * 20) + 1; }

const CR_OPTIONS = ["Todos", "0", "1/8", "1/4", "1/2", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11–15", "16–20", "21+"];

const HP_OPTIONS: { id: string; label: string; min: number; max: number }[] = [
  { id: "Todos", label: "Qualquer PV", min: 0, max: Infinity },
  { id: "1-10", label: "1–10 PV", min: 0, max: 10 },
  { id: "11-30", label: "11–30 PV", min: 11, max: 30 },
  { id: "31-60", label: "31–60 PV", min: 31, max: 60 },
  { id: "61-100", label: "61–100 PV", min: 61, max: 100 },
  { id: "101-200", label: "101–200 PV", min: 101, max: 200 },
  { id: "201+", label: "201+ PV", min: 201, max: Infinity },
];

const ATTR_KEYS: { key: "str" | "dex" | "con" | "int" | "wis" | "cha"; label: string }[] = [
  { key: "str", label: "FOR" }, { key: "dex", label: "DES" }, { key: "con", label: "CON" },
  { key: "int", label: "INT" }, { key: "wis", label: "SAB" }, { key: "cha", label: "CAR" },
];

export function Bestiary({ api }: { api: DndApi }) {
  const { extraMonsters } = useBook();
  const all = useMemo(() => [...MONSTERS, ...extraMonsters], [extraMonsters]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<MonsterType | "">("");
  const [crFilter, setCrFilter] = useState("Todos");
  const [hpFilter, setHpFilter] = useState("Todos");
  const [selected, setSelected] = useState<Monster | null>(null);
  const [initValue, setInitValue] = useState("");
  const [addedCount, setAddedCount] = useState(0);
  const ids = { q: useId(), t: useId(), cr: useId(), hp: useId(), init: useId() };

  const filtered = useMemo(() => {
    let list = all;

    if (typeFilter) list = list.filter((m) => m.type === typeFilter);

    if (crFilter !== "Todos") {
      list = list.filter((m) => {
        const v = CR_ORDER[m.cr] ?? 0;
        if (crFilter === "11–15") return v >= 11 && v <= 15;
        if (crFilter === "16–20") return v >= 16 && v <= 20;
        if (crFilter === "21+") return v >= 21;
        return m.cr === crFilter;
      });
    }

    if (hpFilter !== "Todos") {
      const range = HP_OPTIONS.find((o) => o.id === hpFilter);
      if (range) list = list.filter((m) => m.hp >= range.min && m.hp <= range.max);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter((m) => m.name.toLowerCase().includes(q) || m.type.toLowerCase().includes(q));
    }

    return [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [all, search, typeFilter, crFilter, hpFilter]);

  function open(m: Monster) { setSelected(m); setInitValue(""); setAddedCount(0); }

  async function addToInitiative() {
    if (!selected) return;
    const initiative = initValue !== "" ? Number(initValue) : rollD20();
    await api.addChild("combatants", {
      name: selected.name, initiative, hp: selected.hp, maxHp: selected.hp, tempHp: 0,
      ac: selected.ac ?? null, conditions: [], concentration: false, isPlayer: false,
      order: api.campaign.combatants.length,
    });
    setInitValue("");
    setAddedCount((n) => n + 1);
  }

  const m = selected;

  return (
    <div className="mz-tool">
      <ToolHead icon={<Bug />} title="Bestiário" lead={`${all.length} criaturas${extraMonsters.length ? "" : " do SRD 5.1"}. Filtre, abra a ficha e mande para o combate com um clique.`} />

      <Panel pad="tight">
        <div className="mz-filters mz-filters--wide">
          <Field label="Buscar" htmlFor={ids.q} className="mz-grow">
            <div className="mz-search">
              <Search aria-hidden />
              <Input id={ids.q} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Nome ou tipo da criatura" />
            </div>
          </Field>
          <Field label="Tipo" htmlFor={ids.t}>
            <Select id={ids.t} value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as MonsterType | "")}>
              <option value="">Todos os tipos</option>
              {MONSTER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>
          <Field label="Nível de desafio" htmlFor={ids.cr}>
            <Select id={ids.cr} value={crFilter} onChange={(e) => setCrFilter(e.target.value)}>
              {CR_OPTIONS.map((o) => <option key={o} value={o}>{o === "Todos" ? "Qualquer ND" : `ND ${o}`}</option>)}
            </Select>
          </Field>
          <Field label="Pontos de vida" htmlFor={ids.hp}>
            <Select id={ids.hp} value={hpFilter} onChange={(e) => setHpFilter(e.target.value)}>
              {HP_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </Select>
          </Field>
        </div>
      </Panel>

      <p className="k-small" aria-live="polite">{filtered.length} {filtered.length === 1 ? "criatura" : "criaturas"}</p>

      {filtered.length === 0 ? (
        <Empty icon={<Search />} title="Nenhuma criatura assim">Afrouxe os filtros ou procure por outro nome.</Empty>
      ) : (
        <div className="k-grid mz-cards">
          {filtered.map((c) => (
            <button key={c.id} type="button" className="mz-creature" onClick={() => open(c)}>
              <span className="k-row k-row--between">
                <Badge>{c.type}</Badge>
                <Badge tone={crTone(c.cr)}>ND {c.cr}</Badge>
              </span>
              <strong className="mz-creature__name">{c.name}</strong>
              <span className="k-small">{c.size} · CA {c.ac} · PV {c.hp}</span>
            </button>
          ))}
        </div>
      )}

      <Dialog
        open={!!m}
        onClose={() => setSelected(null)}
        size="lg"
        title={m ? <span className="mz-dtitle">{m.name}</span> : ""}
        footer={m && (
          <div className="mz-addbar">
            <Field label="Iniciativa (vazio rola 1d20)" htmlFor={ids.init}>
              <Input id={ids.init} type="number" numeric value={initValue} onChange={(e) => setInitValue(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addToInitiative()} placeholder="1d20" />
            </Field>
            <Button variant="primary" icon={<Plus />} onClick={addToInitiative}>Levar ao combate</Button>
          </div>
        )}
      >
        {m && (
          <div className="k-stack">
            <div className="k-row">
              <Badge>{m.type}</Badge>
              <Badge tone={crTone(m.cr)}>ND {m.cr}</Badge>
              <span className="k-small">{m.size} · {m.alignment}</span>
            </div>

            {addedCount > 0 && <Note tone="good">{m.name} entrou no combate{addedCount > 1 ? ` (${addedCount} vezes)` : ""}. Confira na aba Combate.</Note>}

            <div className="k-grid mz-stats">
              <Stat label="CA" value={m.ac} />
              <Stat label="PV" value={m.hp} />
              <Stat label="ND" value={m.cr} />
              <Stat label="XP" value={m.xp.toLocaleString("pt-BR")} />
            </div>

            <dl className="mz-kv">
              <div className="mz-kv__row"><dt>Deslocamento</dt><dd>{m.speed}</dd></div>
              {m.savingThrows && <div className="mz-kv__row"><dt>Salvaguardas</dt><dd>{m.savingThrows}</dd></div>}
              {m.skills && <div className="mz-kv__row"><dt>Perícias</dt><dd>{m.skills}</dd></div>}
              {m.damageResistances && <div className="mz-kv__row"><dt>Resistências a dano</dt><dd>{m.damageResistances}</dd></div>}
              {m.damageImmunities && <div className="mz-kv__row"><dt>Imunidades a dano</dt><dd>{m.damageImmunities}</dd></div>}
              {m.conditionImmunities && <div className="mz-kv__row"><dt>Imunidades a condição</dt><dd>{m.conditionImmunities}</dd></div>}
              {m.senses && <div className="mz-kv__row"><dt>Sentidos</dt><dd>{m.senses}</dd></div>}
              {m.senses !== undefined && <div className="mz-kv__row"><dt>Idiomas</dt><dd>{m.languages || "—"}</dd></div>}
            </dl>

            {m.str !== undefined && (
              <div className="k-grid mz-attrs">
                {ATTR_KEYS.map(({ key, label }) => {
                  const v = m[key];
                  return v === undefined ? null : <Orb key={key} label={label} value={v} mod={mod(v)} />;
                })}
              </div>
            )}

            {m.traits && m.traits.length > 0 && (
              <div className="k-stack">
                <h3 className="k-eyebrow">Traços</h3>
                {m.traits.map((t) => (
                  <div key={t.name} className="mz-block">
                    <p className="mz-block__name">{t.name}</p>
                    <p className="k-text">{t.description}</p>
                  </div>
                ))}
              </div>
            )}

            {m.actions && m.actions.length > 0 && (
              <div className="k-stack">
                <h3 className="k-eyebrow">Ações</h3>
                {m.actions.map((a) => (
                  <div key={a.name} className="mz-block mz-block--act">
                    <p className="mz-block__name">{a.name}</p>
                    <p className="k-text">{a.description}</p>
                  </div>
                ))}
              </div>
            )}

            {m.legendaryActions && m.legendaryActions.length > 0 && (
              <div className="k-stack">
                <h3 className="k-eyebrow">Ações lendárias</h3>
                {m.legendaryActions.map((a) => (
                  <div key={a.name} className="mz-block mz-block--leg">
                    <p className="mz-block__name">{a.name}</p>
                    <p className="k-text">{a.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
