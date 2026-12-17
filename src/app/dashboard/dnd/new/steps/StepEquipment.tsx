"use client";

import { Backpack, Check } from "lucide-react";
import { useBook } from "@/lib/dnd/bookContext";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import type { CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import { parseEquipmentLine, isCurrencyItem, parseCurrencyItem } from "@/lib/dnd/equipmentParser";
import type { EquipmentChoice } from "@/lib/dnd/equipmentParser";
import { getWeaponList, getCategoryLabel } from "@/lib/dnd/equipmentData";
import { Badge, Empty, Field, Pick, Select } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { Block, Counter, StepIntro } from "@/components/creation/forge-ui";

const CURRENCY_LABEL: Record<string, string> = { gp: "PO", sp: "PP", cp: "PC", ep: "PE", pp: "PL" };

interface Props {
  classId:          string | null;
  backgroundId:     string | null;
  customBackground?: CustomBackgroundInput;
  equipmentChoices: Record<string, string>;
  onChange:         (p: Partial<WizardData>) => void;
}

export function StepEquipment({ classId, backgroundId, customBackground, equipmentChoices, onChange }: Props) {
  const book = useBook();
  const cls = book.classes.find((c) => c.id === classId);
  const bg  = resolveBackground(backgroundId, customBackground, book.backgrounds);

  // Várias mudanças de uma vez (trocar a opção limpa as sub-escolhas antigas)
  // vão num único patch: patches em sequência partiriam do mesmo estado antigo.
  function patch(changes: Record<string, string>) {
    onChange({ equipmentChoices: { ...equipmentChoices, ...changes } });
  }

  return (
    <div className="dfg-step">
      <StepIntro
        title={<>O que vai na <span className="k-hl">mochila</span>?</>}
        lead="Escolha o equipamento de partida da classe e do antecedente. Toda escolha é obrigatória para seguir. As moedas incluídas já entram na ficha."
      />

      {cls ? (
        <EquipmentBlock
          kicker="Equipamento da classe"
          name={cls.name}
          items={cls.startingEquipment}
          prefix="cls"
          choices={equipmentChoices}
          onPatch={patch}
        />
      ) : (
        <Empty icon={<Backpack />} title="Sem classe ainda">Escolha uma classe na etapa 2 para ver o equipamento dela.</Empty>
      )}

      {bg ? (
        <EquipmentBlock
          kicker="Equipamento do antecedente"
          name={bg.name}
          items={bg.startingEquipment}
          prefix="bg"
          choices={equipmentChoices}
          onPatch={patch}
        />
      ) : (
        <Empty icon={<Backpack />} title="Sem antecedente ainda">Escolha um antecedente na etapa 3 para ver o equipamento dele.</Empty>
      )}
    </div>
  );
}

/* ── Bloco de equipamento (classe ou antecedente) ── */
function EquipmentBlock({
  kicker, name, items, prefix, choices, onPatch,
}: {
  kicker:  string;
  name:    string;
  items:   string[];
  prefix:  "cls" | "bg";
  choices: Record<string, string>;
  onPatch: (changes: Record<string, string>) => void;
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
    <Block
      title={name}
      badge={kicker}
      aside={
        <>
          {Object.entries(merged).map(([key, val]) => (
            <Badge key={key} tone="gold">{val} {CURRENCY_LABEL[key]}</Badge>
          ))}
          {choiceRows.length > 0 && <Counter n={done} of={choiceRows.length} label={choiceRows.length === 1 ? "escolha" : "escolhas"} />}
        </>
      }
    >
      {fixed.length > 0 && (
        <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
          <p className="k-eyebrow">Já incluído</p>
          <ul className="dfg-checks">
            {fixed.map((p) => (
              <li key={p.idx}><Check aria-hidden />{p.raw}</li>
            ))}
          </ul>
        </div>
      )}

      {choiceRows.map((p) => {
        if (p.line.type === "fixed") return null;
        const idx = p.idx;
        return (
          <ChoiceRow
            key={idx}
            choices={p.line.choices}
            prefix={prefix}
            idx={idx}
            selected={choices[`${prefix}_${idx}`] ?? null}
            subChoices={choices}
            onSelect={(letter) => {
              const changes: Record<string, string> = { [`${prefix}_${idx}`]: letter };
              Object.keys(choices).forEach((k) => {
                if (k.startsWith(`${prefix}_${idx}_`)) changes[k] = "";
              });
              onPatch(changes);
            }}
            onSubSelect={(letter, subIdx, value) => onPatch({ [`${prefix}_${idx}_${letter}_${subIdx}`]: value })}
          />
        );
      })}
    </Block>
  );
}

/* ── Linha de escolha ── */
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
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties} role="group" aria-label={`Escolha de equipamento ${idx + 1}`}>
      <p className="k-eyebrow">{selected ? `Opção ${selected.toUpperCase()} escolhida` : "Escolha uma opção"}</p>

      <div className="k-grid" style={{ "--k-min": "220px" } as React.CSSProperties}>
        {choices.map((opt) => (
          <Pick key={opt.letter} selected={selected === opt.letter} onClick={() => onSelect(opt.letter)} className="dfg-eqopt">
            <span className="dfg-eqopt__letter k-num" aria-hidden>{opt.letter.toUpperCase()}</span>
            <span className="k-text">{opt.label}</span>
          </Pick>
        ))}
      </div>

      {/* Sub-escolha: "qualquer arma" ou "duas armas" */}
      {chosenOption?.sub && (
        <div className="dfg-fields">
          {Array.from({ length: chosenOption.sub.count }).map((_, k) => {
            const subKey = `${prefix}_${idx}_${chosenOption.letter}_${k}`;
            const currentVal = subChoices[subKey] ?? "";
            const list = getWeaponList(chosenOption.sub!.category);
            const label = chosenOption.sub!.count > 1
              ? `${getCategoryLabel(chosenOption.sub!.category)} ${k + 1}`
              : getCategoryLabel(chosenOption.sub!.category);
            const selectId = `fg-${subKey}`;
            return (
              <Field key={k} label={label} htmlFor={selectId}>
                <Select id={selectId} value={currentVal} onChange={(e) => onSubSelect(chosenOption.letter, k, e.target.value)}>
                  <option value="" disabled>Selecione…</option>
                  {list.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </Select>
              </Field>
            );
          })}
        </div>
      )}
    </div>
  );
}
