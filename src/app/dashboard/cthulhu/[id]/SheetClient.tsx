"use client";

import { useState, useCallback, useRef } from "react";
import {
  BookOpen, Brain, Camera, Check, Crosshair, Dices, Download, Minus, Plus, RotateCcw,
  Save, TrendingUp, Trash2, X,
} from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { safeFileName, parseJsonField } from "@/lib/characterTransfer";
import {
  SKILLS, ATTR_ABBR, ATTR_LABELS, OCCUPATIONS, WEAPONS,
  getSkillBase, half, fifth, calcDamageBonus, calcCorpo,
  resolveCheck, rollWeaponDamage, rollImprovement, CHECK_LABELS, rollPercentileDice,
  type AttrKey, type CthulhuAttrs, type SkillCheck, type Weapon, type PercentileRoll,
} from "@/lib/cthulhu/data";
import { CTHULHU_STATES, CTHULHU_STATE_BY_ID } from "@/lib/cthulhu/states";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { DicePanel } from "@/components/play/DicePanel";
import { PLAY_THEME } from "@/components/play/theme";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { summarizeOutcome } from "@/lib/items/custom";
import {
  Badge, Button, Chip, Dialog, Empty, Field, IconButton, Input, Meter, Monogram, Note,
  Orb, Page, Panel, Segmented, Select, Stat, Tabs, Textarea,
} from "@/components/kit";
import {
  GRIMOIRE_CATALOG, MANIAS_LIST, PHOBIAS_LIST,
  type CthulhuSpell, type InsanityData,
} from "./grimorio";
import "./ficha.css";

const ATTR_KEYS: AttrKey[] = ["for", "con", "tam", "des", "apa", "int", "pod", "edu"];

type Sheet = {
  occupation:   string | null;
  era:          string | null;
  age:          number | null;
  atribFor:     number; atribCon: number; atribTam: number;
  atribDes:     number; atribApa: number; atribInt: number;
  atribPod:     number; atribEdu: number;
  sanCurrent:   number; sanMax:   number;
  pvMax:        number; pvCurrent: number;
  luck:         number; mov:      number; pmCurrent: number;
  pvTemp:       number; sanTemp:  number; pmTemp: number;
  skills:       string | null;
  skillChecks:  string | null;
  background:   string | null;
  weapons:      string | null;
  equipment:    string | null;
  notes:        string | null;
  insanityData: string | null;
  spellsData:   string | null;
};

type DevResult = { id: string; name: string; from: number; roll: number; improved: boolean; gain: number; to: number };

type RollEntry =
  | { kind: "check"; label: string; check: SkillCheck; dice?: PercentileRoll }
  | { kind: "damage"; label: string; segments: { label?: string; total: number; expr: string; rolls: number[] }[] }
  | { kind: "raw"; label: string; total: number; expr: string; rolls: number[] };

type Character = { id: string; name: string; portraitUrl: string | null; customItems?: unknown; cthulhuSheet: Sheet; system: { name: string }; user?: { name: string | null } | null };

interface Props { character: Character; }

type Mode = "ficha" | "jogar" | "editar";
type PlayTab = "testes" | "combate" | "mente" | "magia" | "bolsa";

const BG_LABELS: Record<string, string> = {
  personalDescription:  "Aparência e jeito",
  ideology:             "No que acredita",
  significantPeople:    "Quem importa",
  meaningfulLocations:  "Lugares que marcaram",
  treasuredPossessions: "Objeto de estimação",
  traits:               "Mania ou marca registrada",
  backstory:            "Como chegou até aqui",
  injuries:             "Cicatrizes e traumas",
};

const STATUS_LABEL: Record<InsanityData["status"], string> = {
  normal: "Lúcido",
  temp_insane: "Insano (temporário)",
  indef_insane: "Insano (indefinido)",
};

