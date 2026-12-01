"use client";

import { Icon } from "@/components/ui/Icon";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { GODS, GOD_BY_ID, poderesDoDeus, podeSerDevoto } from "@/lib/tormenta/gods";
import { grantedPowerCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Intro } from "./Intro";
import "./tormenta-steps.css";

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
    <div className="wz-stack">
      <Intro title="Deuses" text={`Ser devoto é opcional (exceto para druidas). O devoto segue as obrigações e restrições do deus e recebe poderes concedidos: ${cls.name} escolhe ${poderesLabel(cls.id)} entre os do deus. Humanos e clérigos podem servir qualquer deus; as demais raças e classes, só os que as aceitam.`} />

      <div className="tm-col">
        {!mustHaveGod && (
          <button onClick={() => onChange({ godId: null, grantedPowerChoices: [] })} aria-pressed={!godId}
            className="wz-choice tm-opt tm-opt--compact" style={{ height: "auto" }}>
            <span className="wz-choice__check"><Icon name="check" size={16} /></span>
            <span className="wz-choice__title">{noneLabel}</span>
          </button>
        )}
        <div className="wz-grid" style={{ "--wz-min": "200px", gap: 8 } as React.CSSProperties}>
          {gods.map(({ g, ok }) => {
            const sel = godId === g.id;
            return (
              <button key={g.id} disabled={!ok} onClick={() => !sel && onChange({ godId: g.id, grantedPowerChoices: [] })} aria-pressed={sel}
                title={ok ? undefined : `${race.name} ${cls.name} não pode ser devoto de ${g.name}`}
                className="wz-choice tm-opt tm-opt--compact">
                <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                <span className="wz-choice__title">{g.name}</span>
                <span className="wz-choice__meta">{g.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {god && (
        <div className="wz-detail">
          <div>
            <h3 className="tm-detail-title">{god.name}, {god.title}</h3>
            <p className="tm-text" style={{ marginTop: 4 }}>{god.description}</p>
          </div>
          <Block title="Crenças e objetivos"><p className="tm-text">{god.beliefs}</p></Block>
          <Block title="Obrigações e restrições"><p className="tm-text tm-text--strong">{god.edict}</p></Block>
          <div className="tm-row">
            <Chip label="Símbolo" value={god.symbol} />
            <Chip label="Energia" value={god.energyChannel} />
            <Chip label="Arma" value={god.favoredWeapon} />
          </div>
          {god.devotos.note && <p className="tm-text tm-text--subtle">{god.devotos.note}</p>}

          <Block title={`Poderes concedidos — escolha ${need} (${grantedPowerChoices.length}/${need})`}>
            <div className="tm-col">
              {poderesDoDeus(god.id).map((p) => {
                const sel = grantedPowerChoices.includes(p.id);
                const maxed = !sel && need > 1 && grantedPowerChoices.length >= need;
                return (
                  <button key={p.id} onClick={() => togglePower(p.id)} disabled={maxed} aria-pressed={sel}
                    className="wz-choice tm-opt tm-opt--compact" style={{ height: "auto" }}>
                    <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                    <span className="wz-choice__title">{p.name}</span>
                    <span className="wz-choice__desc">{p.description}</span>
                    {p.prerequisite && p.prerequisite !== "—" && <span className="wz-choice__meta">Pré-requisito: {p.prerequisite}</span>}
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

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="wz-label">{title}</p>
      {children}
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div className="wz-stat" style={{ maxWidth: "100%" }}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v" style={{ fontSize: "0.88rem", overflowWrap: "anywhere" }}>{value}</span>
    </div>
  );
}
