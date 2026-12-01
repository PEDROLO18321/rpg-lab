"use client";

import { useId } from "react";
import dynamic from "next/dynamic";
import type { OrdemWizardData } from "../CharacterWizard";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type AttrKey } from "@/lib/ordem/data";
import { randomOrdemName } from "@/lib/ordem/names";
import { StepHeading } from "@/components/creation/WizardShell";
import "./ordem-steps.css";

const Dice3D = dynamic(() => import("@/components/three/Dice3D"), { ssr: false });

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
  const remaining = 4 + zeros - used;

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
        title="Identidade & Atributos"
        text="Dê um nome ao seu agente e distribua os atributos. Cada um começa em 1; você tem 4 pontos. Pode reduzir um atributo a 0 para ganhar +1 ponto. Máximo inicial: 3."
      />

      {/* Nome */}
      <div>
        <label htmlFor={nameId} className="wz-label">
          Nome do agente
        </label>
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
            className="wz-chip"
            onClick={() => onChange({ name: randomOrdemName() })}
            title="Gerar nome aleatório"
            style={{ minHeight: 44, flexShrink: 0 }}
          >
            Aleatório
          </button>
        </div>
      </div>

      {/* Pontos restantes */}
      <div className="wz-card os-points" data-done={remaining === 0 ? "" : undefined}>
        <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Pontos restantes</span>
        <span className="os-points__v">{remaining}</span>
      </div>

      {/* Atributos */}
      <div className="wz-grid" style={{ "--wz-min": "150px" } as React.CSSProperties}>
        {ATTR_KEYS.map((key) => (
          <div key={key} className="os-attr" data-zero={attrs[key] === 0 ? "" : undefined}>
            <div>
              <p className="os-attr__name">{ATTR_LABEL[key]}</p>
              <p className="os-attr__abbr">{ATTR_ABBR[key]}</p>
            </div>

            <div className="os-attr__ctl">
              <StepBtn label="−" onClick={() => setAttr(key, -1)} disabled={attrs[key] <= 0 || (attrs[key] === 1 && zeros >= 1)} />
              <span className="os-attr__val">{attrs[key]}</span>
              <StepBtn label="+" onClick={() => setAttr(key, 1)} disabled={attrs[key] >= 3 || remaining <= 0} />
            </div>

            {/* Dado 3D branco girando */}
            <div className="os-attr__die">
              <Dice3D sides={20} size={40} color="#ffffff" edgeColor="#ffffff" emissive="#2a2a30" />
            </div>
          </div>
        ))}
      </div>

      <p className="os-note">
        Atributo 0 é arriscado: testes baseados nele rolam 2d20 e usam o pior resultado.
      </p>
    </div>
  );
}

function StepBtn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button type="button" className="os-step-btn" onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}

// Título padrão dos passos da Ordem; fica aqui porque todos os passos já importam deste arquivo.
export function Intro({ title, text }: { title: string; text: string }) {
  return <StepHeading kicker="Dossiê do agente" title={title} lead={text} />;
}
