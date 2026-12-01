"use client";

import { CLASSES }     from "@/lib/dnd/classes";
import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import { parseEquipmentLine, isCurrencyItem, parseCurrencyItem } from "@/lib/dnd/equipmentParser";
import type { EquipmentChoice } from "@/lib/dnd/equipmentParser";
import { getWeaponList, getCategoryLabel } from "@/lib/dnd/equipmentData";
import { StepHeading } from "@/components/creation/WizardShell";
import { Icon } from "@/components/ui/Icon";
import type { WizardData } from "../CharacterWizard";
import "./dnd-steps-b.css";

const CURRENCY_LABEL: Record<string, string> = { gp: "PO", sp: "PP", cp: "PC", ep: "PE", pp: "PL" };
const CURRENCY_COLOR: Record<string, string> = { gp: "#c9941f", sp: "#d1d5db", cp: "#b45309", ep: "#7dd3fc", pp: "#b0c4de" };

interface Props {
  classId:          string | null;
  backgroundId:     string | null;
  equipmentChoices: Record<string, string>;
  onChange:         (p: Partial<WizardData>) => void;
}

export function StepEquipment({ classId, backgroundId, equipmentChoices, onChange }: Props) {
  const cls = CLASSES.find((c) => c.id === classId);
  const bg  = BACKGROUNDS.find((b) => b.id === backgroundId);

  function patch(key: string, value: string) {
    onChange({ equipmentChoices: { ...equipmentChoices, [key]: value } });
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 6 · Equipamento"
        title={<>Equipamento <em>Inicial</em></>}
        lead={<>Selecione o equipamento de partida. Todas as escolhas são <strong style={{ color: "var(--accent-light)" }}>obrigatórias</strong> para avançar. Moedas incluídas aparecem automaticamente na ficha.</>}
      />

      {cls ? (
        <EquipmentBlock
          icon={cls.icon}
          title={`Equipamento da Classe — ${cls.name}`}
          items={cls.startingEquipment}
          prefix="cls"
          choices={equipmentChoices}
          onPatch={patch}
          accent
        />
      ) : (
        <EmptyBlock label="Nenhuma classe selecionada" />
      )}

      {bg ? (
        <EquipmentBlock
          icon={bg.icon}
          title={`Equipamento do Antecedente — ${bg.name}`}
          items={bg.startingEquipment}
          prefix="bg"
          choices={equipmentChoices}
          onPatch={patch}
        />
      ) : (
        <EmptyBlock label="Nenhum antecedente selecionado" />
      )}
    </div>
  );
}

