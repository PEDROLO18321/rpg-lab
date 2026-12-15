"use client";

import { Moon, Scale, Sun } from "lucide-react";
import { PATH_LABEL, type Path } from "@/lib/starwars/data";
import { Pick } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

interface Props { pathId: Path | null; onChange: (p: Partial<WizardData>) => void }

const PATH_TEXT: Record<Path, string> = {
  luz: "Acredita em justiça, compaixão, equilíbrio e autocontrole. Põe o bem coletivo acima dos próprios interesses.",
  neutro: "Segue as próprias convicções, sem se prender aos ideais Jedi nem às ambições Sith. Age com pragmatismo.",
  sombrio: "Movido por ambição, paixão, medo ou sede de poder. Busca o que quer, custe o que custar.",
};

const PATH_ICON: Record<Path, React.ReactNode> = { luz: <Sun />, neutro: <Scale />, sombrio: <Moon /> };

const PATHS = Object.keys(PATH_LABEL) as Path[];

export function StepPath({ pathId, onChange }: Props) {
  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop
        step="Etapa 6 de 8"
        title="Que lado da Força guia você?"
        lead="O Caminho é a sua filosofia, não o seu talento: ele não diz se você é sensível à Força. Qualquer classe pode seguir qualquer Caminho."
      />
      <div className="k-grid k-stagger" style={{ "--k-min": "240px" } as React.CSSProperties}>
        {PATHS.map((p, i) => (
          <Pick key={p} selected={pathId === p} className="swf-opt swf-opt--big" style={{ "--i": i } as React.CSSProperties} onClick={() => onChange({ pathId: p })}>
            <span className="swf-mode__icon" aria-hidden>{PATH_ICON[p]}</span>
            <span className="swf-opt__name">{PATH_LABEL[p]}</span>
            <span className="swf-opt__meta">{PATH_TEXT[p]}</span>
          </Pick>
        ))}
      </div>
    </div>
  );
}
