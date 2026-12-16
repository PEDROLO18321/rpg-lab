"use client";

import type { ReactNode } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { Button, Note, Page, Panel } from "@/components/kit";
import { ForgeLoader } from "./ForgeLoader";
import type { ForgePhase } from "./forgePhases";
import type { ForgeRun } from "./useForge";
import "./forge.css";

// Forja automática dos seis sistemas: à esquerda, o que o gerador faz em cada
// etapa; à direita, os ajustes do sorteio. Enquanto gera, a espera cobre a tela.
export function GenerateShell({
  system, eyebrow, lead, noun, cta, phases, run, error, onBack, onGenerate, children,
}: {
  system: PlaySystem;
  eyebrow: string;
  lead: string;
  noun: string;
  cta: string;
  phases: ForgePhase[];
  run: ForgeRun | null;
  error: string | null;
  onBack: () => void;
  onGenerate: () => void;
  children: ReactNode;
}) {
  const loading = run !== null;
  return (
    <Page className="fg-gen" style={systemVars(system)}>
      <div>
        <Button variant="ghost" size="sm" icon={<ArrowLeft />} onClick={onBack} disabled={loading}>
          Voltar à escolha
        </Button>
      </div>

      <header className="fg-intro">
        <span className="k-eyebrow">{eyebrow} · Forja automática</span>
        <h1 className="k-h1">Deixe a Forja <span className="k-hl">sortear</span></h1>
        <p className="k-lead">{lead}</p>
      </header>

      <div className="k-split fg-gen__split">
        <Panel title={`Como o ${noun} é montado`} eyebrow="Passo a passo" as="section">
          <ol className="fg-gen__phases">
            {phases.map((p, i) => (
              <li key={p.id}>
                <span className="fg-gen__n">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <strong>{p.title}</strong>
                  <small>{p.rule}</small>
                </span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel
          as="div"
          tone="glow"
          title="Ajustes do sorteio"
          className="fg-gen__form"
        >
          <form onSubmit={(e) => { e.preventDefault(); onGenerate(); }}>
            <p className="k-small">Deixe em branco o que quiser que seja sorteado.</p>
            <div className="fg-gen__fields">{children}</div>
            {error && <div style={{ marginBottom: "var(--sp-4)" }}><Note tone="bad">{error}</Note></div>}
            <Button type="submit" variant="primary" size="lg" block icon={<Sparkles />} disabled={loading} aria-busy={loading || undefined}>
              {cta}
            </Button>
          </form>
        </Panel>
      </div>

      {run && <ForgeLoader system={system} noun={noun} phases={phases} run={run} />}
    </Page>
  );
}
