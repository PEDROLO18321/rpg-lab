"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, FileUp, Hammer, Sparkles } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./forge.css";

type Mode = "choice" | "manual" | "auto" | "import";

const MODES: { id: Exclude<Mode, "choice">; title: string; text: string; cta: string; icon: ReactNode }[] = [
  {
    id: "manual",
    title: "Forjar passo a passo",
    text: "Oito etapas: espécie, planeta, classe, atributos, perícias, Caminho, história e revisão. Você decide cada detalhe.",
    cta: "Começar a forja",
    icon: <Hammer />,
  },
  {
    id: "auto",
    title: "Sortear um personagem",
    text: "Diga o nível e, se quiser, o nome e a classe. O gerador monta um personagem válido e já o leva até o nível pedido.",
    cta: "Gerar agora",
    icon: <Sparkles />,
  },
  {
    id: "import",
    title: "Trazer uma ficha pronta",
    text: "Tem um arquivo .json exportado daqui? Envie e o personagem volta inteiro para a sua lista.",
    cta: "Escolher arquivo",
    icon: <FileUp />,
  },
];

export function NewCharacterEntry() {
  const [mode, setMode] = useState<Mode>("choice");

  if (mode === "manual") return <CharacterWizard />;
  if (mode === "auto") return <AutoGenerateForm onBack={() => setMode("choice")} />;
  if (mode === "import") {
    return (
      <ImportJsonForm
        systemLabel="Star Wars"
        expectedFormat="rpglab.starwars.v1"
        importUrl="/api/starwars/characters/import"
        redirectBase="/dashboard/starwars"
        system="starwars"
        onBack={() => setMode("choice")}
      />
    );
  }

  return (
    <Page>
      <PageHead
        eyebrow="Forja · Star Wars: Além da Fronteira"
        title="Novo personagem"
        lead="Escolha como quer chegar à ficha. Em qualquer caminho você pode ajustar tudo depois."
      />
      <div className="k-grid k-grid--fit k-stagger" style={{ "--k-min": "260px" } as React.CSSProperties}>
        {MODES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            className="k-panel k-panel--pad k-panel--link swf-mode"
            style={{ "--i": i } as React.CSSProperties}
            onClick={() => setMode(m.id)}
          >
            <span className="swf-mode__icon" aria-hidden>{m.icon}</span>
            <h2 className="k-h2">{m.title}</h2>
            <p className="k-text">{m.text}</p>
            <span className="swf-mode__go">{m.cta}<ArrowRight aria-hidden /></span>
          </button>
        ))}
      </div>
    </Page>
  );
}
