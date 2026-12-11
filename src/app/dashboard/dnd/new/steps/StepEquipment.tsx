"use client";

import { CLASSES }     from "@/lib/dnd/classes";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import type { CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import { parseEquipmentLine, isCurrencyItem, parseCurrencyItem } from "@/lib/dnd/equipmentParser";
import type { EquipmentChoice } from "@/lib/dnd/equipmentParser";
import { getWeaponList, getCategoryLabel } from "@/lib/dnd/equipmentData";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { WizardData } from "../CharacterWizard";
import { CLASS_GLYPH, BACKGROUND_GLYPH } from "./glyphs";
import "./dnd-equipment.css";

const CURRENCY_LABEL: Record<string, string> = { gp: "PO", sp: "PP", cp: "PC", ep: "PE", pp: "PL" };
const CURRENCY_COLOR: Record<string, string> = { gp: "#c9941f", sp: "#d1d5db", cp: "#b45309", ep: "#7dd3fc", pp: "#b0c4de" };

interface Props {
  classId:          string | null;
  backgroundId:     string | null;
  customBackground?: CustomBackgroundInput;
  equipmentChoices: Record<string, string>;
  onChange:         (p: Partial<WizardData>) => void;
}

export function StepEquipment({ classId, backgroundId, customBackground, equipmentChoices, onChange }: Props) {
  const cls = CLASSES.find((c) => c.id === classId);
  const bg  = resolveBackground(backgroundId, customBackground);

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
          glyph={CLASS_GLYPH[cls.id] ?? "sparkles"}
          kicker="Equipamento da classe"
          name={cls.name}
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
          glyph={BACKGROUND_GLYPH[bg.id] ?? "sparkles"}
          kicker="Equipamento do antecedente"
          name={bg.name}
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
  glyph, kicker, name, items, prefix, choices, onPatch, accent,
}: {
  glyph:   IconName;
  kicker:  string;
  name:    string;
  items:   string[];
  prefix:  "cls" | "bg";
  choices: Record<string, string>;
  onPatch: (key: string, value: string) => void;
  accent?: boolean;
}) {
  const coins = items
    .filter((r) => !r.trimStart().startsWith("(a)") && isCurrencyItem(r))
    .map((r) => parseCurrencyItem(r))
    .filter(Boolean) as Partial<Record<string, number>>[];
  const merged: Record<string, number> = {};
  coins.forEach((c) => Object.entries(c).forEach(([k, v]) => { merged[k] = (merged[k] ?? 0) + (v ?? 0); }));

  const parsed = items.map((raw, idx) => ({ raw, idx, line: parseEquipmentLine(raw) }));
  const fixed = parsed.filter((p) => p.line.type === "fixed" && !isCurrencyItem(p.raw));
  const choiceRows = parsed.filter((p) => p.line.type !== "fixed");
  // Escolha só conta como feita com a letra marcada; a sub-escolha (arma qualquer) é só detalhe dela.
  const done = choiceRows.filter((p) => choices[`${prefix}_${p.idx}`]).length;

  return (
    <section className="wz-card deq-block" data-accent={accent ? "" : undefined}>
      <header className="deq-head">
        <div className="deq-id">
          <Glyph name={glyph} size={44} on={accent} />
          <div className="deq-id__text">
            <span className="deq-id__kicker">{kicker}</span>
            <h3 className="deq-id__name">{name}</h3>
          </div>
        </div>
        <div className="deq-meta">
          {Object.keys(merged).length > 0 && (
            <div className="deq-coins" role="group" aria-label="Moedas iniciais">
              {Object.entries(merged).map(([key, val]) => (
                <span key={key} className="deq-coin" style={{ "--coin": CURRENCY_COLOR[key] } as React.CSSProperties}>
                  <span className="deq-coin__disc" aria-hidden>{CURRENCY_LABEL[key]}</span>
                  {val} {CURRENCY_LABEL[key]}
                </span>
              ))}
            </div>
          )}
          {choiceRows.length > 0 && (
            <span className="wz-counter" data-done={done === choiceRows.length || undefined}>
              {done} de {choiceRows.length} {choiceRows.length === 1 ? "escolha" : "escolhas"}
            </span>
          )}
        </div>
      </header>

      {fixed.length > 0 && (
        <CodexSection title="Itens incluídos">
          <ul className="deq-checks">
            {fixed.map((p) => (
              <li key={p.idx} className="deq-check">
                <span className="deq-check__icon" aria-hidden><Icon name="check" size={16} /></span>
                <span>{p.raw}</span>
              </li>
            ))}
          </ul>
        </CodexSection>
      )}

      {choiceRows.length > 0 && (
        <CodexSection title="Escolhas">
          <div className="deq-choices">
            {choiceRows.map((p) => {
              const idx = p.idx;
              if (p.line.type === "fixed") return null;
              return (
                <ChoiceRow
                  key={idx}
                  choices={p.line.choices}
                  prefix={prefix}
                  idx={idx}
                  selected={choices[`${prefix}_${idx}`] ?? null}
                  subChoices={choices}
                  onSelect={(letter) => {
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
                />
              );
            })}
          </div>
        </CodexSection>
      )}
    </section>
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
}) {
  const chosenOption = choices.find((c) => c.letter === selected);

  return (
    <div className="deq-choice" role="group" aria-label={`Escolha de equipamento ${idx + 1}`}>
      <p className="deq-choice__head" data-done={selected ? "" : undefined}>
        {selected ? <>Escolhido <b>{selected.toUpperCase()}</b></> : "Escolha uma opção"}
      </p>

      <div className="deq-opts">
        {choices.map((opt) => {
          const isSelected = selected === opt.letter;
          return (
            <button
              key={opt.letter}
              type="button"
              className="wz-choice deq-opt"
              aria-pressed={isSelected}
              onClick={() => onSelect(opt.letter)}
            >
              <span className="deq-opt__letter" aria-hidden>{opt.letter.toUpperCase()}</span>
              <span className="wz-choice__desc deq-opt__text">{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-selector for "qualquer X" or "duas armas" options */}
      {chosenOption?.sub && (
        <div className="deq-subs">
          {Array.from({ length: chosenOption.sub.count }).map((_, k) => {
            const subKey = `${prefix}_${idx}_${chosenOption.letter}_${k}`;
            const currentVal = subChoices[subKey] ?? "";
            const list = getWeaponList(chosenOption.sub!.category);
            const label = chosenOption.sub!.count > 1
              ? `${getCategoryLabel(chosenOption.sub!.category)} ${k + 1}`
              : getCategoryLabel(chosenOption.sub!.category);
            const selectId = `deq-${subKey}`;

            return (
              <div key={k} className="deq-sub">
                <label htmlFor={selectId} className="deq-sub__label">{label}</label>
                <select
                  id={selectId}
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
  return <div className="wz-card deq-empty">{label}</div>;
}
