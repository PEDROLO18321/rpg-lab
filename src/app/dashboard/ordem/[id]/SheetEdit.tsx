"use client";

// Retratos são data-URLs geradas no navegador; next/image não otimiza isso.
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { Backpack, Camera, Gauge, IdCard, Minus, Plus, RotateCcw, Save, ScrollText, Sparkles, Swords, Trash2, UserRound, Dumbbell } from "lucide-react";
import { Button, Field, IconButton, Input, Note, Panel, Pick, Select, Textarea, Workspace } from "@/components/kit";
import {
  ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, type AttrKey, SKILLS, TRAIN_LABEL, type TrainDegree,
  CLASSES, nexLevel, BASE_MOVEMENT, computeDefense, computeVitals, ATTR_MAX, NEX_VALUES, PATENTES,
  type ClassId, type Element,
} from "@/lib/ordem/data";
import { ORIGINS } from "@/lib/ordem/origins";
import {
  DAMAGE_TYPE_LABEL, WEAPONS, PROTECTIONS, GENERAL_ITEMS, GENERAL_GROUP_LABEL,
} from "@/lib/ordem/items";
import { normalizeItems, type ConfiguredItem } from "@/lib/ordem/modifications";
import { TRAILS_BY_CLASS, CLASS_POWERS_BY_CLASS, PARANORMAL_POWERS } from "@/lib/ordem/abilities";
import { normalizeProgression, type OrdemProgression } from "@/lib/ordem/leveling";
import { RITUALS, RITUAL_COST, ELEMENT_LABEL_PT, maxRitualCircle, type RitualCircle } from "@/lib/ordem/rituals";
import { DegreeDot, DegreeLegend, DEGREES } from "./sheet-parts";
import { parse, type AnyChar } from "./sheet-types";

const ELEMENTS_ALL: Element[] = ["conhecimento", "energia", "morte", "sangue", "medo"];

type Part = "identidade" | "atributos" | "vitais" | "pericias" | "poderes" | "itens" | "rituais";

function NumberField({ label, value, onChange, min }: { label: string; value: number; onChange: (v: number) => void; min?: number }) {
  const clamp = (v: number) => (min != null ? Math.max(min, v) : v);
  return (
    <Field label={label}>
      <div className="ox-stepper">
        <IconButton label={`Diminuir ${label}`} size="sm" onClick={() => onChange(clamp(value - 1))}><Minus /></IconButton>
        <Input numeric type="number" aria-label={label} value={value} onChange={(e) => onChange(clamp(parseInt(e.target.value) || 0))} />
        <IconButton label={`Aumentar ${label}`} size="sm" onClick={() => onChange(clamp(value + 1))}><Plus /></IconButton>
      </div>
    </Field>
  );
}

function PickerGrid({ items, selected, onToggle, search }: { items: { id: string; name: string; sub: string }[]; selected: string[]; onToggle: (id: string) => void; search?: boolean }) {
  const [q, setQ] = useState("");
  const list = search && q ? items.filter((i) => i.name.toLowerCase().includes(q.toLowerCase())) : items;
  return (
    <div className="k-stack">
      {search && <Input aria-label="Buscar pelo nome" placeholder="Buscar pelo nome…" value={q} onChange={(e) => setQ(e.target.value)} />}
      <div className="k-grid ox-scroll" style={{ "--k-min": "220px" } as React.CSSProperties}>
        {list.map((i) => (
          <Pick key={i.id} selected={selected.includes(i.id)} onClick={() => onToggle(i.id)}>
            <span className="k-h3">{i.name}</span>
            <span className="k-small">{i.sub}</span>
          </Pick>
        ))}
      </div>
    </div>
  );
}

