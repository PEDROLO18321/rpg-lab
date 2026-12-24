"use client";

import { useState } from "react";
import { FileDown, PencilRuler, Sparkles } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ForgeModes, type ForgeMode } from "@/components/creation/ForgeModes";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./ordem-forge.css";

type Mode = "choice" | "manual" | "auto" | "import";

const ROUTES: ForgeMode<Exclude<Mode, "choice">>[] = [
  {
    id: "manual",
    icon: <PencilRuler />,
    title: "Forjar à mão",
    text: "Você decide tudo, etapa por etapa: atributos, origem, classe, perícias, equipamento e conceito. O caminho certo para um agente com a sua cara.",
    cta: "Abrir a Forja",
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
    cta: "Escolher arquivo",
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
    <Page width="wide">
      <PageHead
        eyebrow="Forja · Ordem Paranormal"
        title={<>Como nasce o seu <span className="k-hl">agente</span>?</>}
        lead="Três portas para o mesmo destino: uma ficha pronta para investigar o que a realidade esconde. Escolha a sua."
      />
      <ForgeModes modes={ROUTES} onPick={setMode} />
    </Page>
  );
}
