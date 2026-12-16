"use client";

import { useMemo, useState } from "react";
import { BookOpen, ChevronDown, Search, Sparkles } from "lucide-react";
import { Badge, Button, Dialog, Input, Note } from "@/components/kit";
import { SPELLS, SCHOOL_COLORS, spellClassKey } from "@/lib/dnd/spells";
import type { Spell } from "@/lib/dnd/spells";
import { useBook } from "@/lib/dnd/bookContext";
import "./spellbook.css";

export interface SpellRow {
  id: string;
  spellName: string;
  level: number;
  school: string | null;
  prepared: boolean;
  castingTime: string | null;
  range: string | null;
  duration: string | null;
  description: string | null;
}

function levelLabel(level: number): string {
  return level === 0 ? "Truques" : `Magias de ${level}° nível`;
}

/** Detalhes completos: catálogo por nome; fallback nos campos salvos. */
function resolveDetails(row: SpellRow, all: Spell[]): {
  school: string | null;
  castingTime: string | null;
  range: string | null;
  duration: string | null;
  description: string | null;
  components: string | null;
  ritual: boolean;
  concentration: boolean;
  higherLevels: string | null;
} {
  const cat = all.find((s) => s.name.toLowerCase() === row.spellName.toLowerCase());
  return {
    school: cat?.school ?? row.school,
    castingTime: cat?.castingTime ?? row.castingTime,
    range: cat?.range ?? row.range,
    duration: cat?.duration ?? row.duration,
    description: cat?.description ?? row.description,
    components: cat?.components ?? null,
    ritual: cat?.ritual ?? false,
    concentration: cat?.concentration ?? false,
    higherLevels: cat?.higherLevels ?? null,
  };
}

/**
 * Grimório: magias e truques agrupados por nível. O grupo abre a lista; a magia
 * abre a ficha completa (escola, conjuração, alcance, duração, componentes,
 * ritual, concentração, descrição e efeito em nível superior). Aprender magia
 * passa por um aviso para falar com o Mestre antes do catálogo.
 */
