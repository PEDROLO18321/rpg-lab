"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ForgeLoader } from "./ForgeLoader";
import type { ForgePhase } from "./forgePhases";
import "./creation.css";

// Tela "Crie para mim" dos seis sistemas: apresentação à esquerda, parâmetros
// à direita e, enquanto gera, a ficha sendo forjada por cima de tudo.
export function GenerateShell({
  system, eyebrow, lead, noun, cta, phases, loading, detail, error, onBack, onGenerate, children,
}: {
  system: PlaySystem;
  eyebrow: string;
  lead: string;
  noun: string;
  cta: string;
  phases: ForgePhase[];
  loading: boolean;
  detail?: string | null;
  error: string | null;
  onBack: () => void;
  onGenerate: () => void;
  children: ReactNode;
}) {
  return (
    <main id="conteudo" className="gen" style={systemVars(system)}>
      <div className="gen__art" aria-hidden>
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="100vw" className="gen__art-img" />
      </div>

      <div className="gen__wrap">
        <Button variant="ghost" size="sm" icon="arrowLeft" onClick={onBack} disabled={loading} className="gen__back">
          Voltar
        </Button>

        <div className="gen__grid">
          <section className="gen__intro">
            <p className="gen__eyebrow">{eyebrow} · Crie para mim</p>
            <h1 className="gen__title">Geração <span className="cr-hl">automática</span></h1>
            <p className="gen__lead">{lead}</p>

            <p className="gen__what-title">O gerador segue as regras, etapa por etapa</p>
            <ol className="gen__what">
              {phases.map((p, i) => (
                <li key={p.id}>
                  <span className="gen__what-n">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <strong>{p.title}</strong>
                    <small>{p.rule}</small>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <form
            className="gen__card"
            onSubmit={(e) => { e.preventDefault(); onGenerate(); }}
          >
            <div className="gen__card-head">
              <span className="gen__card-icon"><Icon name="sparkles" size={20} /></span>
              <span>
                <strong>Parâmetros</strong>
                <small>Campos opcionais em branco são sorteados.</small>
              </span>
            </div>

            <div className="gen__fields">{children}</div>

            {error && <p className="gen__error" role="alert"><Icon name="alert" size={16} />{error}</p>}

            <Button type="submit" size="lg" block icon="sparkles" loading={loading}>
              {cta}
            </Button>
          </form>
        </div>
      </div>

      {loading && <ForgeLoader system={system} noun={noun} phases={phases} detail={detail} />}
    </main>
  );
}
