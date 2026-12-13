"use client";

import dynamic from "next/dynamic";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { saveSheet } from "@/lib/saveSheet";
import { DeleteCharacterButton } from "@/components/dashboard/DeleteCharacterButton";
import { Icon } from "@/components/ui/Icon";
import { EmptyState } from "@/components/ui/EmptyState";
import { SheetHeader, SheetProgressBtn } from "@/components/sheet/SheetHeader";
import { SheetShell, SheetVitals, SheetChips } from "@/components/sheet/SheetShell";
import { SheetSection, SheetChip } from "@/components/sheet/SheetSection";
import { SheetSaveBar } from "@/components/sheet/SheetSaveBar";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import { WEAPON_BY_ID } from "@/lib/tormenta/items";
import { ATTR_KEYS, ATTR_LABEL, SKILLS, skillBonus } from "@/lib/tormenta/data";
import { XP_THRESHOLDS, MAX_LEVEL, type ChosenPower } from "@/lib/tormenta/leveling";
import { deathThreshold } from "@/lib/tormenta/play";
// Dinâmico: só abre por clique, e arrasta o catálogo de magias junto.
const LevelUpModal = dynamic(() => import("./LevelUpModal").then((m) => m.LevelUpModal), { ssr: false, loading: () => null });
// Dinâmico: o modo Jogar só existe depois que o usuário troca de aba, e leva
// junto o catálogo de magias, itens e condições. Estático, esse peso entrava no
// bundle inicial de quem só queria olhar a ficha.
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => null });
import { ExportJsonButton } from "@/components/dashboard/ExportJsonButton";
import { parseJsonField } from "@/lib/characterTransfer";

const ACCENT_LIGHT = "#ff7b80";
const ACCENT_DIM   = "rgba(217,43,52,0.12)";
const ACCENT_BORD  = "rgba(217,43,52,0.32)";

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

