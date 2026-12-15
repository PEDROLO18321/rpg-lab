"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Camera, Save, TrendingUp, Trash2 } from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { DeleteCharacterButton } from "@/components/dashboard/DeleteCharacterButton";
import { ExportJsonButton } from "@/components/dashboard/ExportJsonButton";
import { Badge, Button, Empty, Field, Input, Meter, Monogram, Note, Orb, Page, Panel, Segmented, Stat, Tabs } from "@/components/kit";
import { WEAPON_BY_ID } from "@/lib/tormenta/items";
import { ATTR_KEYS, ATTR_LABEL, SKILLS, skillBonus } from "@/lib/tormenta/data";
import { XP_THRESHOLDS, MAX_LEVEL, type ChosenPower } from "@/lib/tormenta/leveling";
import { deathThreshold } from "@/lib/tormenta/play";
import { parseJsonField } from "@/lib/characterTransfer";
import "./ficha.css";

// Dinâmico: só abre por clique, e arrasta o catálogo de magias junto.
const LevelUpModal = dynamic(() => import("./LevelUpModal").then((m) => m.LevelUpModal), { ssr: false, loading: () => null });
// Dinâmico: o modo Jogar só existe depois da troca de modo e leva o catálogo de
// magias, itens e condições; estático, esse peso entrava no bundle de quem só
// queria olhar a ficha.
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => null });

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyChar = any;

function parse<T>(raw: unknown, fallback: T): T {
  return parseJsonField<T>(raw, fallback);
}

interface Background { appearance?: string; personality?: string; history?: string; objective?: string }

/** Nomes já resolvidos no servidor — ver page.tsx. */
export interface SheetLabels {
  race: string | null;
  className: string | null;
  origin: string | null;
  god: string | null;
  initials: string;
  spells: { id: string; name: string; school: string; circle: number; description: string }[];
}

type Modo = "ficha" | "jogar" | "editar";
type Aba = "pericias" | "poderes" | "magias" | "mochila" | "diario";

const BG_LABEL = { appearance: "Aparência", personality: "Personalidade", history: "História", objective: "Objetivo" } as const;