/* ── Equipment block (class or background) ── */
function EquipmentBlock({
 title, items, prefix, choices, onPatch, accent,
}: {
  icon:    string;
  title:   string;
  items:   string[];
  prefix:  "cls" | "bg";
  choices: Record<string, string>;
  onPatch: (key: string, value: string) => void;
  accent?: boolean;
}) {
  return (
    <section className={accent ? "wz-detail" : "wz-card"} style={{ gap: 20 }}>
      <h3 className="wz-label" style={{ margin: 0, fontFamily: "var(--font-cinzel), serif", fontSize: "0.9rem", letterSpacing: "0.04em", textTransform: "none", color: accent ? "var(--accent-light)" : "var(--text)" }}>
        {title}
      </h3>

      {/* Currency badges */}
      {(() => {
        const coins = items
          .filter((r) => !r.trimStart().startsWith("(a)") && isCurrencyItem(r))
          .map((r) => parseCurrencyItem(r))
          .filter(Boolean) as Partial<Record<string, number>>[];
        if (coins.length === 0) return null;
        const merged: Record<string, number> = {};
        coins.forEach((c) => Object.entries(c).forEach(([k, v]) => { merged[k] = (merged[k] ?? 0) + (v ?? 0); }));
        return (
          <div className="wz-chips" style={{ alignItems: "center" }}>
            <span className="dsb-field__label" style={{ color: "var(--text-subtle)" }}>Moedas iniciais:</span>
            {Object.entries(merged).map(([key, val]) => (
              <span key={key} className="wz-tag dsb-coin" style={{ "--coin": CURRENCY_COLOR[key] } as React.CSSProperties}>
                {val} {CURRENCY_LABEL[key]}
              </span>
            ))}
          </div>
        );
      })()}

      {/* Items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {items.map((raw, idx) => {
          const line = parseEquipmentLine(raw);
          if (line.type === "fixed") {
            if (isCurrencyItem(raw)) return null;
            return (
              <FixedRow key={idx} text={raw} accent={accent} />
            );
          }
          return (
            <ChoiceRow
              key={idx}
              choices={line.choices}
              prefix={prefix}
              idx={idx}
              selected={choices[`${prefix}_${idx}`] ?? null}
              subChoices={choices}
              onSelect={(letter) => {
                // Clear sub-choices for this row when re-selecting
                const newChoices: Record<string, string> = { ...choices };
                Object.keys(newChoices).forEach((k) => {
                  if (k.startsWith(`${prefix}_${idx}_`)) delete newChoices[k];
                });
                newChoices[`${prefix}_${idx}`] = letter;
                // propagate via parent patch helper indirectly:
                onPatch(`${prefix}_${idx}`, letter);
                // Also clear old sub-choices
                Object.keys(choices).forEach((k) => {
                  if (k.startsWith(`${prefix}_${idx}_`)) onPatch(k, "");
                });
              }}
              onSubSelect={(letter, subIdx, value) =>
                onPatch(`${prefix}_${idx}_${letter}_${subIdx}`, value)
              }
              accent={accent}
            />
          );
        })}
      </div>
    </section>
  );
}

/* ── Fixed item row ── */
function FixedRow({ text, accent }: { text: string; accent?: boolean }) {
  return (
    <div className="dsb-eq-row" data-accent={accent ? "" : undefined}>
      <Icon name="check" size={16} />
      <p style={{ margin: 0 }}>{text}</p>
    </div>
  );
}

/* ── Choice row ── */
function ChoiceRow({
  choices, prefix, idx, selected, subChoices, onSelect, onSubSelect,
}: {
  choices:     EquipmentChoice[];
  prefix:      string;
  idx:         number;
  selected:    string | null;
  subChoices:  Record<string, string>;
  onSelect:    (letter: string) => void;
  onSubSelect: (letter: string, subIdx: number, value: string) => void;
  accent?:     boolean;
}) {
  const chosenOption = choices.find((c) => c.letter === selected);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Option cards */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {choices.map((opt) => {
          const isSelected = selected === opt.letter;
          return (
            <button
              key={opt.letter}
              type="button"
              className="wz-choice dsb-opt"
              aria-pressed={isSelected}
              onClick={() => onSelect(opt.letter)}
            >
              <span className="dsb-opt__letter">{opt.letter.toUpperCase()}</span>
              <span className="wz-choice__desc">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-selector for "qualquer X" or "duas armas" options */}
      {chosenOption?.sub && (
        <div style={{ paddingLeft: 8, display: "flex", flexDirection: "column", gap: 8 }}>
          {Array.from({ length: chosenOption.sub.count }).map((_, k) => {
            const subKey = `${prefix}_${idx}_${chosenOption.letter}_${k}`;
            const currentVal = subChoices[subKey] ?? "";
            const list = getWeaponList(chosenOption.sub!.category);
            const label = chosenOption.sub!.count > 1
              ? `${getCategoryLabel(chosenOption.sub!.category)} ${k + 1}`
              : getCategoryLabel(chosenOption.sub!.category);

            return (
              <div key={k} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label className="dsb-field__label" style={{ color: "var(--text-subtle)" }}>
                  {label}
                </label>
                <select
                  className="ui-input"
                  value={currentVal}
                  onChange={(e) => onSubSelect(chosenOption.letter, k, e.target.value)}
                >
                  <option value="" disabled>Selecione...</option>
                  {list.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Empty placeholder ── */
function EmptyBlock({ label }: { label: string }) {
  return <div className="wz-card dsb-empty">{label}</div>;
}
