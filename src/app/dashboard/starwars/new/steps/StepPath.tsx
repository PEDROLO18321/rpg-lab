"use client";

import { useRef } from "react";
import { PATH_LABEL, type Path } from "@/lib/starwars/data";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { PATH_GLYPH } from "./glyphs";
import "./starwars-steps.css";

interface Props { pathId: Path | null; onChange: (p: Partial<WizardData>) => void }

const PATH_DESCRIPTIONS: Record<Path, string> = {
  luz: "Acredita em justiça, compaixão, equilíbrio e autocontrole. Coloca o bem coletivo acima dos próprios interesses.",
  neutro: "Segue suas próprias convicções, sem se prender aos ideais Jedi nem às ambições Sith. Age de forma pragmática.",
  sombrio: "Movido por ambição, paixão, medo ou desejo de poder. Busca seus objetivos a qualquer custo.",
};

const PATHS = Object.keys(PATH_LABEL) as Path[];

export function StepPath({ pathId, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);

  function pick(p: Path) {
    if (pathId === p) return;
    onChange({ pathId: p });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 6 · Caminho"
        title={<>Escolha o <em>Caminho</em> do seu personagem</>}
        lead="O Caminho representa sua filosofia e relação com a Força — não define se você é sensível a ela. Qualquer classe pode seguir qualquer Caminho."
      />

      <Codex
        label="Caminhos"
        count={PATHS.length}
        options={PATHS.map((p) => (
          <CodexOption key={p} glyph={PATH_GLYPH[p]} name={PATH_LABEL[p]} selected={pathId === p} onSelect={() => pick(p)} />
        ))}
      >
        {pathId ? (
          <article key={pathId} ref={pageRef} className="cx-page sw-path" data-path={pathId} aria-label={PATH_LABEL[pathId]}>
            <CodexHero
              emblem={<Glyph name={PATH_GLYPH[pathId]} size={76} on />}
              kicker="Caminho"
              name={PATH_LABEL[pathId]}
              desc={PATH_DESCRIPTIONS[pathId]}
            />
            <div className="cx-body">
              <CodexSection title="Sobre o Caminho">
                <p className="sw-text">
                  O Caminho representa sua filosofia e relação com a Força. Ele não define se você é sensível a ela:
                  qualquer classe pode seguir qualquer Caminho.
                </p>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="scale" title="Escolha um Caminho">
            <p>
              Luz, Neutro ou Sombrio: a filosofia que guia o personagem. Escolha um dos {PATHS.length} ao lado para ler mais.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
