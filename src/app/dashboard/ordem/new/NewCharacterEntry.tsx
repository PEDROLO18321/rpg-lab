"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, FileDown, PencilRuler, Sparkles } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./ordem-forge.css";

type Mode = "choice" | "manual" | "auto" | "import";

const ROUTES: { id: Exclude<Mode, "choice">; icon: ReactNode; title: string; text: string; cta: string }[] = [
  {
    id: "manual",
    icon: <PencilRuler />,
    title: "Forjar à mão",
    text: "Você decide tudo, etapa por etapa: atributos, origem, classe, perícias, equipamento e conceito. O caminho certo para um agente com a sua cara.",
    cta: "Abrir a bancada",
  },
  {
    id: "auto",
    icon: <Sparkles />,
    title: "Sortear um agente",
    text: "Escolha o NEX e, se quiser, o nome e a classe. O resto é montado pelas regras do livro, e o agente chega pronto para a mesa.",
    cta: "Sortear agora",
  },
  {
    id: "import",
    icon: <FileDown />,
    title: "Trazer uma ficha",
    text: "Já baixou uma ficha de Ordem Paranormal daqui? Envie o arquivo .json e o agente volta inteiro, do jeito que estava.",
    cta: "Enviar arquivo",
  },
];

export function NewCharacterEntry() {
  const [mode, setMode] = useState<Mode>("choice");

  if (mode === "manual") return <CharacterWizard />;
  if (mode === "auto") return <AutoGenerateForm onBack={() => setMode("choice")} />;
  if (mode === "import")
    return (
      <ImportJsonForm
        systemLabel="Ordem Paranormal"
        expectedFormat="rpglab.ordem.v1"
        importUrl="/api/ordem/characters/import"
        redirectBase="/dashboard/ordem"
        system="ordem"
        onBack={() => setMode("choice")}
      />
    );

  return (
    <Page>
      <PageHead
        eyebrow="Forja · Ordem Paranormal"
        title={<>Como nasce o seu <span className="k-hl">agente</span>?</>}
        lead="Três portas para o mesmo destino: uma ficha pronta para investigar o que a realidade esconde. Escolha a sua."
      />
      <div className="of-modes k-stagger">
        {ROUTES.map((r, i) => (
          <button
            key={r.id}
            type="button"
            className="k-panel k-panel--pad k-panel--link of-mode"
            style={{ "--i": i } as React.CSSProperties}
            onClick={() => setMode(r.id)}
          >
            <span className="of-mode__icon" aria-hidden>{r.icon}</span>
            <span className="k-h2">{r.title}</span>
            <span className="k-text">{r.text}</span>
            <span className="of-mode__cta">{r.cta}<ArrowRight aria-hidden /></span>
          </button>
        ))}
      </div>
    </Page>
  );
}