export function SheetClient({ character, labels }: { character: AnyChar; labels: SheetLabels }) {
  const sheet = character.tormentaSheet;
  const themeColors = PLAY_THEME.tormenta;

  const [mode, setMode] = useState<"ficha" | "jogar" | "editar">("ficha");
  const [portraitUrl, setPortraitUrl] = useState<string | null>(character.portraitUrl ?? null);
  const [pv, setPv] = useState({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp });
  const [pm, setPm] = useState({ cur: sheet.pmCurrent, max: sheet.pmMax, temp: sheet.pmTemp });
  const [notes, setNotes] = useState<string>(sheet.notes ?? "");
  const [background, setBackground] = useState<Background>(parse(sheet.background, {}));
  const [saving, setSaving] = useState(false);
  const [levelingUp, setLevelingUp] = useState(false);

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
  // PV totais (pág. 217). Mesmo piso usado no modo Jogar — a ficha não pode
  // contar uma história diferente da mesa.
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

  return (
    <div style={{ minHeight: "100vh", background: "transparent" }}>
      <DashboardNav userName={character.user?.name ?? "Jogador"} systemName="Tormenta 20" systemHref="/dashboard/tormenta/jogador" backLabel="Meus Heróis" accentColor="#d92b34" shareCharacterId={character.id} />

      <main
        id="conteudo"
        style={{
          maxWidth: 1100, margin: "0 auto", padding: "36px 24px 80px",
          display: "flex", flexDirection: "column", gap: 24,
          // Projeta o tema do sistema na subárvore inteira da página, não só no
          // cabeçalho: SheetHeader faz o mesmo só para si — sem isto, o corpo da
          // ficha (irmão do cabeçalho, não descendente) cairia no dourado padrão
          // do D&D definido em globals.css.
          "--accent": themeColors.accent,
          "--accent-light": themeColors.accentLight,
          "--accent-dim": themeColors.accentDim,
          "--border-accent": themeColors.accentBorder,
          "--accent-glow": themeColors.glow,
        } as React.CSSProperties}
      >
        <SheetHeader
          system="tormenta"
          portraitUrl={portraitUrl}
          initials={labels.initials}
          name={character.name}
          subtitle={`${[labels.race, labels.className, labels.origin].filter(Boolean).join(" · ")} · Nível ${sheet.level}${labels.god ? ` · Devoto de ${labels.god}` : ""}`}
          mode={mode}
          onMode={(id) => setMode(id as "ficha" | "jogar" | "editar")}
          progression={sheet.level < 20 && mode === "ficha" ? (
            <SheetProgressBtn onClick={() => setLevelingUp(true)}>Subir de Nível</SheetProgressBtn>
          ) : undefined}
          status={saving ? <p style={{ fontSize: "0.72rem", color: "var(--text-subtle)" }}>Salvando…</p> : undefined}
          actions={<ExportJsonButton exportUrl={`/api/tormenta/characters/${character.id}/export`} characterName={character.name} systemSlug="tormenta" />}
        />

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
        {levelingUp && <LevelUpModal character={character} onClose={() => setLevelingUp(false)} />}

        <SheetShell
          system="tormenta"
          band={
            <>
              <SheetVitals>
                <VitalCard label="Pontos de Vida" color={hpColor(pv.cur, pv.max)} data={pv} onDelta={adjustPv} />
                <VitalCard label="Pontos de Mana" color="var(--accent-light)" data={pm} onDelta={adjustPm} />
              </SheetVitals>
              <SheetChips>
                <SheetChip label="Nível" value={`${sheet.level}`} />
                <SheetChip label="XP" value={xpForNext !== null ? `${sheet.xp} / ${xpForNext}` : `${sheet.xp} (máx.)`} />
                <SheetChip label="Defesa" value={`${sheet.defense}`} />
                <SheetChip label="Deslocamento" value={`${sheet.movement}m`} />
                <SheetChip label="Dinheiro" value={`T$ ${money}`} />
              </SheetChips>
            </>
          }
          left={
            <>
              <SheetSection title="Atributos">
                <p style={{ fontSize: "0.72rem", color: "var(--text-subtle)", marginBottom: 8 }}>O valor do atributo é somado direto aos testes.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
                  {ATTR_KEYS.map((k) => (
                    <div key={k} style={{ textAlign: "center", padding: "10px 4px", minWidth: 0, overflow: "hidden", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)" }}>
                      <p style={{ fontSize: "0.7rem", color: "var(--text-subtle)", fontWeight: 700, textTransform: "uppercase", overflowWrap: "anywhere" }}>{ATTR_LABEL[k]}</p>
                      <p style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--accent-light)", fontFamily: "var(--font-title), serif" }}>{attrs[k] > 0 ? "+" : ""}{attrs[k]}</p>
                    </div>
                  ))}
                </div>
              </SheetSection>

              <SheetSection title="Perícias">
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(180px, 100%), 1fr))", gap: 6 }}>
                  {SKILLS.map((s) => {
                    const trained = !!skillsData[s.id];
                    // Metade do nível + atributo + treino (+2/+4/+6).
                    const mod = skillBonus(sheet.level, attrs[s.attr], trained);
                    return (
                      <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 10px", background: trained ? "var(--accent-dim)" : "var(--surface)", border: `1px solid ${trained ? "var(--border-accent)" : "var(--border)"}`, borderRadius: "var(--radius)" }}>
                        <span style={{ fontSize: "0.78rem", color: trained ? "var(--accent-light)" : "var(--text-muted)", fontWeight: trained ? 700 : 500 }}>{s.name}</span>
                        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text)" }}>{mod >= 0 ? "+" : ""}{mod}</span>
                      </div>
                    );
                  })}
                </div>
              </SheetSection>

              {powers.length > 0 && (
                <SheetSection title="Poderes">
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {powers.slice().sort((a, b) => a.level - b.level).map((p, i) => (
                      <div key={`${p.id}-${i}`} style={{ padding: "8px 12px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                        <p style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--text)" }}>
                          {p.name}
                          {p.attrKey ? ` (${ATTR_LABEL[p.attrKey]} +${p.attrAmount})` : ""}
                          <span style={{ fontSize: "0.68rem", color: "var(--text-subtle)", fontWeight: 400 }}> · nível {p.level}{p.fixed ? " · automático" : ""}</span>
                        </p>
                        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>{p.description}</p>
                      </div>
                    ))}
                  </div>
                </SheetSection>
              )}

              {labels.spells.length > 0 && (
                <SheetSection title="Magias">
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {labels.spells.map((sp) => {
                      return (
                        <div key={sp.id} style={{ padding: "8px 12px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                          <p style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--text)" }}>{sp.name}{sp.circle > 0 && <span style={{ fontSize: "0.7rem", color: "var(--text-subtle)", fontWeight: 400 }}> · {sp.school} · {sp.circle}º círculo</span>}</p>
                          <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>{sp.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </SheetSection>
              )}
            </>
          }
          right={
            <>
              <SheetSection title="Equipamento">
                {weaponIds.length + equipment.length === 0 ? (
                  <EmptyState compact icon="layers" title="Sem equipamento" text="Armas e itens registrados no modo Jogar aparecem aqui." />
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {weaponIds.map((id) => <Tag key={id}>{WEAPON_BY_ID[id]?.name ?? id}</Tag>)}
                    {equipment.map((e, i) => <Tag key={`${e}-${i}`}>{e}</Tag>)}
                  </div>
                )}
              </SheetSection>

              <SheetSection title="Antecedentes">
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {(["appearance", "personality", "history", "objective"] as const).map((f) => (
                    <div key={f}>
                      <p style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>
                        {f === "appearance" ? "Aparência" : f === "personality" ? "Personalidade" : f === "history" ? "História" : "Objetivo"}
                      </p>
                      <textarea
                        value={background[f] ?? ""}
                        onChange={(e) => setBackground((b) => ({ ...b, [f]: e.target.value }))}
                        onBlur={() => save({ background })}
                        rows={2}
                        style={{ width: "100%", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "10px 12px", color: "var(--text)", fontSize: "0.84rem", fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
                      />
                    </div>
                  ))}
                </div>
              </SheetSection>

              <SheetSection title="Notas">
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={() => save({ notes })}
                  rows={4}
                  placeholder="Anotações livres de sessão..."
                  style={{ width: "100%", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "10px 12px", color: "var(--text)", fontSize: "0.84rem", fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
                />
              </SheetSection>
            </>
          }
        />

        <Link href="/dashboard/tormenta/jogador" style={{ fontSize: "0.82rem", color: "var(--text-muted)", textDecoration: "none" }}>← Voltar para Meus Heróis</Link>
        </>
        )}
      </main>

      {/* Excluir é destrutivo e raro: `.acao-destrutiva` (globals.css) o põe no
          fim da ficha, em fluxo, para nunca cobrir conteúdo. */}
      <div className="acao-destrutiva" style={{ position: "fixed", bottom: 28, right: 28, zIndex: 40 }}>
        <DeleteCharacterButton
          characterId={character.id}
          characterName={character.name}
          apiPath={`/api/tormenta/characters/${character.id}`}
          redirectTo="/dashboard/tormenta/jogador"
        />
      </div>
    </div>
  );
}

// ── EDIT MODE ─────────────────────────────────────────────────────────────────

interface EditProps {
  characterId: string;
  characterName: string;
  sheet: AnyChar;
  portraitUrl: string | null;
  setPortraitUrl: (v: string | null) => void;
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
      if (!res.ok) throw new Error("Falha ao salvar.");
      setPortraitUrl(portrait);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ background: ACCENT_DIM, border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-lg)", padding: "12px 16px" }}>
        <p style={{ fontSize: "0.78rem", color: ACCENT_LIGHT, fontWeight: 700, marginBottom: 2 }}><Icon name="alert" size={16} className="sheet-ic" />Atenção: edição manual da ficha</p>
        <p style={{ fontSize: "0.74rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
          Ao salvar, os valores atuais desta tela substituem os antigos. Use com liberdade para ajustar nome, retrato, atributos e vitais — revise antes de confirmar.
        </p>
      </div>

      <Section title="Identidade">
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div style={{ width: 110, height: 110, borderRadius: "var(--radius-lg)", border: `1px solid ${ACCENT_BORD}`, background: "var(--surface-2)", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {portrait
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={portrait} alt="Retrato" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span style={{ fontSize: "0.66rem", color: "var(--text-subtle)", textAlign: "center", padding: 8 }}>Sem foto</span>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={onPickPhoto} style={{ display: "none" }} />
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => fileRef.current?.click()} style={miniBtn}>Trocar foto</button>
              {portrait && <button onClick={() => { setPortrait(null); setSaved(false); }} style={miniBtn}>Remover</button>}
            </div>
            <p style={{ fontSize: "0.62rem", color: "var(--text-subtle)", textAlign: "center", lineHeight: 1.4, maxWidth: 130 }}>
              Ideal: imagem quadrada (1:1), ~400×400px. Redimensionada automaticamente.
            </p>
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <EditText label="Nome" value={name} onChange={(v) => { setName(v); setSaved(false); }} />
          </div>
        </div>
      </Section>

      <Section title="Atributos">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(140px, 100%), 1fr))", gap: 10 }}>
          {ATTR_KEYS.map((k) => (
            <EditNumber key={k} label={ATTR_LABEL[k]} value={attrs[k]} onChange={(v) => setAttr(k, v)} />
          ))}
        </div>
      </Section>

      <Section title="Vitais & Progressão">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10 }}>
          <EditNumber label="Nível" value={vitals.level} onChange={(v) => setVital("level", v)} />
          <EditNumber label="XP" value={vitals.xp} onChange={(v) => setVital("xp", v)} />
          <EditNumber label="PV Máximo" value={vitals.pvMax} onChange={(v) => setVital("pvMax", v)} />
          <EditNumber label="PV Atual" value={vitals.pvCurrent} onChange={(v) => setVital("pvCurrent", v)} />
          <EditNumber label="PM Máximo" value={vitals.pmMax} onChange={(v) => setVital("pmMax", v)} />
          <EditNumber label="PM Atual" value={vitals.pmCurrent} onChange={(v) => setVital("pmCurrent", v)} />
          <EditNumber label="Defesa" value={vitals.defense} onChange={(v) => setVital("defense", v)} />
          <EditNumber label="Deslocamento" value={vitals.movement} onChange={(v) => setVital("movement", v)} />
          <EditNumber label="Dinheiro (T$)" value={vitals.money} onChange={(v) => setVital("money", v)} />
        </div>
      </Section>

      <SheetSaveBar onSave={saveAll} saving={saving} saved={saved} error={error} />
    </div>
  );
}

function EditText({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <p style={editLabelStyle}>{label}</p>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} style={editInputStyle} />
    </div>
  );
}

function EditNumber({ label, value, onChange, hint }: { label: string; value: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <div>
      <p style={editLabelStyle}>{label}{hint ? <span style={{ color: "var(--text-subtle)", fontWeight: 400 }}> · {hint}</span> : ""}</p>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        style={editInputStyle}
      />
    </div>
  );
}

const editLabelStyle: React.CSSProperties = { fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 };
const editInputStyle: React.CSSProperties = { width: "100%", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "8px 12px", color: "var(--text)", fontSize: "0.86rem", fontFamily: "inherit", boxSizing: "border-box" };
const miniBtn: React.CSSProperties = { padding: "5px 12px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text-muted)", fontSize: "0.74rem", cursor: "pointer" };

function VitalCard({ label, color, data, onDelta }: { label: string; color: string; data: { cur: number; max: number; temp: number }; onDelta: (d: number) => void }) {
  const pct = Math.max(0, Math.min(100, (data.cur / Math.max(1, data.max)) * 100));
  return (
    <div className="vital-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span className="vital-card__label">{label}</span>
        <span><span className="vital-card__num" style={{ color }}>{data.cur}{data.temp > 0 ? `+${data.temp}` : ""}</span> <span className="vital-card__max">/ {data.max}</span></span>
      </div>
      <div className="vital-card__bar">
        <div style={{ width: `${pct}%`, background: color }} />
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        <button onClick={() => onDelta(-1)} style={btnStyle}>−1</button>
        <button onClick={() => onDelta(-5)} style={btnStyle}>−5</button>
        <button onClick={() => onDelta(1)} style={btnStyle}>+1</button>
        <button onClick={() => onDelta(5)} style={btnStyle}>+5</button>
      </div>
    </div>
  );
}

const btnStyle: React.CSSProperties = { padding: "4px 10px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.76rem", fontWeight: 600, cursor: "pointer" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="sheet-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p className="sheet-card__title">{title}</p>
      {children}
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span style={{ padding: "4px 11px", fontSize: "0.76rem", fontWeight: 600, background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-full)", color: "var(--text)" }}>{children}</span>;
}