/** Modo Editar: tudo em seções; nada é conferido pelas regras. */
export function SheetEdit({ character, sheet, onSaved }: { character: AnyChar; sheet: AnyChar; onSaved: () => void }) {
  const [part, setPart] = useState<Part>("identidade");

  const [name, setName] = useState<string>(character.name);
  const [portraitUrl, setPortraitUrl] = useState<string | null>(character.portraitUrl ?? null);
  const [origin, setOrigin] = useState<string>(sheet.origin ?? "");
  const [className, setClassName] = useState<string>(sheet.className ?? "");
  const [trail, setTrail] = useState<string>(sheet.trail ?? "");
  const [patente, setPatente] = useState<string>(sheet.patente ?? "recruta");
  const [affinity, setAffinity] = useState<string>(sheet.affinity ?? "");

  const bg0 = parse<Record<string, string>>(sheet.background, {});
  const [appearance, setAppearance] = useState<string>(bg0.appearance ?? "");
  const [personality, setPersonality] = useState<string>(bg0.personality ?? "");
  const [history, setHistory] = useState<string>(bg0.history ?? "");
  const [objective, setObjective] = useState<string>(bg0.objective ?? "");

  const [attrs, setAttrs] = useState<Record<AttrKey, number>>({
    agi: sheet.agi, for: sheet.forca, int: sheet.int, pre: sheet.pre, vig: sheet.vig,
  });

  const [pv, setPv] = useState({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp ?? 0 });
  const [pe, setPe] = useState({ cur: sheet.peCurrent, max: sheet.peMax, temp: sheet.peTemp ?? 0 });
  const [san, setSan] = useState({ cur: sheet.sanCurrent, max: sheet.sanMax, temp: sheet.sanTemp ?? 0 });
  const [defense, setDefense] = useState<number>(sheet.defense ?? computeDefense(sheet.agi));
  const [movement, setMovement] = useState<number>(sheet.movement ?? BASE_MOVEMENT);
  const [prestige, setPrestige] = useState<number>(sheet.prestige ?? 0);
  const [nex, setNex] = useState<number>(sheet.nex ?? 5);

  const [skills, setSkills] = useState<Record<string, TrainDegree>>(parse<Record<string, TrainDegree>>(sheet.skills, {}));

  const prog0 = normalizeProgression(parse<unknown>(sheet.abilities, null), sheet.trail);
  const [classPowers, setClassPowers] = useState<string[]>(prog0.classPowers);
  const [paranormalPowers, setParanormalPowers] = useState<string[]>(prog0.paranormalPowers);

  const inv0 = parse<{ kind: string; id: string; mods?: string[]; curses?: string[] }[]>(sheet.inventory, []);
  const [weapons, setWeapons] = useState<ConfiguredItem[]>(normalizeItems(parse<unknown[]>(sheet.weapons, [])));
  const [protections, setProtections] = useState<ConfiguredItem[]>(normalizeItems(inv0.filter((i) => i.kind === "protection")));
  const [generalItems, setGeneralItems] = useState<ConfiguredItem[]>(normalizeItems(inv0.filter((i) => i.kind === "general")));

  const [selectedRituals, setSelectedRituals] = useState<string[]>(parse<string[]>(sheet.rituals, []));
  const [ritualSearch, setRitualSearch] = useState("");
  const [ritualElement, setRitualElement] = useState<Element | "all">("all");

  const [saving, setSaving] = useState(false);
  const [saved, setSavedLocal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const classTrails = className ? TRAILS_BY_CLASS[className as ClassId] ?? [] : [];
  const classPowerList = className ? CLASS_POWERS_BY_CLASS[className as ClassId] ?? [] : [];
  const maxCircle = maxRitualCircle(nex) ?? 1;

  const filteredRituals = RITUALS.filter((r) => {
    if (ritualElement !== "all" && r.element !== ritualElement) return false;
    if (ritualSearch && !r.name.toLowerCase().includes(ritualSearch.toLowerCase())) return false;
    return true;
  });

  const toggle = (arr: string[], set: (v: string[]) => void, id: string) =>
    set(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);

  // Marcar de novo preserva modificações e maldições já aplicadas ao item.
  const toggleItem = (arr: ConfiguredItem[], set: (v: ConfiguredItem[]) => void, id: string) =>
    set(arr.some((c) => c.id === id) ? arr.filter((c) => c.id !== id) : [...arr, { id, mods: [], curses: [] }]);

  function setAttr(k: AttrKey, v: number) {
    setAttrs((p) => ({ ...p, [k]: Math.max(0, Math.min(ATTR_MAX, v)) }));
  }

  function recalcVitals() {
    if (!className) return;
    const v = computeVitals(className as ClassId, nex, attrs.vig, attrs.pre, origin || undefined);
    setPv((p) => ({ ...p, max: v.pvMax, cur: v.pvMax }));
    setPe((p) => ({ ...p, max: v.peMax, cur: v.peMax }));
    setSan((p) => ({ ...p, max: v.sanMax, cur: v.sanMax }));
    setDefense(computeDefense(attrs.agi));
  }

  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setError("A imagem passa de 2 MB. Escolha uma menor."); return; }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setPortraitUrl(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  }

  async function save() {
    setSaving(true);
    setError(null);
    const progression: OrdemProgression = {
      trailId: trail || null, classPowers, paranormalPowers, features: prog0.features,
    };
    const inventory = [
      ...protections.map((c) => ({ kind: "protection", id: c.id, mods: c.mods, curses: c.curses })),
      ...generalItems.map((c) => ({ kind: "general", id: c.id, mods: c.mods, curses: c.curses })),
    ];
    try {
      const res = await fetch(`/api/ordem/characters/${character.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, portraitUrl,
          origin: sheet.origin ?? null, className: sheet.className ?? null, trail: sheet.trail ?? null,
          patente, affinity: affinity || null,
          agi: attrs.agi, forca: attrs.for, int: attrs.int, pre: attrs.pre, vig: attrs.vig,
          pvCurrent: pv.cur, pvMax: pv.max, pvTemp: pv.temp,
          peCurrent: pe.cur, peMax: pe.max, peTemp: pe.temp,
          sanCurrent: san.cur, sanMax: san.max, sanTemp: san.temp,
          defense, movement, prestige, nex: sheet.nex,
          skills, abilities: progression,
          rituals: selectedRituals, weapons, inventory,
          background: { appearance, personality, history, objective },
        }),
      });
      if (!res.ok) { const j = await res.json().catch(() => ({})); throw new Error(j.error ?? "As mudanças não foram salvas. Veja sua conexão e tente de novo."); }
      setSavedLocal(true);
      onSaved();
      setTimeout(() => setSavedLocal(false), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "As mudanças não foram salvas. Veja sua conexão e tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  const items: { id: Part; label: string; icon: React.ReactNode }[] = [
    { id: "identidade", label: "Identidade", icon: <IdCard /> },
    { id: "atributos", label: "Atributos", icon: <Dumbbell /> },
    { id: "vitais", label: "Vitais e progressão", icon: <Gauge /> },
    { id: "pericias", label: "Perícias", icon: <UserRound /> },
    { id: "poderes", label: "Poderes", icon: <Sparkles /> },
    { id: "itens", label: "Itens", icon: <Backpack /> },
    { id: "rituais", label: "Rituais", icon: <ScrollText /> },
  ];

  const locked = "Travado para não bagunçar a progressão da ficha.";

  return (
    <div className="k-stack ox-mode">
      <Note>Aqui você mexe em tudo: nome, foto, atributos, vitais, perícias, poderes, rituais e itens. Nada é conferido pelas regras, então os números ficam por sua conta. Salve ao terminar.</Note>

      <Workspace<Part> label="Seções da edição" items={items} value={part} onChange={setPart}>
        {part === "identidade" && (
          <div className="k-stack">
            <Panel title="Quem é">
              <div className="ox-idedit">
                <div className="k-stack ox-portrait">
                  <div className="ox-portrait__img">{portraitUrl ? <img src={portraitUrl} alt="" /> : <span className="k-small">Sem foto</span>}</div>
                  <label className="k-btn k-btn--secondary k-btn--sm">
                    <Camera aria-hidden />Enviar foto
                    <input type="file" accept="image/*" aria-label="Enviar foto do agente" onChange={onPickPhoto} className="ox-hidden" />
                  </label>
                  {portraitUrl && <Button size="sm" variant="danger" icon={<Trash2 />} onClick={() => setPortraitUrl(null)}>Tirar foto</Button>}
                </div>
                <div className="k-grid" style={{ "--k-min": "190px" } as React.CSSProperties}>
                  <Field label="Nome" htmlFor="ox-e-name"><Input id="ox-e-name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
                  <Field label="Origem" htmlFor="ox-e-origin" hint={locked}>
                    <Select id="ox-e-origin" value={origin} disabled onChange={(e) => setOrigin(e.target.value)}>
                      <option value="">Nenhuma</option>
                      {ORIGINS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Classe" htmlFor="ox-e-class" hint={locked}>
                    <Select id="ox-e-class" value={className} disabled onChange={(e) => { setClassName(e.target.value); setTrail(""); }}>
                      <option value="">Nenhuma</option>
                      {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Trilha" htmlFor="ox-e-trail" hint={locked}>
                    <Select id="ox-e-trail" value={trail} disabled onChange={(e) => setTrail(e.target.value)}>
                      <option value="">Sem trilha</option>
                      {classTrails.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Patente" htmlFor="ox-e-pat">
                    <Select id="ox-e-pat" value={patente} onChange={(e) => setPatente(e.target.value)}>
                      {PATENTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </Select>
                  </Field>
                  <Field label="Afinidade" htmlFor="ox-e-aff">
                    <Select id="ox-e-aff" value={affinity} onChange={(e) => setAffinity(e.target.value)}>
                      <option value="">Nenhuma</option>
                      {ELEMENTS_ALL.map((e) => <option key={e} value={e}>{ELEMENT_LABEL_PT[e]}</option>)}
                    </Select>
                  </Field>
                </div>
              </div>
            </Panel>
            <Panel title="Conceito">
              <div className="k-grid" style={{ "--k-min": "260px" } as React.CSSProperties}>
                <Field label="Aparência" htmlFor="ox-e-ap"><Textarea id="ox-e-ap" rows={3} value={appearance} onChange={(e) => setAppearance(e.target.value)} /></Field>
                <Field label="Personalidade" htmlFor="ox-e-pe"><Textarea id="ox-e-pe" rows={3} value={personality} onChange={(e) => setPersonality(e.target.value)} /></Field>
                <Field label="História" htmlFor="ox-e-hi"><Textarea id="ox-e-hi" rows={3} value={history} onChange={(e) => setHistory(e.target.value)} /></Field>
                <Field label="Objetivo" htmlFor="ox-e-ob"><Textarea id="ox-e-ob" rows={3} value={objective} onChange={(e) => setObjective(e.target.value)} /></Field>
              </div>
            </Panel>
          </div>
        )}

        {part === "atributos" && (
          <Panel title={`Atributos (0 a ${ATTR_MAX})`}>
            <div className="ox-orbs">
              {ATTR_KEYS.map((k) => <NumberField key={k} label={`${ATTR_ABBR[k]} · ${ATTR_LABEL[k]}`} value={attrs[k]} onChange={(v) => setAttr(k, v)} />)}
            </div>
          </Panel>
        )}

        {part === "vitais" && (
          <div className="k-stack">
            <Panel title="Vitais" actions={<Button size="sm" icon={<RotateCcw />} disabled={!className} title="Refaz máximos e defesa pelos atributos e pelo NEX; PV, PE e SAN atuais voltam ao máximo." onClick={recalcVitals}>Recalcular tudo</Button>}>
              <p className="k-small ox-hint">Os pontos temporários (Temp.) são gastos antes dos atuais.</p>
              <div className="k-grid" style={{ "--k-min": "170px" } as React.CSSProperties}>
                <NumberField label="PV atual" value={pv.cur} onChange={(v) => setPv({ ...pv, cur: v })} />
                <NumberField label="PV máximo" value={pv.max} onChange={(v) => setPv({ ...pv, max: v })} />
                <NumberField label="PV temporário" value={pv.temp} min={0} onChange={(v) => setPv({ ...pv, temp: v })} />
                <NumberField label="PE atual" value={pe.cur} onChange={(v) => setPe({ ...pe, cur: v })} />
                <NumberField label="PE máximo" value={pe.max} onChange={(v) => setPe({ ...pe, max: v })} />
                <NumberField label="PE temporário" value={pe.temp} min={0} onChange={(v) => setPe({ ...pe, temp: v })} />
                <NumberField label="SAN atual" value={san.cur} onChange={(v) => setSan({ ...san, cur: v })} />
                <NumberField label="SAN máxima" value={san.max} onChange={(v) => setSan({ ...san, max: v })} />
                <NumberField label="SAN temporária" value={san.temp} min={0} onChange={(v) => setSan({ ...san, temp: v })} />
              </div>
            </Panel>
            <Panel title="Combate e progressão">
              <p className="k-small ox-hint">O NEX mede o quanto o agente já foi tocado pelo Outro Lado; os Pontos de Prestígio (PP) definem a patente.</p>
              <div className="k-grid" style={{ "--k-min": "170px" } as React.CSSProperties}>
                <NumberField label="Defesa" value={defense} onChange={setDefense} />
                <NumberField label="Deslocamento" value={movement} onChange={setMovement} />
                <NumberField label="Prestígio (PP)" value={prestige} min={0} onChange={setPrestige} />
                <Field label="NEX" htmlFor="ox-e-nex" hint={locked}>
                  <Select id="ox-e-nex" value={String(nex)} disabled onChange={(e) => setNex(parseInt(e.target.value))}>
                    {NEX_VALUES.map((n) => <option key={n} value={n}>{n}% · nível {nexLevel(n)}</option>)}
                  </Select>
                </Field>
              </div>
            </Panel>
          </div>
        )}

        {part === "pericias" && (
          <Panel title="Perícias" actions={<DegreeLegend />}>
            <p className="k-small ox-hint">Toque na bolinha para passar ao próximo grau.</p>
            <div className="ox-skillgrid">
              {SKILLS.map((s) => {
                const degree = skills[s.id] ?? "destreinado";
                return (
                  <div key={s.id} className="ox-skill" data-trained={degree !== "destreinado" ? "" : undefined}>
                    <DegreeDot degree={degree} onClick={() => {
                      const next = DEGREES[(DEGREES.indexOf(degree) + 1) % DEGREES.length];
                      const u = { ...skills }; if (next === "destreinado") delete u[s.id]; else u[s.id] = next; setSkills(u);
                    }} />
                    <span className="ox-skill__name" title={TRAIN_LABEL[degree]}>{s.name}</span>
                    <span className="ox-skill__attr">{ATTR_ABBR[s.attr]}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        )}

        {part === "poderes" && (
          <div className="k-stack">
            {classPowerList.length > 0 && (
              <Panel title={`Poderes de classe (${classPowers.length})`}>
                <div className="k-grid ox-scroll" style={{ "--k-min": "240px" } as React.CSSProperties}>
                  {classPowerList.map((p) => (
                    <Pick key={p.id} selected={classPowers.includes(p.id)} onClick={() => toggle(classPowers, setClassPowers, p.id)}>
                      <span className="k-h3">{p.name}</span>
                      {p.prerequisite && <span className="k-small">Pré-requisito: {p.prerequisite}</span>}
                      <span className="k-small">{p.description}</span>
                    </Pick>
                  ))}
                </div>
              </Panel>
            )}
            <Panel title={`Poderes paranormais (${paranormalPowers.length})`}>
              <div className="k-grid ox-scroll" style={{ "--k-min": "230px" } as React.CSSProperties}>
                {PARANORMAL_POWERS.map((p) => (
                  <Pick key={p.id} selected={paranormalPowers.includes(p.id)} onClick={() => toggle(paranormalPowers, setParanormalPowers, p.id)}>
                    <span className="k-h3">{p.name}</span>
                    <span className="k-eyebrow">{p.element}{p.prerequisite ? ` · requer ${p.prerequisite}` : ""}</span>
                    <span className="k-small">{p.description}</span>
                    <span className="k-small"><b>Afinidade:</b> {p.affinity}</span>
                  </Pick>
                ))}
              </div>
            </Panel>
          </div>
        )}

        {part === "itens" && (
          <div className="k-stack">
            <Panel title={`Armas (${weapons.length})`} actions={<Swords aria-hidden />}>
              <p className="k-small ox-hint">Modificações e maldições das armas ficam como estão. Para trocá-las, refaça o item na Forja.</p>
              <PickerGrid search items={WEAPONS.map((w) => ({ id: w.id, name: w.name, sub: `${w.damage} · ${DAMAGE_TYPE_LABEL[w.type]} · crít ${w.crit}${w.range ? ` · ${w.range}` : ""}` }))} selected={weapons.map((c) => c.id)} onToggle={(id) => toggleItem(weapons, setWeapons, id)} />
            </Panel>
            <Panel title={`Proteções (${protections.length})`}>
              <PickerGrid items={PROTECTIONS.map((p) => ({ id: p.id, name: p.name, sub: `Defesa +${p.defense}${p.note ? ` · ${p.note}` : ""}` }))} selected={protections.map((c) => c.id)} onToggle={(id) => toggleItem(protections, setProtections, id)} />
            </Panel>
            <Panel title={`Itens gerais (${generalItems.length})`}>
              <PickerGrid search items={GENERAL_ITEMS.map((g) => ({ id: g.id, name: g.name, sub: `${GENERAL_GROUP_LABEL[g.group]} · ${g.desc}` }))} selected={generalItems.map((c) => c.id)} onToggle={(id) => toggleItem(generalItems, setGeneralItems, id)} />
            </Panel>
          </div>
        )}

        {part === "rituais" && (
          <Panel title={`Rituais conhecidos (${selectedRituals.length})`}>
            <div className="k-stack">
              <div className="k-row">
                <Input className="ox-grow" aria-label="Buscar ritual" placeholder="Buscar ritual…" value={ritualSearch} onChange={(e) => setRitualSearch(e.target.value)} />
                <Select className="ox-grow" aria-label="Filtrar por elemento" value={ritualElement} onChange={(e) => setRitualElement(e.target.value as Element | "all")}>
                  <option value="all">Todos os elementos</option>
                  {ELEMENTS_ALL.map((el) => <option key={el} value={el}>{ELEMENT_LABEL_PT[el]}</option>)}
                </Select>
              </div>
              <p className="k-small">Com NEX {nex}%, o agente alcança até o {maxCircle}º círculo, mas você pode marcar rituais mais altos.</p>
              <div className="k-grid ox-scroll" style={{ "--k-min": "240px" } as React.CSSProperties}>
                {filteredRituals.map((r) => (
                  <Pick key={r.id} selected={selectedRituals.includes(r.id)} onClick={() => toggle(selectedRituals, setSelectedRituals, r.id)}>
                    <span className="k-h3">{r.name}</span>
                    <span className="k-small">{r.circle}º círculo · {RITUAL_COST[r.circle as RitualCircle]} PE · {ELEMENT_LABEL_PT[r.element]}</span>
                    <span className="k-small">{r.execution} · {r.duration}</span>
                  </Pick>
                ))}
              </div>
            </div>
          </Panel>
        )}
      </Workspace>

      <div className="k-dock">
        <span className="k-small" role="status">{saved ? "Mudanças salvas." : error ? "" : "As alterações só valem depois de salvar."}</span>
        {error && <Note tone="bad">{error}</Note>}
        <Button variant="primary" icon={<Save />} disabled={saving} onClick={save}>{saving ? "Salvando…" : "Salvar mudanças"}</Button>
      </div>
    </div>
  );
}
