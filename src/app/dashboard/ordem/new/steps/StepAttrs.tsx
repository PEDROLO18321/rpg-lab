"use client";

import { useId } from "react";
import { Dices, Minus, Plus } from "lucide-react";
import { Button, Field, IconButton, Input } from "@/components/kit";
import { Block, Counter, StepIntro } from "@/components/creation/forge-ui";
import type { OrdemWizardData } from "../CharacterWizard";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type AttrKey } from "@/lib/ordem/data";
import { randomOrdemName } from "@/lib/ordem/names";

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
    if (delta < 0 && v === 1 && zeros >= 1) return; // só um atributo pode ir a 0
    onChange({ attrs: { ...attrs, [key]: v + delta } });
  }

  return (
    <div className="dfg-step">
      <StepIntro
        title="Quem é o seu agente?"
        lead="Dê um nome e distribua os atributos. Todos começam em 1 e você tem 4 pontos para gastar; baixar um atributo a 0 devolve 1 ponto, e nenhum passa de 3 na criação."
      />

      <Block title="Nome">
        <div className="of-name">
          <Field label="Nome do agente" htmlFor={nameId} className="of-name__field">
            <Input id={nameId} value={data.name} maxLength={60} placeholder="Ex.: Ulisses Beltrão" onChange={(e) => onChange({ name: e.target.value })} />
          </Field>
          <Button variant="secondary" icon={<Dices />} onClick={() => onChange({ name: randomOrdemName() })}>Sortear nome</Button>
        </div>
      </Block>

      <Block title="Atributos" aside={<Counter n={used} of={total} label="pontos" />} note="Atributo 0 é arriscado: os testes feitos com ele rolam 2d20 e ficam com o pior resultado.">
          <div className="of-pips" role="img" aria-label={`${used} de ${total} pontos gastos`}>
            {Array.from({ length: total }, (_, i) => <i key={i} data-on={i < used ? "" : undefined} />)}
          </div>

          <div className="of-attrs">
            {ATTR_KEYS.map((key) => {
              const v = attrs[key];
              const decOff = v <= 0 || (v === 1 && zeros >= 1);
              const incOff = v >= 3 || remaining <= 0;
              return (
                <div key={key} className="of-attr" data-zero={v === 0 ? "" : undefined}>
                  <span className="of-attr__abbr">{ATTR_ABBR[key]}</span>
                  <span className="of-attr__value k-num">{v}</span>
                  <span className="of-attr__name">{ATTR_LABEL[key]}</span>
                  <div className="k-row of-attr__ctl">
                    <IconButton label={`Diminuir ${ATTR_LABEL[key]}`} size="sm" disabled={decOff} onClick={() => setAttr(key, -1)}><Minus /></IconButton>
                    <IconButton label={`Aumentar ${ATTR_LABEL[key]}`} size="sm" disabled={incOff} onClick={() => setAttr(key, 1)}><Plus /></IconButton>
                  </div>
                </div>
              );
            })}
          </div>
      </Block>
    </div>
  );
}