export function SheetClient({ character }: Props) {
  const s = character.cthulhuSheet;
  const access = useSheetAccess();

  // ── Estado editável ──
  const [name,       setName]       = useState(character.name);
  const [occupation, setOccupation] = useState(s.occupation ?? "");
  const [age,        setAge]        = useState(s.age ?? 25);
  const [era,        setEra]        = useState<"1920s" | "modern">(s.era === "modern" ? "modern" : "1920s");
  const [attrs, setAttrs] = useState<Record<AttrKey, number>>({
    for: s.atribFor, con: s.atribCon, tam: s.atribTam, des: s.atribDes,
    apa: s.atribApa, int: s.atribInt, pod: s.atribPod, edu: s.atribEdu,
  });
  const [pvMax,  setPvMax]  = useState(s.pvMax);
  const [sanMax, setSanMax] = useState(s.sanMax);
  const [mov,    setMov]    = useState(s.mov);

  const [pvCurrent,  setPvCurrent]  = useState(s.pvCurrent);
  const [sanCurrent, setSanCurrent] = useState(s.sanCurrent);
  const [pmCurrent,  setPmCurrent]  = useState(s.pmCurrent);
  const [luck,       setLuck]       = useState(s.luck);
  const [pvTemp,  setPvTemp]  = useState(s.pvTemp  ?? 0);
  const [sanTemp, setSanTemp] = useState(s.sanTemp ?? 0);
  const [pmTemp,  setPmTemp]  = useState(s.pmTemp  ?? 0);

  const [skillPoints, setSkillPoints] = useState<Record<string, number>>(() => parseJsonField<Record<string, number>>(s.skills, {}));
  const [marked, setMarked] = useState<string[]>(() => parseJsonField<string[]>(s.skillChecks, []));

  const [mode, setMode] = useState<Mode>("ficha");
  const [playTab, setPlayTab] = useState<PlayTab>("testes");
  const editMode = mode === "editar";
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [devOpen,  setDevOpen]  = useState(false);
  const [devResults, setDevResults] = useState<DevResult[] | null>(null);

  const [portrait,       setPortrait]       = useState<string | null>(character.portraitUrl ?? null);
  const [equipmentText,  setEquipmentText]  = useState(s.equipment ?? "");
  const [weaponIds,      setWeaponIds]      = useState<string[]>(() => parseJsonField<string[]>(s.weapons, []));
  const [editBg,         setEditBg]         = useState<Record<string, string>>(() => parseJsonField<Record<string, string>>(s.background, {}));
  const [weaponPickerOpen, setWeaponPickerOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const background = editBg;
  const equipped: Weapon[] = WEAPONS.filter((w) => weaponIds.includes(w.id));

  const attrsFull: CthulhuAttrs = { ...attrs, sorte: luck };
  const pmMax = Math.floor(attrs.pod / 5);

  const parseInsanity = (): InsanityData => parseJsonField<InsanityData>(s.insanityData, { sessionLoss: 0, status: "normal", phobias: [], manias: [], notes: "", states: [] });
  const [insanity, setInsanityRaw] = useState<InsanityData>(parseInsanity);

  function setInsanity(patch: Partial<InsanityData>) {
    const next = { ...insanity, ...patch };
    setInsanityRaw(next);
    patchSheet({ insanityData: next });
  }

  function sanLost(amount: number) {
    const newLoss = insanity.sessionLoss + amount;
    const threshold = Math.floor(sanMax / 5);
    const status: InsanityData["status"] = newLoss >= threshold ? "indef_insane" : amount >= 5 ? "temp_insane" : insanity.status;
    setInsanity({ sessionLoss: newLoss, status });
  }

  function addTag(field: "phobias" | "manias", value: string) {
    const v = value.trim();
    if (!v || insanity[field].includes(v)) return;
    setInsanity({ [field]: [...insanity[field], v] });
  }

  function removeTag(field: "phobias" | "manias", value: string) {
    setInsanity({ [field]: insanity[field].filter((t) => t !== value) });
  }

  const [spells, setSpellsRaw] = useState<CthulhuSpell[]>(() => parseJsonField<CthulhuSpell[]>(s.spellsData, []));
  const [spellOpen, setSpellOpen] = useState<"closed" | "manual" | "grimoire">("closed");
  const [spellForm, setSpellForm] = useState<Omit<CthulhuSpell, "id">>({ name: "", mpCost: 1, sanCost: "1", castingTime: "1 rodada", notes: "" });

  function saveSpells(next: CthulhuSpell[]) {
    setSpellsRaw(next);
    patchSheet({ spellsData: next });
  }
  function addSpell() {
    if (!spellForm.name.trim()) return;
    saveSpells([...spells, { ...spellForm, id: crypto.randomUUID() }]);
    setSpellForm({ name: "", mpCost: 1, sanCost: "1", castingTime: "1 rodada", notes: "" });
    setSpellOpen("closed");
  }
  function learnFromGrimoire(entry: Omit<CthulhuSpell, "id">) {
    if (spells.some((sp) => sp.name === entry.name)) return;
    saveSpells([...spells, { ...entry, id: crypto.randomUUID() }]);
  }
  function removeSpell(id: string) { saveSpells(spells.filter((sp) => sp.id !== id)); }

  const [log, setLog] = useState<(RollEntry & { id: number })[]>([]);
  const [fxRoll, setFxRoll] = useState<DiceFxRoll | null>(null);
  const logId = useRef(0);

  function pushLog(entry: RollEntry) {
    const e = { ...entry, id: ++logId.current };
    setLog((prev) => [e, ...prev].slice(0, 12));
    setFxRoll(toFx(e));
  }

  /** O dado que o toast mostra: o percentual dos testes, ou a face rolada. */
  function toFx(e: RollEntry & { id: number }): DiceFxRoll {
    if (e.kind === "check") {
      return { id: e.id, label: e.label, dice: 100, total: e.check.roll,
        isCrit: e.check.level === "critico", isFumble: e.check.level === "desastre" };
    }
    if (e.kind === "damage") {
      const faces = parseInt(e.segments[0]?.expr.split(/[dD]/)[1] ?? "6", 10) || 6;
      return { id: e.id, label: e.label, dice: faces, total: e.segments.reduce((a, sg) => a + sg.total, 0) };
    }
    return { id: e.id, label: e.label, dice: parseInt(e.expr.split(/[dD%]/)[1] ?? "6", 10) || 100, total: e.total };
  }

  // Saldo de dados de dezenas extras: positivo é bônus, negativo é penalidade.
  // Um de cada se anula, então um único número representa a regra inteira.
  const [diceMod, setDiceMod] = useState(0);

  function rollCheck(label: string, target: number) {
    const dice = rollPercentileDice(Math.max(0, diceMod), Math.max(0, -diceMod));
    pushLog({ kind: "check", label, check: resolveCheck(target, dice.result), dice });
  }

  const states = insanity.states ?? [];
  function toggleState(id: string) {
    setInsanity({ states: states.includes(id) ? states.filter((x) => x !== id) : [...states, id] });
  }
  function rollDamage(weapon: Weapon) {
    const segs = rollWeaponDamage(weapon, attrsFull);
    pushLog({
      kind: "damage",
      label: `Dano · ${weapon.name}`,
      segments: segs.map((sg) => ({ label: sg.label, total: sg.result.total, expr: sg.result.expr, rolls: sg.result.rolls })),
    });
  }

  const occ  = OCCUPATIONS.find((o) => o.id === occupation);
  const eraLabel = era === "modern" ? "Moderno" : "Anos 1920";

  const allSkills = SKILLS
    .filter((sk) => sk.id !== "nivel_credito")
    .map((sk) => ({
      ...sk,
      base:  getSkillBase(sk, attrs.edu, attrs.des),
      total: getSkillBase(sk, attrs.edu, attrs.des) + (skillPoints[sk.id] ?? 0),
      added: skillPoints[sk.id] ?? 0,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt"));

  const patchSheet = useCallback(async (updates: Record<string, unknown>) => {
    setSaving(true);
    await saveSheet(`/api/cthulhu/characters/${character.id}`, updates).finally(() => setSaving(false));
  }, [character.id]);

  // ── Vitais: o temporário absorve o dano antes do valor atual ──
  function changeVital(
    delta: number,
    cur: number, setCur: (n: number) => void, curKey: string,
    temp: number, setTemp: (n: number) => void, tempKey: string,
    max: number,
  ) {
    if (delta < 0) {
      let dmg = -delta;
      let t = temp;
      if (t > 0) { const absorbed = Math.min(t, dmg); t -= absorbed; dmg -= absorbed; }
      const nc = Math.max(0, cur - dmg);
      setTemp(t); setCur(nc);
      patchSheet({ [curKey]: nc, [tempKey]: t });
    } else {
      const nc = Math.min(max, cur + delta);
      setCur(nc);
      patchSheet({ [curKey]: nc });
    }
  }
  function changeTemp(delta: number, temp: number, setTemp: (n: number) => void, key: string) {
    const nt = Math.max(0, temp + delta);
    setTemp(nt);
    patchSheet({ [key]: nt });
  }
  function adjustLuck(delta: number) {
    const next = Math.max(0, Math.min(99, luck + delta));
    setLuck(next);
    patchSheet({ luck: next });
  }

  // ── Retrato ──
  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width  = Math.round(img.width  * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setPortrait(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  // ── Armas ──
  function toggleSheetWeapon(id: string) {
    const next = weaponIds.includes(id) ? weaponIds.filter((w) => w !== id) : [...weaponIds, id];
    setWeaponIds(next);
    patchSheet({ weapons: next });
  }

  // ── Melhoria de perícias ──
  function toggleMark(id: string) {
    const next = marked.includes(id) ? marked.filter((m) => m !== id) : [...marked, id];
    setMarked(next);
    patchSheet({ skillChecks: next });
  }

  function runDevelopment() {
    const results: DevResult[] = [];
    const nextPoints = { ...skillPoints };
    for (const id of marked) {
      const sk = SKILLS.find((x) => x.id === id);
      if (!sk) continue;
      const base = getSkillBase(sk, attrs.edu, attrs.des);
      const from = base + (skillPoints[id] ?? 0);
      const imp  = rollImprovement(from);
      results.push({ id, name: sk.name, from, roll: imp.roll, improved: imp.improved, gain: imp.gain, to: imp.newValue });
      if (imp.improved) nextPoints[id] = Math.max(0, imp.newValue - base);
    }
    setSkillPoints(nextPoints);
    setMarked([]);
    setDevResults(results);
    patchSheet({ skills: nextPoints, skillChecks: [] });
  }

  const closeDev = useCallback(() => setDevOpen(false), []);

  // ── Gravar edições ──
  async function saveEdits() {
    // Os valores atuais não passam dos novos máximos.
    const current = {
      pvCurrent: Math.min(pvCurrent, pvMax), sanCurrent: Math.min(sanCurrent, sanMax), pmCurrent: Math.min(pmCurrent, pmMax),
    };
    await patchSheet({
      ...current,
      name,
      occupation: occupation || null,
      age,
      era,
      atribFor: attrs.for, atribCon: attrs.con, atribTam: attrs.tam, atribDes: attrs.des,
      atribApa: attrs.apa, atribInt: attrs.int, atribPod: attrs.pod, atribEdu: attrs.edu,
      pvMax, sanMax, mov,
      skills: skillPoints,
      portraitUrl: portrait,
      weapons: weaponIds,
      equipment: equipmentText || null,
      background: Object.keys(editBg).length > 0 ? editBg : null,
    });
    setPvCurrent(current.pvCurrent);
    setSanCurrent(current.sanCurrent);
    setPmCurrent(current.pmCurrent);
    setWeaponPickerOpen(false);
    // Fica no Editar e confirma: sair sozinho da aba deixava o usuário sem
    // saber se gravou, e obrigava a voltar para conferir.
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function setAttr(k: AttrKey, v: number) {
    setAttrs((p) => ({ ...p, [k]: Math.max(0, Math.min(99, v || 0)) }));
  }
  function setSkillTotal(id: string, base: number, total: number) {
    setSkillPoints((p) => ({ ...p, [id]: Math.max(0, (total || 0) - base) }));
  }

  const sessionLimit = Math.floor(sanMax / 5);
  const mythosTotal = allSkills.find((sk) => sk.id === "mythos")?.total ?? 0;

  // Blocos que a Ficha, o Jogar e o Editar mostram iguais. São constantes e não
  // componentes: um componente declarado aqui remontaria a cada render e os
  // campos de texto perderiam o foco no meio da digitação.

  const blocoCaracteristicas = (
    <div className="cs-orbs">
      {ATTR_KEYS.map((k) => {
        const v = attrs[k];
        return (
          <Orb
            key={k}
            label={ATTR_ABBR[k]}
            value={v}
            mod={`½ ${half(v)} · ⅕ ${fifth(v)}`}
            title={`Rolar ${ATTR_LABELS[k]} (${v}%)`}
            onClick={() => rollCheck(`${ATTR_LABELS[k]} (${v}%)`, v)}
          />
        );
      })}
    </div>
  );

  const renderSkill = (sk: (typeof allSkills)[number]) => {
    const isMarked = marked.includes(sk.id);
    return (
      <li key={sk.id} className="cs-skill" data-trained={sk.added > 0 || undefined} data-marked={isMarked || undefined}>
        <button
          type="button"
          className="cs-mark"
          aria-pressed={isMarked}
          aria-label={`Marcar ${sk.name} como usada com sucesso`}
          title={isMarked ? "Desmarcar" : "Usada com sucesso nesta sessão"}
          onClick={() => toggleMark(sk.id)}
        >
          <Check aria-hidden />
        </button>
        <button type="button" className="cs-skill__roll" title={`Rolar ${sk.name}`} onClick={() => rollCheck(`${sk.name} (${sk.total}%)`, sk.total)}>
          <span className="cs-skill__name">{sk.name}</span>
          <span className="cs-skill__pct">{sk.total}%</span>
          <span className="cs-skill__frac"><span>½ {half(sk.total)}</span><span>⅕ {fifth(sk.total)}</span></span>
          <Meter value={Math.min(sk.total, 100)} max={100} />
        </button>
      </li>
    );
  };

  const blocoPericias = editMode ? (
    <>
      <p className="k-small cs-hint">Informe o valor total de cada perícia; o sistema calcula quanto veio de pontos acima da base.</p>
      <ul className="cs-skills">
        {allSkills.map((sk) => (
          <li key={sk.id} className="cs-skill cs-skill__edit">
            <label htmlFor={`sk-${sk.id}`}>
              <span className="cs-skill__name" style={{ display: "block" }}>{sk.name}</span>
              <span className="k-small">base {sk.base}%</span>
            </label>
            <Input
              id={`sk-${sk.id}`} numeric type="number" min={0} max={99} value={sk.total}
              onChange={(e) => setSkillTotal(sk.id, sk.base, parseInt(e.target.value))}
            />
          </li>
        ))}
      </ul>
    </>
  ) : (
    <>
      <p className="k-small cs-hint">
        Toque numa perícia para testar. O quadrinho à esquerda marca as que deram certo na sessão
        {marked.length > 0 && <b style={{ color: "var(--accent-light)" }}> ({marked.length} {marked.length > 1 ? "marcadas" : "marcada"})</b>}
        ; elas entram na melhoria de perícias.
      </p>
      {allSkills.some((sk) => sk.added > 0) && (
        <div className="cs-group">
          <span className="k-eyebrow">Treinadas</span>
          <ul className="cs-skills">{allSkills.filter((sk) => sk.added > 0).map(renderSkill)}</ul>
        </div>
      )}
      <div className="cs-group">
        <span className="k-eyebrow">Valor base</span>
        <ul className="cs-skills">{allSkills.filter((sk) => sk.added === 0).map(renderSkill)}</ul>
      </div>
    </>
  );

  const blocoArmas = (
    <div className="k-stack">
      {equipped.length === 0 && <p className="k-text">Nenhuma arma na ficha.</p>}
      <ul className="cs-rows">
        {equipped.map((w) => {
          const skillTot = getSkillBase(SKILLS.find((sk) => sk.id === w.skillId)!, attrs.edu, attrs.des) + (skillPoints[w.skillId] ?? 0);
          return (
            <li key={w.id} className="cs-row">
              <div className="cs-row__body">
                <div className="cs-row__title">{w.name}</div>
                <div className="cs-row__meta">
                  {w.skillName} <b>{skillTot}%</b> · dano {w.damage}{w.addDB ? "+DX" : ""}{w.halfDB ? "+½DX" : ""} · {w.range}
                </div>
              </div>
              <div className="cs-row__acts">
                {editMode ? (
                  <Button size="sm" variant="danger" icon={<Trash2 />} onClick={() => toggleSheetWeapon(w.id)}>Tirar da ficha</Button>
                ) : (
                  <>
                    <Button size="sm" icon={<Crosshair />} onClick={() => rollCheck(`Ataque · ${w.name} (${skillTot}%)`, skillTot)}>Atacar</Button>
                    <Button size="sm" variant="primary" icon={<Dices />} onClick={() => rollDamage(w)}>Dano</Button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {editMode && (
        <>
          <div>
            <Button size="sm" variant="secondary" icon={weaponPickerOpen ? <X /> : <Plus />} onClick={() => setWeaponPickerOpen((o) => !o)} aria-expanded={weaponPickerOpen}>
              {weaponPickerOpen ? "Fechar a lista" : "Incluir arma"}
            </Button>
          </div>
          {weaponPickerOpen && (
            <div className="k-stack">
              {(["corpo", "arremesso", "pistola", "rifle", "espingarda"] as const).map((cat) => {
                const list = WEAPONS.filter((w) => w.category === cat && !weaponIds.includes(w.id));
                if (!list.length) return null;
                const catLabel: Record<string, string> = { corpo: "Corpo a corpo", arremesso: "Arremesso", pistola: "Pistolas", rifle: "Rifles", espingarda: "Espingardas" };
                return (
                  <div key={cat} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    <span className="k-eyebrow">{catLabel[cat]}</span>
                    <div className="cs-weapons-pick">
                      {list.map((w) => (
                        <button key={w.id} type="button" className="k-pick" onClick={() => toggleSheetWeapon(w.id)}>
                          <span className="cs-row__title">{w.name}</span>
                          <span className="cs-row__meta">{w.damage}{w.addDB ? "+DX" : ""}{w.halfDB ? "+½DX" : ""} · {w.range}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );

  const blocoFeiticos = (
    <div className="k-stack">
      <p className="k-small">
        Feitiços aprendidos em tomos, com cultistas ou com entidades. Cada conjuração gasta PM e pode custar Sanidade.
      </p>
      {spells.length === 0 && spellOpen === "closed" && (
        <p className="k-text">Nenhum feitiço aprendido ainda.</p>
      )}
      {spells.length > 0 && (
        <ul className="cs-rows">
          {spells.map((sp) => (
            <li key={sp.id} className="cs-row">
              <div className="cs-row__body">
                <div className="cs-row__title">{sp.name}</div>
                <div className="cs-row__meta">PM <b>{sp.mpCost}</b> · SAN <b style={{ color: "var(--danger)" }}>−{sp.sanCost}</b> · {sp.castingTime}</div>
                {sp.notes && <div className="cs-row__desc">{sp.notes}</div>}
              </div>
              <div className="cs-row__acts">
                <Button size="sm" variant="primary" icon={<Dices />} title={`Rolar Mythos ${mythosTotal}% para conjurar`} onClick={() => rollCheck(`Conjurar · ${sp.name} (Mythos ${mythosTotal}%)`, mythosTotal)}>Conjurar</Button>
                <IconButton size="sm" label={`Esquecer ${sp.name}`} onClick={() => removeSpell(sp.id)}><X /></IconButton>
              </div>
            </li>
          ))}
        </ul>
      )}

      {spellOpen === "grimoire" && (
        <Panel as="div" pad="tight" title="Grimório" actions={<Button size="sm" variant="ghost" onClick={() => setSpellOpen("closed")}>Fechar</Button>}>
          <div className="cs-scroll">
            {GRIMOIRE_CATALOG.map((entry) => {
              const already = spells.some((sp) => sp.name === entry.name);
              return (
                <div key={entry.name} className="cs-row" data-on={already || undefined}>
                  <div className="cs-row__body">
                    <div className="cs-row__title">{entry.name}</div>
                    <div className="cs-row__meta">PM <b>{entry.mpCost}</b> · SAN <b style={{ color: "var(--danger)" }}>−{entry.sanCost}</b> · {entry.castingTime}</div>
                    {entry.notes && <div className="cs-row__desc">{entry.notes}</div>}
                  </div>
                  <Button size="sm" variant={already ? "ghost" : "secondary"} disabled={already} icon={already ? <Check /> : <Plus />} onClick={() => learnFromGrimoire(entry)}>
                    {already ? "Já sabe" : "Aprender"}
                  </Button>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {spellOpen === "manual" && (
        <Panel as="div" pad="tight" title="Feitiço próprio">
          <div className="cs-formgrid">
            <Field label="Nome" htmlFor="sp-name" className="cs-wide">
              <Input id="sp-name" value={spellForm.name} onChange={(e) => setSpellForm((f) => ({ ...f, name: e.target.value }))} placeholder="Ex.: Chamar o que dorme" />
            </Field>
            <Field label="Custo em PM" htmlFor="sp-mp">
              <Input id="sp-mp" type="number" min={0} value={spellForm.mpCost} onChange={(e) => setSpellForm((f) => ({ ...f, mpCost: Math.max(0, Number(e.target.value)) }))} />
            </Field>
            <Field label="Perda de SAN" htmlFor="sp-san">
              <Input id="sp-san" value={spellForm.sanCost} onChange={(e) => setSpellForm((f) => ({ ...f, sanCost: e.target.value }))} placeholder="Ex.: 1d6" />
            </Field>
            <Field label="Tempo" htmlFor="sp-time">
              <Input id="sp-time" value={spellForm.castingTime} onChange={(e) => setSpellForm((f) => ({ ...f, castingTime: e.target.value }))} placeholder="Ex.: 1 rodada" />
            </Field>
            <Field label="Efeito e requisitos" htmlFor="sp-notes" className="cs-wide">
              <Textarea id="sp-notes" rows={2} value={spellForm.notes} onChange={(e) => setSpellForm((f) => ({ ...f, notes: e.target.value }))} placeholder="O que faz, o que exige…" />
            </Field>
          </div>
          <div className="k-row k-row--end" style={{ marginTop: "var(--sp-3)" }}>
            <Button variant="ghost" onClick={() => setSpellOpen("closed")}>Cancelar</Button>
            <Button variant="primary" onClick={addSpell} disabled={!spellForm.name.trim()}>Guardar feitiço</Button>
          </div>
        </Panel>
      )}

      {spellOpen === "closed" && (
        <div className="k-row">
          <Button size="sm" variant="secondary" icon={<BookOpen />} onClick={() => setSpellOpen("grimoire")}>Abrir o grimório</Button>
          <Button size="sm" variant="ghost" icon={<Plus />} onClick={() => setSpellOpen("manual")}>Feitiço próprio</Button>
        </div>
      )}
    </div>
  );

  const blocoMente = (
    <div className="k-stack">
      <div className="k-row k-row--between">
        <Badge tone={insanity.status === "normal" ? "good" : insanity.status === "temp_insane" ? "gold" : "bad"} icon={<Brain />}>{STATUS_LABEL[insanity.status]}</Badge>
        <span className="k-text">
          Perdido na sessão: <b className="k-num" style={{ color: insanity.sessionLoss >= sessionLimit ? "var(--danger)" : "var(--text)" }}>{insanity.sessionLoss}</b> / {sessionLimit}
          {insanity.sessionLoss >= sessionLimit && " (limite atingido)"}
        </span>
        <Button size="sm" variant="ghost" icon={<RotateCcw />} title="Zera a perda e volta ao estado lúcido" onClick={() => setInsanity({ sessionLoss: 0, status: "normal" })}>Nova sessão</Button>
      </div>

      <div className="k-field">
        <span className="k-field__label">Registrar perda de Sanidade</span>
        <div className="k-row">
          {[1, 2, 3, 5, 8].map((n) => <Button key={n} size="sm" onClick={() => sanLost(n)}>−{n} SAN</Button>)}
        </div>
      </div>

      <div className="k-field">
        <span className="k-field__label">Estado mental</span>
        <Segmented
          label="Estado mental"
          value={insanity.status}
          onChange={(v) => setInsanity({ status: v })}
          options={[{ id: "normal", label: "Lúcido" }, { id: "temp_insane", label: "Temporário" }, { id: "indef_insane", label: "Indefinido" }]}
        />
      </div>

      <TagBox kind="fobia" title="Fobias" items={insanity.phobias} suggestions={PHOBIAS_LIST} onAdd={(v) => addTag("phobias", v)} onRemove={(v) => removeTag("phobias", v)} />
      <TagBox kind="mania" title="Manias" items={insanity.manias} suggestions={MANIAS_LIST} onAdd={(v) => addTag("manias", v)} onRemove={(v) => removeTag("manias", v)} />

      <Field label="Diário de insanidade" htmlFor="ins-notes">
        <Textarea id="ins-notes" value={insanity.notes} onChange={(e) => setInsanity({ notes: e.target.value })} placeholder="Surtos, alucinações, traumas…" />
      </Field>
    </div>
  );

  const blocoEstados = (
    <div className="k-stack">
      <p className="k-small">Toque para aplicar ou tirar um estado.</p>
      <div className="k-row" style={{ "--k-gap": "6px" } as React.CSSProperties}>
        {CTHULHU_STATES.map((st) => (
          <Chip key={st.id} on={states.includes(st.id)} title={st.desc} onClick={() => toggleState(st.id)}>{st.name}</Chip>
        ))}
      </div>
      {states.map((id) => {
        const st = CTHULHU_STATE_BY_ID[id];
        if (!st) return null;
        return <p key={id} className="k-small"><b style={{ color: "var(--text)" }}>{st.name}:</b> {st.desc}</p>;
      })}
    </div>
  );

  const blocoDadosExtras = (
    <div className="k-field">
      <span className="k-field__label">Dados de bônus e penalidade</span>
      <Segmented
        label="Dados de bônus ou penalidade"
        value={String(diceMod)}
        onChange={(v) => setDiceMod(Number(v))}
        options={[
          { id: "-2", label: "−2" }, { id: "-1", label: "−1" }, { id: "0", label: "Normal" }, { id: "1", label: "+1" }, { id: "2", label: "+2" },
        ]}
      />
      <span className="k-field__hint">Cada nível soma um dado de dezenas: o bônus fica com a menor leitura, a penalidade com a maior. Vale para todos os testes até você zerar.</span>
    </div>
  );

  const painelDados = (
    <DicePanel
      theme={PLAY_THEME.cthulhu}
      features={{ qty: true }}
      defaultSides={100}
      onRoll={(r) => pushLog({ kind: "raw", label: r.label, total: r.total, expr: r.label, rolls: r.rolls })}
    />
  );

  const blocoPertences = editMode ? (
    <Textarea
      aria-label="Equipamento e posses"
      value={equipmentText}
      onChange={(e) => setEquipmentText(e.target.value)}
      rows={6}
      placeholder={"Lanterna elétrica\nKit de primeiros socorros\nCâmera fotográfica\n..."}
    />
  ) : equipmentText.trim() ? (
    <pre className="cf-pre" style={{ margin: 0, whiteSpace: "pre-wrap", font: "inherit", color: "var(--text-muted)", lineHeight: 1.7 }}>{equipmentText.trim()}</pre>
  ) : (
    <p className="k-text">Nada anotado. Use o modo Editar para listar pertences.</p>
  );

  const bgEntries = Object.entries(background).filter(([, v]) => v);
  const blocoPassado = editMode ? (
    <div className="cs-formgrid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
      {Object.keys(BG_LABELS).map((k) => (
        <Field key={k} label={BG_LABELS[k]} htmlFor={`bg-${k}`}>
          <Textarea id={`bg-${k}`} rows={3} value={editBg[k] ?? ""} onChange={(e) => setEditBg((prev) => ({ ...prev, [k]: e.target.value }))} />
        </Field>
      ))}
    </div>
  ) : bgEntries.length > 0 ? (
    <div className="cs-formgrid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
      {bgEntries.map(([k, v]) => (
        <div key={k}>
          <span className="k-field__label">{BG_LABELS[k] ?? k}</span>
          <p className="k-text" style={{ marginTop: 4, whiteSpace: "pre-wrap" }}>{v}</p>
        </div>
      ))}
    </div>
  ) : (
    <p className="k-text">Passado em branco. Preencha no modo Editar.</p>
  );

  const blocoDerivados = (
    <div className="cs-stats">
      <Stat label="Dano extra" value={calcDamageBonus(attrsFull)} />
      <Stat label="Corpo" value={calcCorpo(attrsFull)} />
      <Stat label="Movimento" value={mov} />
      <Stat label="PM máximo" value={pmMax} />
      <Stat label="PV máximo" value={pvMax} />
      <Stat label="SAN máxima" value={sanMax} />
    </div>
  );

  const alertas = (
    <>
      {pvCurrent === 0 && (
        <Note tone="bad">
          <b>Inconsciente.</b> Primeiros Socorros estabilizam; sem socorro, o Guardião pede um teste de CON a cada rodada.
        </Note>
      )}
      {insanity.status !== "normal" && (
        <Note tone="bad">
          <b>{STATUS_LABEL[insanity.status]}.</b> Enquanto durar, o Guardião conduz as reações do investigador. Fobias e manias estão na aba Mente.
        </Note>
      )}
    </>
  );

  const vitais = (
    <div className="cs-vitals k-stagger">
      <VitalCard
        index={0} label="Pontos de Vida" tone="auto" cur={pvCurrent} max={pvMax} temp={pvTemp}
        note={pvCurrent === 0 ? "Inconsciente" : undefined}
        onDelta={(d) => changeVital(d, pvCurrent, setPvCurrent, "pvCurrent", pvTemp, setPvTemp, "pvTemp", pvMax)}
        onTemp={(d) => changeTemp(d, pvTemp, setPvTemp, "pvTemp")}
      />
      <VitalCard
        index={1} label="Sanidade" tone="auto" cur={sanCurrent} max={sanMax} temp={sanTemp}
        onDelta={(d) => { if (d < 0) sanLost(-d); changeVital(d, sanCurrent, setSanCurrent, "sanCurrent", sanTemp, setSanTemp, "sanTemp", sanMax); }}
        onTemp={(d) => changeTemp(d, sanTemp, setSanTemp, "sanTemp")}
        onRoll={() => rollCheck(`Teste de Sanidade (${sanCurrent}%)`, sanCurrent)}
      />
      <VitalCard
        index={2} label="Pontos de Magia" tone="mana" cur={pmCurrent} max={pmMax} temp={pmTemp}
        onDelta={(d) => changeVital(d, pmCurrent, setPmCurrent, "pmCurrent", pmTemp, setPmTemp, "pmTemp", pmMax)}
        onTemp={(d) => changeTemp(d, pmTemp, setPmTemp, "pmTemp")}
      />
      <VitalCard
        index={3} label="Sorte" tone="accent" cur={luck} max={99} steps={[1, 5]}
        onDelta={adjustLuck}
        onRoll={() => rollCheck(`Sorte (${luck}%)`, luck)}
      />
    </div>
  );

  const cabecalho = (
    <Panel as="article" tone="ring">
      <div className="cs-head">
        <Monogram name={name} src={portrait} size={76} />
        <div className="cs-head__id">
          <span className="k-eyebrow">Investigador · Call of Cthulhu</span>
          <h1 className="k-h1">{name}</h1>
          <div className="k-row">
            <Badge tone="accent">{occ?.name ?? (occupation || "Sem ocupação")}</Badge>
            <Badge>{age ? `${age} anos` : "Idade desconhecida"}</Badge>
            <Badge>{eraLabel}</Badge>
            {states.map((id) => CTHULHU_STATE_BY_ID[id] && <Badge key={id} tone="bad">{CTHULHU_STATE_BY_ID[id].name}</Badge>)}
          </div>
        </div>
        <div className="cs-head__tools">
          {saving && <span className="cs-saving" role="status">Gravando…</span>}
          <Button variant="secondary" icon={<TrendingUp />} onClick={() => { setDevOpen(true); setDevResults(null); }}>Melhoria de perícias</Button>
          {!access?.editor && <ShareSheetButton characterId={character.id} />}
          <ExportButton characterId={character.id} characterName={character.name} />
        </div>
      </div>
      <div className="cs-head__bar">
        <Tabs
          label="Modo da ficha"
          value={mode}
          onChange={setMode}
          items={[{ id: "ficha", label: "Ficha" }, { id: "jogar", label: "Jogar" }, { id: "editar", label: "Editar" }]}
        />
      </div>
    </Panel>
  );

  // ── Corpo por modo ──
  let corpo: React.ReactNode;

  if (mode === "jogar") {
    const aba: Record<PlayTab, React.ReactNode> = {
      testes: (
        <div className="cs-col">
          <Panel title="Características">{blocoCaracteristicas}</Panel>
          <Panel title="Perícias">{blocoPericias}</Panel>
        </div>
      ),
      combate: (
        <div className="cs-col">
          <Panel title="Armas" eyebrow="Atacar e causar dano">{blocoArmas}</Panel>
          <Panel title="Estados">{blocoEstados}</Panel>
          <Panel title="Valores derivados">{blocoDerivados}</Panel>
        </div>
      ),
      mente: <Panel title="Mente e Sanidade">{blocoMente}</Panel>,
      magia: <Panel title="Feitiços conhecidos">{blocoFeiticos}</Panel>,
      bolsa: (
        <div className="cs-col">
          <Panel title="Equipamento e posses">{blocoPertences}</Panel>
          <CustomItemsPanel
            characterId={character.id} initial={character.customItems}
            onRoll={(o, label) => pushLog({ kind: "raw", label, total: o.total, expr: o.formula, rolls: summarizeOutcome(o).dice })}
          />
        </div>
      ),
    };
    corpo = (
      <>
        {alertas}
        <div className="k-split" style={{ "--k-aside": "360px" } as React.CSSProperties}>
          <div className="cs-col">
            <Tabs
              label="Seções da mesa"
              value={playTab}
              onChange={setPlayTab}
              items={[
                { id: "testes", label: "Testes", icon: <Dices /> },
                { id: "combate", label: "Combate", icon: <Crosshair /> },
                { id: "mente", label: "Mente", icon: <Brain /> },
                { id: "magia", label: "Magia", icon: <BookOpen /> },
                { id: "bolsa", label: "Bolsa" },
              ]}
            />
            {aba[playTab]}
          </div>
          <div className="cs-sticky">
            <Panel tone="glow" title="Dados">
              <div className="k-stack">
                {blocoDadosExtras}
                {painelDados}
              </div>
            </Panel>
            <Panel title="Últimos testes" actions={log.length > 0 && <Button size="sm" variant="ghost" onClick={() => setLog([])}>Limpar</Button>}>
              {log.length === 0 ? <p className="k-text">Nada rolado ainda. Toque numa característica ou perícia.</p> : <RollLog log={log} max={6} />}
            </Panel>
          </div>
        </div>
      </>
    );
  } else if (mode === "editar") {
    corpo = (
      <>
        <Panel title="Identidade" eyebrow="Quem é o investigador">
          <div className="cs-ident">
            <div className="cs-ident__photo">
              <Monogram name={name} src={portrait} size={96} />
              <input ref={fileRef} type="file" accept="image/*" onChange={onPickPhoto} hidden aria-label="Escolher retrato" />
              <Button size="sm" icon={<Camera />} onClick={() => fileRef.current?.click()}>Trocar retrato</Button>
              {portrait && <Button size="sm" variant="ghost" onClick={() => setPortrait(null)}>Tirar retrato</Button>}
            </div>
            <div className="cs-ident__fields">
              <Field label="Nome" htmlFor="ed-name"><Input id="ed-name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <div className="cs-formgrid">
                <Field label="Ocupação" htmlFor="ed-occ" className="cs-wide">
                  <Select id="ed-occ" value={occupation} onChange={(e) => setOccupation(e.target.value)}>
                    <option value="">Sem ocupação</option>
                    {OCCUPATIONS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </Select>
                </Field>
                <Field label="Era" htmlFor="ed-era">
                  <Select id="ed-era" value={era} onChange={(e) => setEra(e.target.value as "1920s" | "modern")}>
                    <option value="1920s">Anos 1920</option>
                    <option value="modern">Moderno</option>
                  </Select>
                </Field>
                <Field label="Idade" htmlFor="ed-age">
                  <Input id="ed-age" type="number" min={15} max={90} numeric value={age} onChange={(e) => setAge(Math.max(0, parseInt(e.target.value) || 0))} />
                </Field>
              </div>
            </div>
          </div>
        </Panel>

        <div className="k-split" style={{ "--k-aside": "380px" } as React.CSSProperties}>
          <div className="cs-col">
            <Panel title="Características" eyebrow="Valores em %">
              <div className="cs-formgrid">
                {ATTR_KEYS.map((k) => (
                  <Field key={k} label={`${ATTR_ABBR[k]} · ${ATTR_LABELS[k]}`} htmlFor={`at-${k}`}>
                    <Input id={`at-${k}`} numeric type="number" min={0} max={99} value={attrs[k]} onChange={(e) => setAttr(k, parseInt(e.target.value))} />
                  </Field>
                ))}
              </div>
            </Panel>
            <Panel title="Perícias">{blocoPericias}</Panel>
            <Panel title="Armas">{blocoArmas}</Panel>
            <Panel title="Feitiços conhecidos">{blocoFeiticos}</Panel>
          </div>
          <div className="cs-col">
            <Panel title="Máximos e movimento">
              <div className="cs-formgrid">
                <Field label="Movimento" htmlFor="ed-mov"><Input id="ed-mov" numeric type="number" value={mov} onChange={(e) => setMov(Math.max(0, parseInt(e.target.value) || 0))} /></Field>
                <Field label="PV máximo" htmlFor="ed-pv"><Input id="ed-pv" numeric type="number" value={pvMax} onChange={(e) => setPvMax(Math.max(1, parseInt(e.target.value) || 0))} /></Field>
                <Field label="SAN máxima" htmlFor="ed-san"><Input id="ed-san" numeric type="number" value={sanMax} onChange={(e) => setSanMax(Math.max(0, Math.min(99, parseInt(e.target.value) || 0)))} /></Field>
                <Stat label="PM máximo" value={pmMax} sub="POD ÷ 5" />
              </div>
            </Panel>
            <Panel title="Mente e Sanidade">{blocoMente}</Panel>
            <Panel title="Equipamento e posses">{blocoPertences}</Panel>
          </div>
        </div>

        <Panel title="Passado">{blocoPassado}</Panel>

        <div className="k-dock">
          <span className="k-small">Os valores atuais são recortados ao novo máximo.</span>
          <Button variant="primary" icon={saved ? <Check /> : <Save />} onClick={saveEdits} disabled={saving}>
            {saving ? "Gravando…" : saved ? "Gravado" : "Gravar alterações"}
          </Button>
        </div>
      </>
    );
  } else {
    corpo = (
      <>
        {alertas}
        <div className="k-split" style={{ "--k-aside": "380px" } as React.CSSProperties}>
          <div className="cs-col">
            <Panel title="Características" eyebrow="Toque para testar">{blocoCaracteristicas}</Panel>
            <Panel title="Perícias">{blocoPericias}</Panel>
            {equipped.length > 0 && <Panel title="Armas">{blocoArmas}</Panel>}
            <Panel title="Feitiços conhecidos">{blocoFeiticos}</Panel>
            {bgEntries.length > 0 && <Panel title="Passado">{blocoPassado}</Panel>}
          </div>
          <div className="cs-col">
            <Panel title="Valores derivados">{blocoDerivados}</Panel>
            <Panel title="Dados" tone="glow">
              <div className="k-stack">{blocoDadosExtras}{painelDados}</div>
            </Panel>
            <Panel title="Estados">{blocoEstados}</Panel>
            <Panel title="Mente e Sanidade">{blocoMente}</Panel>
            {equipmentText.trim() && <Panel title="Equipamento e posses">{blocoPertences}</Panel>}
          </div>
        </div>
      </>
    );
  }

  return (
    <Page width="wide">
      {cabecalho}
      {vitais}
      {corpo}

      <Dialog
        open={devOpen}
        onClose={closeDev}
        title="Melhoria de perícias"
        footer={
          devResults === null ? (
            <>
              <Button variant="ghost" onClick={closeDev}>Agora não</Button>
              <Button variant="primary" icon={<Dices />} disabled={marked.length === 0} onClick={runDevelopment}>Rolar a melhoria</Button>
            </>
          ) : (
            <Button variant="primary" onClick={closeDev}>Fechar</Button>
          )
        }
      >
        {devResults === null ? (
          <div className="k-stack">
            <p className="k-text">Entre uma sessão e outra, cada perícia marcada rola 1d100. Se o resultado passar do valor atual, a perícia sobe 1d10 pontos.</p>
            {marked.length === 0 ? (
              <Empty icon={<TrendingUp />} title="Nenhuma perícia marcada">Volte à ficha e marque, com o quadrinho à esquerda, as perícias que deram certo na sessão.</Empty>
            ) : (
              <ul className="cs-dev-res">
                {marked.map((id) => {
                  const sk = SKILLS.find((x) => x.id === id);
                  if (!sk) return null;
                  const value = getSkillBase(sk, attrs.edu, attrs.des) + (skillPoints[id] ?? 0);
                  return <li key={id}><b>{sk.name}</b><span>hoje {value}%</span></li>;
                })}
              </ul>
            )}
          </div>
        ) : (
          <div className="k-stack">
            <p className="k-h3">
              {devResults.some((r) => r.improved)
                ? `${devResults.filter((r) => r.improved).length} de ${devResults.length} ${devResults.length === 1 ? "perícia subiu" : "perícias subiram"}`
                : "Nada subiu desta vez"}
            </p>
            <ul className="cs-dev-res">
              {devResults.map((r) => (
                <li key={r.id} data-up={r.improved || undefined}>
                  <b>{r.name}</b>
                  <span>{r.improved ? `${r.from}% → ${r.to}% (+${r.gain})` : `segue em ${r.from}%`} · saiu {r.roll}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Dialog>

      {mode !== "jogar" && mode !== "editar" && log.length > 0 && (
        <div className="cs-float" role="log" aria-label="Testes recentes">
          <div className="cs-float__head">
            <span className="k-eyebrow">Testes</span>
            <Button size="sm" variant="ghost" onClick={() => setLog([])}>Limpar</Button>
          </div>
          <RollLog log={log} max={4} />
        </div>
      )}
      {mode === "jogar" && (
        <RollToast roll={fxRoll} color={PLAY_THEME.cthulhu.accent} edgeColor={PLAY_THEME.cthulhu.accentLight} emissive={PLAY_THEME.cthulhu.dieEmissive} />
      )}
    </Page>
  );
}

// ─── Peças de módulo (nunca dentro do componente: remontariam a cada render) ──

function VitalCard({
  label, cur, max, temp = 0, tone, steps = [1], note, index, onDelta, onTemp, onRoll,
}: {
  label: string; cur: number; max: number; temp?: number;
  tone: "auto" | "mana" | "accent"; steps?: number[]; note?: string; index: number;
  /** Recebe a variação (com sinal), não o valor final. */
  onDelta: (delta: number) => void;
  /** Também recebe a variação dos pontos temporários. */
  onTemp?: (delta: number) => void;
  onRoll?: () => void;
}) {
  const down = [...steps].sort((a, b) => b - a);
  const up = [...steps].sort((a, b) => a - b);
  return (
    <Panel as="div" pad="tight" className="cs-vital" style={{ "--i": index } as React.CSSProperties}>
      <div data-zero={cur === 0 || undefined} className="cs-vital" style={{ gap: "var(--sp-3)" }}>
        <div className="cs-vital__top">
          <span className="cs-vital__label">{label}</span>
          <span className="k-row" style={{ gap: 4 }}>
            {note && <span className="cs-vital__note">{note}</span>}
            {onRoll && <IconButton size="sm" label={`Rolar teste de ${label}`} onClick={onRoll}><Dices /></IconButton>}
          </span>
        </div>
        <div className="cs-vital__main">
          <span className="cs-vital__steps">
            {down.map((n) => <IconButton key={n} size="sm" label={`${label} menos ${n}`} onClick={() => onDelta(-n)} disabled={cur <= 0 && temp <= 0}>{n === 1 ? <Minus /> : <span className="k-num" style={{ fontSize: 12 }}>−{n}</span>}</IconButton>)}
          </span>
          <span className="cs-vital__num">
            <span className="cs-vital__cur">{cur}</span>
            {temp > 0 && <span className="cs-vital__temp"> +{temp}</span>}
            <span className="cs-vital__max"> / {max}</span>
          </span>
          <span className="cs-vital__steps">
            {up.map((n) => <IconButton key={n} size="sm" label={`${label} mais ${n}`} onClick={() => onDelta(n)}>{n === 1 ? <Plus /> : <span className="k-num" style={{ fontSize: 12 }}>+{n}</span>}</IconButton>)}
          </span>
        </div>
        <Meter value={cur} max={max} tone={tone} />
        {onTemp && (
          <div className="cs-vital__tmp">
            Temporários
            <IconButton size="sm" label={`${label} temporário menos 1`} onClick={() => onTemp(-1)}><Minus /></IconButton>
            <b>{temp}</b>
            <IconButton size="sm" label={`${label} temporário mais 1`} onClick={() => onTemp(1)}><Plus /></IconButton>
          </div>
        )}
      </div>
    </Panel>
  );
}

function TagBox({ kind, title, items, suggestions, onAdd, onRemove }: {
  kind: "fobia" | "mania"; title: string; items: string[]; suggestions: string[];
  onAdd: (v: string) => void; onRemove: (v: string) => void;
}) {
  const [text, setText] = useState("");
  const add = () => { onAdd(text); setText(""); };
  return (
    <div className="k-field">
      <span className="k-field__label">{title}</span>
      {items.length > 0 && (
        <div className="cs-tags">
          {items.map((t) => (
            <span key={t} className="cs-tag" data-kind={kind}>
              {t}
              <button type="button" aria-label={`Remover ${t}`} onClick={() => onRemove(t)}><X aria-hidden /></button>
            </span>
          ))}
        </div>
      )}
      <div className="cs-add">
        <Select value="" aria-label={`Escolher ${kind} da lista`} onChange={(e) => onAdd(e.target.value)}>
          <option value="">Escolher da lista…</option>
          {suggestions.filter((p) => !items.includes(p)).map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>
        <Input
          value={text} aria-label={`${title}: texto livre`} placeholder={kind === "fobia" ? "Outra fobia…" : "Outra mania…"}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") add(); }}
        />
        <IconButton label={`Adicionar ${kind}`} onClick={add}><Plus /></IconButton>
      </div>
    </div>
  );
}

function RollLog({ log, max }: { log: (RollEntry & { id: number })[]; max: number }) {
  return (
    <ol className="cs-log">
      {log.slice(0, max).map((e) => {
        if (e.kind === "check") {
          const c = e.check;
          return (
            <li key={e.id}>
              <div className="cs-log__top">
                <span className="cs-log__label">{e.label}</span>
                <span className="cs-log__n" data-lv={c.level}>{c.roll}</span>
              </div>
              <div className="cs-log__lv" data-lv={c.level}>{CHECK_LABELS[c.level]} {c.success ? "· sucesso" : "· falha"}</div>
              {/* Com dados extras, mostra as leituras possíveis e qual valeu:
                  sem isso o jogador não vê o bônus agindo. */}
              {e.dice && e.dice.readings.length > 1 && (
                <div className="cs-log__reads">
                  {e.dice.readings.map((r, i) => <span key={i} data-used={r === c.roll || undefined}>{r}</span>)}
                </div>
              )}
            </li>
          );
        }
        if (e.kind === "damage") {
          return (
            <li key={e.id}>
              <div className="cs-log__top">
                <span className="cs-log__label">{e.label}</span>
                <span className="cs-log__n" style={{ color: "var(--gold)" }}>{e.segments.reduce((a, sg) => a + sg.total, 0)}</span>
              </div>
              <div className="cs-log__sub">{e.segments.map((sg) => `${sg.label ? sg.label + " " : ""}${sg.total} (${sg.expr})`).join(" · ")}</div>
            </li>
          );
        }
        return (
          <li key={e.id}>
            <div className="cs-log__top">
              <span className="cs-log__label">{e.label}</span>
              <span className="cs-log__n" style={{ color: "var(--gold)" }}>{e.total}</span>
            </div>
            <div className="cs-log__sub">{e.expr} → [{e.rolls.join(", ")}]</div>
          </li>
        );
      })}
    </ol>
  );
}

function ExportButton({ characterId, characterName }: { characterId: string; characterName: string }) {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const editor = useSheetAccess()?.editor;

  async function handleClick() {
    setState("loading");
    try {
      const res = await fetch(`/api/cthulhu/characters/${characterId}/export`);
      if (!res.ok) throw new Error("Erro ao exportar");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeFileName(characterName)}.cthulhu.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setState("idle");
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 2000);
    }
  }

  if (editor) return null; // só o dono exporta
  return (
    <Button variant={state === "error" ? "danger" : "ghost"} icon={<Download />} onClick={handleClick} disabled={state === "loading"}>
      {state === "loading" ? "Gerando…" : state === "error" ? "Não deu certo, tente de novo" : "Baixar JSON"}
    </Button>
  );
}