export function SheetClient({ character, labels }: { character: AnyChar; labels: SheetLabels }) {
  const sheet = character.tormentaSheet;

  const [mode, setMode] = useState<Modo>("ficha");
  const [aba, setAba] = useState<Aba>("pericias");
  const [portraitUrl, setPortraitUrl] = useState<string | null>(character.portraitUrl ?? null);
  const [pv, setPv] = useState({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp });
  const [pm, setPm] = useState({ cur: sheet.pmCurrent, max: sheet.pmMax, temp: sheet.pmTemp });
  const [notes, setNotes] = useState<string>(sheet.notes ?? "");
  const [background, setBackground] = useState<Background>(parse(sheet.background, {}));
  const [saving, setSaving] = useState(false);
  const [levelingUp, setLevelingUp] = useState(false);
  const closeLevelUp = useCallback(() => setLevelingUp(false), []);

  // Subir de nível traz um `sheet` novo do servidor: PV e PM acompanham sem F5.
  const [syncedSheet, setSyncedSheet] = useState(sheet);
  if (syncedSheet !== sheet) {
    setSyncedSheet(sheet);
    setPv({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp });
    setPm({ cur: sheet.pmCurrent, max: sheet.pmMax, temp: sheet.pmTemp });
  }

  // Estado alterável em mesa (modo Jogar) — a ficha lê os mesmos valores.
  const [conditions, setConditions] = useState<string[]>(() => parse<string[]>(sheet.conditions, []));
  const [money, setMoney] = useState<number>(sheet.money);
  const [equipment, setEquipment] = useState<string[]>(() => parse<string[]>(sheet.equipment, []));
  const [weaponIds, setWeaponIds] = useState<string[]>(() => parse<string[]>(sheet.weapons, []));

  const attrs = { for: sheet.forca, des: sheet.des, con: sheet.con, int: sheet.int, sab: sheet.sab, car: sheet.car };
  const skillsData = parse<Record<string, boolean>>(sheet.skills, {});
  const powers = parse<ChosenPower[]>(sheet.powers, []);
  const xpForNext = sheet.level < MAX_LEVEL ? XP_THRESHOLDS[sheet.level + 1] : null;

  async function save(patch: Record<string, unknown>) {
    setSaving(true);
    try {
      await saveSheet(`/api/tormenta/characters/${character.id}`, patch);
    } finally { setSaving(false); }
  }

  // PV negativo é regra do T20: só a morte encerra a ficha, em -10 ou metade dos
  // PV totais (pág. 217). Mesmo piso do modo Jogar — a ficha não pode contar
  // uma história diferente da mesa.
  function adjustPv(delta: number) {
    const next = { ...pv, cur: Math.max(deathThreshold(pv.max), Math.min(pv.max, pv.cur + delta)) };
    setPv(next);
    save({ pvCurrent: next.cur });
  }
  function adjustPm(delta: number) {
    const next = { ...pm, cur: Math.max(0, Math.min(pm.max, pm.cur + delta)) };
    setPm(next);
    save({ pmCurrent: next.cur });
  }

  const subtitle = `${[labels.race, labels.className, labels.origin].filter(Boolean).join(" · ")}${labels.god ? ` · Devoto de ${labels.god}` : ""}`;

  return (
    <Page width="wide">
      <header className="tfi-head">
        <Monogram name={character.name} src={portraitUrl} size={76} />
        <div className="tfi-head__id">
          <span className="k-eyebrow">Nível {sheet.level}</span>
          <h1 className="k-h1">{character.name}</h1>
          <p className="tfi-head__sub">{subtitle}</p>
        </div>
        <div className="tfi-head__acts">
          {saving && <span className="tfi-saving" role="status">Salvando…</span>}
          <Segmented<Modo>
            label="Modo da ficha"
            value={mode}
            onChange={setMode}
            options={[{ id: "ficha", label: "Ficha" }, { id: "jogar", label: "Jogar" }, { id: "editar", label: "Editar" }]}
          />
          {sheet.level < MAX_LEVEL && mode === "ficha" && (
            <Button variant="brand" icon={<TrendingUp />} onClick={() => setLevelingUp(true)}>Evoluir para o nível {sheet.level + 1}</Button>
          )}
          <ExportJsonButton exportUrl={`/api/tormenta/characters/${character.id}/export`} characterName={character.name} systemSlug="tormenta" />
        </div>
      </header>

      {mode === "editar" ? (
        <EditMode
          characterId={character.id}
          characterName={character.name}
          sheet={sheet}
          portraitUrl={portraitUrl}
          setPortraitUrl={setPortraitUrl}
        />
      ) : mode === "jogar" ? (
        <PlayMode
          characterId={character.id}
          customItems={character.customItems}
          level={sheet.level}
          attrs={attrs}
          skillsData={skillsData}
          defense={sheet.defense}
          movement={sheet.movement}
          pv={pv} setPv={setPv}
          pm={pm} setPm={setPm}
          conditions={conditions} setConditions={setConditions}
          money={money} setMoney={setMoney}
          weaponIds={weaponIds} setWeaponIds={setWeaponIds}
          equipment={equipment} setEquipment={setEquipment}
          spells={labels.spells}
          powers={powers}
          save={save}
        />
      ) : (
        <>
          {levelingUp && <LevelUpModal character={character} onClose={closeLevelUp} />}

          <Panel tone="glow">
            <div className="k-stack">
              <div className="tfi-vitals">
                <VitalBlock label="Pontos de Vida" tone="auto" data={pv} onDelta={adjustPv} />
                <VitalBlock label="Pontos de Mana" tone="mana" data={pm} onDelta={adjustPm} />
              </div>
              <div className="tfi-stats">
                <Stat label="Nível" value={sheet.level} accent />
                <Stat label="XP" value={xpForNext !== null ? `${sheet.xp}/${xpForNext}` : sheet.xp} sub={xpForNext === null ? "máximo" : undefined} />
                <Stat label="Defesa" value={sheet.defense} />
                <Stat label="Desloc." value={`${sheet.movement}m`} />
                <Stat label="Tibares" value={`T$ ${money}`} />
              </div>
            </div>
          </Panel>

          <Panel title="Atributos" eyebrow="O valor soma direto nos testes" pad="tight">
            <div className="tfi-orbs">
              {ATTR_KEYS.map((k) => <Orb key={k} label={ATTR_LABEL[k]} value={attrs[k] > 0 ? `+${attrs[k]}` : attrs[k]} />)}
            </div>
          </Panel>

          <Tabs<Aba>
            label="Seções da ficha"
            value={aba}
            onChange={setAba}
            items={[
              { id: "pericias", label: "Perícias" },
              { id: "poderes", label: "Poderes", count: powers.length },
              { id: "magias", label: "Magias", count: labels.spells.length },
              { id: "mochila", label: "Mochila", count: weaponIds.length + equipment.length },
              { id: "diario", label: "Diário" },
            ]}
          />

          {aba === "pericias" && (
            <Panel title="Perícias" eyebrow="metade do nível + atributo + treino">
              <div className="tfi-skills">
                {SKILLS.map((s) => {
                  const trained = !!skillsData[s.id];
                  const mod = skillBonus(sheet.level, attrs[s.attr], trained);
                  return (
                    <div key={s.id} className="tfi-skill" data-on={trained || undefined}>
                      <span>{s.name}</span>
                      <b>{mod >= 0 ? "+" : ""}{mod}</b>
                    </div>
                  );
                })}
              </div>
            </Panel>
          )}

          {aba === "poderes" && (
            powers.length === 0 ? (
              <Empty icon={<TrendingUp />} title="Nenhum poder ainda">Ao evoluir, cada nível traz um poder novo e ele aparece aqui.</Empty>
            ) : (
              <div className="tfi-cards">
                {powers.slice().sort((a, b) => a.level - b.level).map((p, i) => (
                  <div key={`${p.id}-${i}`} className="tfi-card">
                    <span className="tfi-card__name">{p.name}{p.attrKey ? ` (${ATTR_LABEL[p.attrKey]} +${p.attrAmount})` : ""}</span>
                    <span className="tfi-card__meta">Nível {p.level}{p.fixed ? " · automático" : ""}</span>
                    <span className="tfi-card__text">{p.description}</span>
                  </div>
                ))}
              </div>
            )
          )}

          {aba === "magias" && (
            labels.spells.length === 0 ? (
              <Empty icon={<TrendingUp />} title="Sem magias">Esta ficha ainda não conhece nenhuma magia.</Empty>
            ) : (
              <div className="tfi-cards">
                {labels.spells.map((sp) => (
                  <div key={sp.id} className="tfi-card">
                    <span className="tfi-card__name">{sp.name}</span>
                    {sp.circle > 0 && <span className="tfi-card__meta">{sp.school} · {sp.circle}º círculo</span>}
                    <span className="tfi-card__text">{sp.description}</span>
                  </div>
                ))}
              </div>
            )
          )}

          {aba === "mochila" && (
            <Panel title="Mochila">
              {weaponIds.length + equipment.length === 0 ? (
                <Empty icon={<TrendingUp />} title="Mochila vazia">Armas e itens guardados no modo Jogar aparecem aqui.</Empty>
              ) : (
                <div className="tfi-chips">
                  {weaponIds.map((id, i) => <Badge key={`${id}-${i}`} tone="accent">{WEAPON_BY_ID[id]?.name ?? id}</Badge>)}
                  {equipment.map((e, i) => <Badge key={`${e}-${i}`}>{e}</Badge>)}
                </div>
              )}
            </Panel>
          )}

          {aba === "diario" && (
            <div className="tfi-cards">
              {(Object.keys(BG_LABEL) as (keyof typeof BG_LABEL)[]).map((f) => (
                <Field key={f} label={BG_LABEL[f]} htmlFor={`tfi-bg-${f}`}>
                  <textarea
                    id={`tfi-bg-${f}`}
                    className="k-input"
                    rows={4}
                    value={background[f] ?? ""}
                    onChange={(e) => setBackground((b) => ({ ...b, [f]: e.target.value }))}
                    onBlur={() => save({ background })}
                  />
                </Field>
              ))}
              <Field label="Notas de sessão" htmlFor="tfi-notes">
                <textarea
                  id="tfi-notes"
                  className="k-input"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={() => save({ notes })}
                  placeholder="Pistas, nomes de NPCs, dívidas com o taverneiro…"
                />
              </Field>
            </div>
          )}
        </>
      )}

      <div className="tfi-danger">
        <DeleteCharacterButton
          characterId={character.id}
          characterName={character.name}
          apiPath={`/api/tormenta/characters/${character.id}`}
          redirectTo="/dashboard/tormenta/jogador"
        />
      </div>
    </Page>
  );
}

