"use client";

import { Moon, Scale, Sun, type LucideIcon } from "lucide-react";
import { PATH_LABEL, type Path } from "@/lib/starwars/data";
import { Pick } from "@/components/kit";
import { StepIntro } from "@/components/creation/forge-ui";
import type { StepProps } from "../wizardModel";

const PATHS: { id: Path; icon: LucideIcon; text: string }[] = [
  { id: "luz", icon: Sun, text: "Acredita em justiça, compaixão, equilíbrio e autocontrole. Põe o bem coletivo acima dos próprios interesses." },
  { id: "neutro", icon: Scale, text: "Segue as próprias convicções, sem se prender aos ideais Jedi nem às ambições Sith. Age com pragmatismo." },
  { id: "sombrio", icon: Moon, text: "Movido por ambição, paixão, medo ou sede de poder. Busca o que quer, custe o que custar." },
];

export function StepPath({ data, onChange }: StepProps) {
  return (
    <div className="dfg-step">
      <StepIntro title="Que lado da Força guia você?" lead="O Caminho é a sua filosofia, não o seu talento. Qualquer classe pode seguir qualquer um." />
      <div className="k-stack">
        {PATHS.map(({ id, icon: Icon, text }) => (
          <Pick key={id} selected={data.pathId === id} onClick={() => onChange({ pathId: id })} className="dfg-opt">
            <span className="dfg-opt__icon" aria-hidden><Icon /></span>
            <span className="dfg-opt__name">{PATH_LABEL[id]}</span>
            <span className="k-text">{text}</span>
          </Pick>
        ))}
      </div>
    </div>
  );
}
