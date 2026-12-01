"use client";

import { PATH_LABEL, type Path } from "@/lib/starwars/data";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Icon } from "@/components/ui/Icon";
import "./starwars-steps.css";

interface Props { pathId: Path | null; onChange: (p: Partial<WizardData>) => void }

const PATH_DESCRIPTIONS: Record<Path, string> = {
  luz: "Acredita em justiça, compaixão, equilíbrio e autocontrole. Coloca o bem coletivo acima dos próprios interesses.",
  neutro: "Segue suas próprias convicções, sem se prender aos ideais Jedi nem às ambições Sith. Age de forma pragmática.",
  sombrio: "Movido por ambição, paixão, medo ou desejo de poder. Busca seus objetivos a qualquer custo.",
};

// Cor semântica de cada Caminho (luz/neutro/sombrio), não do sistema.
const PATH_COLOR: Record<Path, string> = { luz: "#8fc4f5", neutro: "#c9941f", sombrio: "#e0524c" };

export function StepPath({ pathId, onChange }: Props) {
  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 6 de 8" title="Caminho" lead="O Caminho representa sua filosofia e relação com a Força — não define se você é sensível a ela. Qualquer classe pode seguir qualquer Caminho." />

      <div className="wz-grid" style={{ "--wz-min": "220px" } as React.CSSProperties}>
        {(Object.keys(PATH_LABEL) as Path[]).map((p) => (
          <button key={p} type="button" className="wz-choice sw-path" aria-pressed={pathId === p} onClick={() => onChange({ pathId: p })}
            style={{ "--sw-path": PATH_COLOR[p] } as React.CSSProperties}>
            <span className="wz-choice__check"><Icon name="check" size={16} /></span>
            <span className="sw-path__bar" />
            <span className="wz-choice__title">{PATH_LABEL[p]}</span>
            <span className="wz-choice__desc">{PATH_DESCRIPTIONS[p]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
