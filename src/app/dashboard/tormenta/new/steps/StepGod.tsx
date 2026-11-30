"use client";

import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { GODS, GOD_BY_ID, poderesDoDeus, podeSerDevoto } from "@/lib/tormenta/gods";
import { grantedPowerCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { ACCENT, ACCENT_LIGHT, ACCENT_DIM, ACCENT_BORD } from "../CharacterWizard";
import { Intro } from "./Intro";

interface Props {
  raceId: string | null;
  classId: string | null;
  godId: string | null;
  grantedPowerChoices: string[];
  onChange: (p: Partial<WizardData>) => void;
}

export function StepGod({ raceId, classId, godId, grantedPowerChoices, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const race = raceId ? RACE_BY_ID[raceId] : undefined;
  if (!cls || !race) return <Intro title="Deuses" text="Escolha raça e classe antes." />;

  const god = godId ? GOD_BY_ID[godId] : undefined;
  const need = grantedPowerCount(cls.id, godId);
  const mustHaveGod = !!cls.godChoice && !cls.godChoice.allowNone;
  const noneLabel = cls.id === "clerigo" ? "Nenhum deus — clérigo do Panteão (sem poderes concedidos)"
    : cls.id === "paladino" ? "Nenhum deus — paladino do bem (sem poderes concedidos)"
    : "Nenhum — não sou devoto";

  const gods = GODS.map((g) => ({ g, ok: podeSerDevoto(g.id, race.id, cls.id) }))
    .sort((a, b) => Number(b.ok) - Number(a.ok));

  function togglePower(id: string) {
    if (grantedPowerChoices.includes(id)) onChange({ grantedPowerChoices: grantedPowerChoices.filter((x) => x !== id) });
    else if (need === 1) onChange({ grantedPowerChoices: [id] });
    else if (grantedPowerChoices.length < need) onChange({ grantedPowerChoices: [...grantedPowerChoices, id] });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Intro title="Deuses" text={`Ser devoto é opcional (exceto para druidas). O devoto segue as obrigações e restrições do deus e recebe poderes concedidos: ${cls.name} escolhe ${poderesLabel(cls.id)} entre os do deus. Humanos e clérigos podem servir qualquer deus; as demais raças e classes, só os que as aceitam.`} />

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {!mustHaveGod && (
          <button onClick={() => onChange({ godId: null, grantedPowerChoices: [] })}
            style={{ textAlign: "left", padding: "12px 14px", background: !godId ? ACCENT_DIM : "var(--surface)", border: `1px solid ${!godId ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-lg)", cursor: "pointer", fontSize: "0.84rem", fontWeight: 700, color: !godId ? ACCENT_LIGHT : "var(--text)" }}>
            {noneLabel}
          </button>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(200px, 100%), 1fr))", gap: 8 }}>
          {gods.map(({ g, ok }) => {
            const sel = godId === g.id;
            return (
              <button key={g.id} disabled={!ok} onClick={() => !sel && onChange({ godId: g.id, grantedPowerChoices: [] })}
                title={ok ? undefined : `${race.name} ${cls.name} não pode ser devoto de ${g.name}`}
                style={{ textAlign: "left", padding: "10px 12px", background: sel ? ACCENT_DIM : "var(--surface)", border: `1px solid ${sel ? ACCENT_BORD : "var(--border)"}`, borderRadius: "var(--radius-lg)", cursor: ok ? "pointer" : "not-allowed", opacity: ok ? 1 : 0.4, minWidth: 0 }}>
                <p style={{ fontSize: "0.85rem", fontWeight: 700, color: sel ? ACCENT_LIGHT : "var(--text)" }}>{g.name}</p>
                <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>{g.title}</p>
              </button>
            );
          })}
        </div>
      </div>

      {god && (
        <div style={{ background: "var(--surface)", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-xl)", padding: "clamp(14px, 4vw, 24px)", display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <div>
            <h3 style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "1.05rem", fontWeight: 700, color: ACCENT_LIGHT }}>{god.name}, {god.title}</h3>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: 4 }}>{god.description}</p>
          </div>
          <Block title="Crenças e objetivos"><p style={textStyle}>{god.beliefs}</p></Block>
          <Block title="Obrigações e restrições"><p style={{ ...textStyle, color: "var(--text)" }}>{god.edict}</p></Block>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Chip label="Símbolo" value={god.symbol} />
            <Chip label="Energia" value={god.energyChannel} />
            <Chip label="Arma" value={god.favoredWeapon} />
          </div>
          {god.devotos.note && <p style={{ fontSize: "0.76rem", color: "var(--text-subtle)" }}>{god.devotos.note}</p>}

          <Block title={`Poderes concedidos — escolha ${need} (${grantedPowerChoices.length}/${need})`}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {poderesDoDeus(god.id).map((p) => {
                const sel = grantedPowerChoices.includes(p.id);
                const maxed = !sel && need > 1 && grantedPowerChoices.length >= need;
                return (
                  <button key={p.id} onClick={() => togglePower(p.id)} disabled={maxed}
                    style={{ textAlign: "left", padding: "10px 12px", background: sel ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${sel ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-lg)", cursor: maxed ? "not-allowed" : "pointer", opacity: maxed ? 0.45 : 1, minWidth: 0 }}>
                    <p style={{ fontSize: "0.84rem", fontWeight: 700, color: sel ? ACCENT_LIGHT : "var(--text)" }}>{p.name}</p>
                    <p style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: 2 }}>{p.description}</p>
                    {p.prerequisite && p.prerequisite !== "—" && <p style={{ fontSize: "0.7rem", color: "var(--text-subtle)", marginTop: 2 }}>Pré-requisito: {p.prerequisite}</p>}
                  </button>
                );
              })}
            </div>
          </Block>
        </div>
      )}
    </div>
  );
}

function poderesLabel(classId: string): string {
  return grantedPowerCount(classId, "x") === 2 ? "2 poderes" : "1 poder";
}

const textStyle: React.CSSProperties = { fontSize: "0.82rem", color: "var(--text-muted)" };

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>{title}</p>
      {children}
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "6px 12px", maxWidth: "100%" }}>
      <span style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginRight: 6 }}>{label}</span>
      <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text)", overflowWrap: "anywhere" }}>{value}</span>
    </div>
  );
}
