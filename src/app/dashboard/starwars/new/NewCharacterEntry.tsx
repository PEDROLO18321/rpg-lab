"use client";

import { useState } from "react";
import { FileUp, Hammer, Sparkles } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ForgeModes, type ForgeMode } from "@/components/creation/ForgeModes";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./forge.css";

type Mode = "choice" | "manual" | "auto" | "import";

const MODES: ForgeMode<Exclude<Mode, "choice">>[] = [
  {
    id: "manual",
    title: "Forjar passo a passo",
    text: "Oito etapas: espécie, planeta, classe, atributos, perícias, Caminho, história e revisão. Você decide cada detalhe.",
    cta: "Abrir a Forja",
    icon: <Hammer />,
  },
  {
    id: "auto",
    title: "Sortear um personagem",
    text: "Diga o nível e, se quiser, o nome e a classe. O gerador monta um personagem válido e já o leva até o nível pedido.",
    cta: "Sortear agora",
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
    <Page width="wide">
      <PageHead
        eyebrow="Forja · Star Wars: Além da Fronteira"
        title={<>Quem vai cruzar a <span className="k-hl">Fronteira</span>?</>}
        lead="Escolha como quer chegar à ficha. Em qualquer caminho você pode ajustar tudo depois."
      />
      <ForgeModes modes={MODES} onPick={setMode} />
    </Page>
  );
}