function VitalBlock({ label, tone, data, onDelta }: { label: string; tone: "auto" | "mana"; data: { cur: number; max: number; temp: number }; onDelta: (d: number) => void }) {
  return (
    <div className="tfi-vital">
      <Meter label={label} value={data.cur} max={data.max} tone={tone} size="lg" display={`${data.cur}${data.temp > 0 ? ` +${data.temp}` : ""} / ${data.max}`} />
      <div className="tfi-vital__btns">
        {[-5, -1, 1, 5].map((d) => (
          <Button key={d} size="sm" aria-label={`${d < 0 ? "Tirar" : "Somar"} ${Math.abs(d)} em ${label}`} onClick={() => onDelta(d)}>
            {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
          </Button>
        ))}
      </div>
    </div>
  );
}

// ── Modo Editar ──────────────────────────────────────────────────────────────

interface EditProps {
  characterId: string;
  characterName: string;
  sheet: AnyChar;
  portraitUrl: string | null;
  setPortraitUrl: (v: string | null) => void;
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={label}>
      <Input numeric type="number" aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </Field>
  );
}

function EditMode({ characterId, characterName, sheet, portraitUrl, setPortraitUrl }: EditProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(characterName);
  const [portrait, setPortrait] = useState<string | null>(portraitUrl);
  const [attrs, setAttrs] = useState<Record<(typeof ATTR_KEYS)[number], number>>({
    for: sheet.forca, des: sheet.des, con: sheet.con, int: sheet.int, sab: sheet.sab, car: sheet.car,
  });
  const [vitals, setVitals] = useState({
    level: sheet.level, xp: sheet.xp,
    pvMax: sheet.pvMax, pvCurrent: sheet.pvCurrent,
    pmMax: sheet.pmMax, pmCurrent: sheet.pmCurrent,
    defense: sheet.defense, movement: sheet.movement, money: sheet.money,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setAttr(k: keyof typeof attrs, v: number) {
    setAttrs((a) => ({ ...a, [k]: v }));
    setSaved(false);
  }
  function setVital(k: keyof typeof vitals, v: number) {
    setVitals((s) => ({ ...s, [k]: v }));
    setSaved(false);
  }

  // Redimensiona a imagem escolhida (máx. 400px) e guarda como data URL — sem
  // depender de storage externo; cabe na coluna portraitUrl.
  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setPortrait(canvas.toDataURL("image/jpeg", 0.85));
        setSaved(false);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async function saveAll() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/tormenta/characters/${characterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, portraitUrl: portrait, ...attrs, ...vitals }),
      });
      if (!res.ok) throw new Error("O servidor recusou as alterações.");
      setPortraitUrl(portrait);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Note tone="info">Edição direta: o que estiver nesta tela substitui os valores salvos. Os números não passam pelas regras de nível, então confira antes de salvar.</Note>

      <Panel title="Identidade">
        <div className="tfi-edit-id">
          <div className="k-stack" style={{ alignItems: "center" }}>
            <div className="tfi-portrait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {portrait ? <img src={portrait} alt="Retrato do herói" /> : <span>Sem retrato</span>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={onPickPhoto} className="tfi-hidden" aria-label="Escolher retrato" />
            <div className="k-row">
              <Button size="sm" icon={<Camera />} onClick={() => fileRef.current?.click()}>Trocar</Button>
              {portrait && <Button size="sm" variant="ghost" icon={<Trash2 />} onClick={() => { setPortrait(null); setSaved(false); }}>Remover</Button>}
            </div>
            <p className="k-small">Quadrada rende melhor; é reduzida para 400px.</p>
          </div>
          <div style={{ flex: "1 1 240px", minWidth: 0 }}>
            <Field label="Nome do herói" htmlFor="tfi-name">
              <Input id="tfi-name" value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} />
            </Field>
          </div>
        </div>
      </Panel>

      <Panel title="Atributos">
        <div className="k-grid" style={{ "--k-min": "130px" } as CSSProperties}>
          {ATTR_KEYS.map((k) => <NumField key={k} label={ATTR_LABEL[k]} value={attrs[k]} onChange={(v) => setAttr(k, v)} />)}
        </div>
      </Panel>

      <Panel title="Vida, mana e progressão">
        <div className="k-grid" style={{ "--k-min": "130px" } as CSSProperties}>
          <NumField label="Nível" value={vitals.level} onChange={(v) => setVital("level", v)} />
          <NumField label="XP" value={vitals.xp} onChange={(v) => setVital("xp", v)} />
          <NumField label="PV máximo" value={vitals.pvMax} onChange={(v) => setVital("pvMax", v)} />
          <NumField label="PV atual" value={vitals.pvCurrent} onChange={(v) => setVital("pvCurrent", v)} />
          <NumField label="PM máximo" value={vitals.pmMax} onChange={(v) => setVital("pmMax", v)} />
          <NumField label="PM atual" value={vitals.pmCurrent} onChange={(v) => setVital("pmCurrent", v)} />
          <NumField label="Defesa" value={vitals.defense} onChange={(v) => setVital("defense", v)} />
          <NumField label="Deslocamento" value={vitals.movement} onChange={(v) => setVital("movement", v)} />
          <NumField label="Tibares (T$)" value={vitals.money} onChange={(v) => setVital("money", v)} />
        </div>
      </Panel>

      <div className="k-dock">
        <span className="tfi-hint" role="status">
          {error ? error : saved ? "Alterações salvas." : "Alterações ainda não salvas."}
        </span>
        <Button variant="primary" icon={<Save />} onClick={saveAll} disabled={saving}>{saving ? "Salvando…" : "Salvar alterações"}</Button>
      </div>
    </>
  );
}
