"use client";

import { useId, type ReactNode } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type AttrKey } from "@/lib/ordem/data";
import { randomOrdemName } from "@/lib/ordem/names";
import { StepHeading } from "@/components/creation/WizardShell";
import { Glyph, CodexSection } from "@/components/creation/Codex";
import { ATTR_GLYPH } from "./glyphs";
import "./ordem-steps.css";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepAttrs({ data, onChange }: Props) {
  const nameId = useId();
  const attrs = data.attrs;
  const vals = Object.values(attrs);
  const used = vals.reduce((a, v) => a + Math.max(0, v - 1), 0);
  const zeros = vals.filter((v) => v === 0).length;
  const total = 4 + zeros;
  const remaining = total - used;

  function setAttr(key: AttrKey, delta: number) {
    const v = attrs[key];
    if (delta > 0 && (v >= 3 || remaining <= 0)) return;
    if (delta < 0 && v <= 0) return;
    if (delta < 0 && v === 1 && zeros >= 1) return; // apenas um atributo pode ir a 0
    onChange({ attrs: { ...attrs, [key]: v + delta } });
  }

  return (
    <div className="wz-stack">
      <Intro
        kicker="Dossiê do agente · Identidade"
        title={<>Identidade & <em>Atributos</em></>}
        text="Dê um nome ao seu agente e distribua os atributos, que mostram no que ele é bom. Cada um começa em 1 e você tem 4 pontos para gastar. Se baixar um atributo a 0, ganha +1 ponto. O máximo inicial é 3."
      />

      <CodexSection
        act
        title="Nome do agente"
        badge="Obrigatório"
        aside={<span className="wz-counter" data-done={data.name.trim() ? "" : undefined}>{data.name.trim() ? "Definido" : "0/1"}</span>}
      >
        <label htmlFor={nameId} className="os-sr">Nome do agente</label>
        <div className="os-name-row">
          <input
            id={nameId}
            className="ui-input"
            value={data.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Ex.: Ulisses Beltrão"
            maxLength={60}
          />
          <button
            type="button"
            className="wz-chip os-name-row__rand"
            onClick={() => onChange({ name: randomOrdemName() })}
            title="Gerar nome aleatório"
          >
            Aleatório
          </button>
        </div>
      </CodexSection>

      <CodexSection
        act
        title="Atributos"
        badge="Obrigatório"
        aside={<span className="wz-counter" data-done={remaining === 0 ? "" : undefined}>{remaining} de {total} pontos restantes</span>}
      >
        <div className="os-budget" data-done={remaining === 0 ? "" : undefined}>
          <div className="os-budget__num">
            <b>{remaining}</b>
            <span>pontos restantes</span>
          </div>
          <div className="os-budget__bar" role="img" aria-label={`${used} de ${total} pontos gastos`}>
            {Array.from({ length: total }, (_, i) => (
              <i key={i} data-on={i < used ? "" : undefined} />
            ))}
          </div>
        </div>

        <div className="os-attrs">
          {ATTR_KEYS.map((key) => (
            <AttrCard
              key={key}
              attrKey={key}
              value={attrs[key]}
              onDec={() => setAttr(key, -1)}
              onInc={() => setAttr(key, 1)}
              decDisabled={attrs[key] <= 0 || (attrs[key] === 1 && zeros >= 1)}
              incDisabled={attrs[key] >= 3 || remaining <= 0}
            />
          ))}
        </div>

        <p className="cx-sec__note">
          Atributo 0 é arriscado: testes baseados nele rolam 2d20 e usam o pior resultado.
        </p>
      </CodexSection>
    </div>
  );
}

function AttrCard({ attrKey, value, onDec, onInc, decDisabled, incDisabled }: {
  attrKey: AttrKey;
  value: number;
  onDec: () => void;
  onInc: () => void;
  decDisabled: boolean;
  incDisabled: boolean;
}) {
  const label = ATTR_LABEL[attrKey];
  return (
    <div className="os-attr" data-zero={value === 0 ? "" : undefined} data-high={value >= 3 ? "" : undefined}>
      <Glyph name={ATTR_GLYPH[attrKey]} size={40} on={value >= 3} />
      <div className="os-attr__id">
        <span className="os-attr__abbr">{ATTR_ABBR[attrKey]}</span>
        <span className="os-attr__name">{label}</span>
      </div>
      <b className="os-attr__val">{value}</b>
      <div className="os-attr__ctl">
        <button type="button" className="os-step-btn" onClick={onDec} disabled={decDisabled} aria-label={`Diminuir ${label}`}>
          <span aria-hidden>−</span>
        </button>
        <button type="button" className="os-step-btn" onClick={onInc} disabled={incDisabled} aria-label={`Aumentar ${label}`}>
          <span aria-hidden>+</span>
        </button>
      </div>
    </div>
  );
}

// Título padrão dos passos da Ordem; fica aqui porque todos os passos já importam deste arquivo.
export function Intro({ kicker = "Dossiê do agente", title, text }: { kicker?: string; title: ReactNode; text: ReactNode }) {
  return <StepHeading kicker={kicker} title={title} lead={text} />;
}