export function SpellbookPanel({
  characterId,
  classId,
  spells,
  onSpellAdded,
}: {
  characterId: string;
  classId: string | null;
  spells: SpellRow[];
  onSpellAdded: (spell: SpellRow) => void;
}) {
  const { extraSpells } = useBook();
  const allSpells = useMemo(() => [...SPELLS, ...extraSpells], [extraSpells]);
  const [openGroups, setOpenGroups] = useState<Set<number>>(() => new Set());
  const [openSpellId, setOpenSpellId] = useState<string | null>(null);
  const [addStage, setAddStage] = useState<"idle" | "warn" | "pick">("idle");
  const [search, setSearch] = useState("");
  const [onlyClass, setOnlyClass] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const groups = useMemo(() => {
    const map = new Map<number, SpellRow[]>();
    for (const s of spells) {
      const arr = map.get(s.level) ?? [];
      arr.push(s);
      map.set(s.level, arr);
    }
    for (const arr of map.values()) arr.sort((a, b) => a.spellName.localeCompare(b.spellName));
    return [...map.entries()].sort(([a], [b]) => a - b);
  }, [spells]);

  const knownNames = useMemo(
    () => new Set(spells.map((s) => s.spellName.toLowerCase())),
    [spells]
  );

  const classKey = classId ? spellClassKey(classId) : null;
  const pickList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSpells.filter((s) => {
      if (knownNames.has(s.name.toLowerCase())) return false;
      if (onlyClass && classKey && !s.classes.includes(classKey)) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  }, [allSpells, search, onlyClass, classKey, knownNames]);

  async function addSpell(spell: Spell) {
    if (adding) return;
    setAdding(true);
    setError(null);
    try {
      const res = await fetch(`/api/dnd/characters/${characterId}/spells`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spellId: spell.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível aprender essa magia. Tente de novo.");
        return;
      }
      onSpellAdded({ ...data.spell, description: spell.description });
      setAddStage("idle");
      setSearch("");
    } catch {
      setError("Sem conexão com o servidor. Confira a internet e tente de novo.");
    } finally {
      setAdding(false);
    }
  }

  function closeDialog() {
    setAddStage("idle");
    setError(null);
  }

  function toggleGroup(level: number) {
    const next = new Set(openGroups);
    if (next.has(level)) next.delete(level); else next.add(level);
    setOpenGroups(next);
  }

  return (
    <div className="spb">
      <div className="spb-head">
        <span className="spb-count"><BookOpen size={16} aria-hidden />{spells.length} {spells.length === 1 ? "magia" : "magias"} no grimório</span>
        <Button size="sm" variant="secondary" icon={<Sparkles aria-hidden />} onClick={() => setAddStage("warn")}>
          Aprender magia
        </Button>
      </div>

      {groups.length === 0 ? (
        <p className="k-small">O grimório está em branco. Aprenda a primeira magia para vê-la aqui.</p>
      ) : (
        <div className="spb-groups">
          {groups.map(([level, list]) => {
            const isOpen = openGroups.has(level);
            return (
              <div key={level} className="spb-group" data-open={isOpen || undefined}>
                <button type="button" className="spb-group__btn" aria-expanded={isOpen} onClick={() => toggleGroup(level)}>
                  <span className="spb-group__name">{levelLabel(level)}</span>
                  <Badge tone={isOpen ? "accent" : "neutral"}>{list.length}</Badge>
                  <ChevronDown className="spb-chev" size={16} aria-hidden />
                </button>

                {isOpen && (
                  <ul className="spb-list">
                    {list.map((row) => {
                      const expanded = openSpellId === row.id;
                      const d = resolveDetails(row, allSpells);
                      const tint = SCHOOL_COLORS[d.school ?? ""] ?? "var(--accent)";
                      return (
                        <li key={row.id}>
                          <button type="button" className="spb-spell" aria-expanded={expanded} onClick={() => setOpenSpellId(expanded ? null : row.id)}>
                            <span className="spb-dot" style={{ background: tint }} aria-hidden />
                            <span className="spb-spell__name">{row.spellName}</span>
                            {d.school && <span className="spb-spell__school">{d.school}</span>}
                            <ChevronDown className="spb-chev" size={14} aria-hidden />
                          </button>

                          {expanded && (
                            <div className="spb-card" style={{ borderLeftColor: tint }}>
                              <dl className="spb-facts">
                                {d.castingTime && <Fact k="Conjuração" v={d.castingTime} />}
                                {d.range && <Fact k="Alcance" v={d.range} />}
                                {d.duration && <Fact k="Duração" v={d.duration} />}
                                {d.components && <Fact k="Componentes" v={d.components} />}
                              </dl>
                              {(d.ritual || d.concentration) && (
                                <div className="spb-flags">
                                  {d.ritual && <Badge tone="gold">Ritual</Badge>}
                                  {d.concentration && <Badge tone="accent">Concentração</Badge>}
                                </div>
                              )}
                              <p className="spb-desc">{d.description ?? "Esta magia ainda não tem descrição registrada."}</p>
                              {d.higherLevels && (
                                <p className="spb-desc spb-desc--hl"><b>Em níveis superiores:</b> {d.higherLevels}</p>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        open={addStage !== "idle"}
        onClose={closeDialog}
        title={addStage === "warn" ? "Antes de aprender uma magia" : "Escolha a magia"}
        footer={addStage === "warn" ? (
          <>
            <Button variant="ghost" onClick={closeDialog}>Voltar</Button>
            <Button variant="primary" onClick={() => setAddStage("pick")}>Já combinei com o Mestre</Button>
          </>
        ) : undefined}
      >
        {addStage === "warn" ? (
          <Note>Magia nova muda o seu personagem. Combine com o Mestre da campanha antes de acrescentá-la ao grimório.</Note>
        ) : (
          <div className="k-stack" style={{ "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
            <div className="spb-search">
              <Search size={16} aria-hidden />
              <Input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar pelo nome" aria-label="Buscar magia pelo nome" />
            </div>
            {classKey && (
              <label className="spb-check">
                <input type="checkbox" checked={onlyClass} onChange={(e) => setOnlyClass(e.target.checked)} />
                Mostrar só as magias da minha classe
              </label>
            )}
            {error && <Note tone="bad">{error}</Note>}
            <ul className="spb-pick">
              {pickList.length === 0 ? (
                <li className="k-small">Nenhuma magia combina com essa busca. Tente outro nome ou desmarque o filtro de classe.</li>
              ) : (
                pickList.map((s) => (
                  <li key={s.id}>
                    <button type="button" className="spb-pick__item" onClick={() => addSpell(s)} disabled={adding}>
                      <span className="spb-pick__lvl">{s.level === 0 ? "T" : `${s.level}°`}</span>
                      <span className="spb-pick__name">{s.name}</span>
                      <span className="spb-pick__school" style={{ color: SCHOOL_COLORS[s.school] ?? undefined }}>{s.school}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>
        )}
      </Dialog>
    </div>
  );
}

/** Par rótulo/valor da ficha da magia. Fora do painel para não remontar a cada render. */
function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
