"use client";

import { useState } from "react";
import { FileUp, Hammer, Wand2 } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ForgeModes, type ForgeMode } from "@/components/creation/ForgeModes";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./forja.css";

type Modo = "escolha" | "manual" | "auto" | "import";

const CAMINHOS: ForgeMode<Exclude<Modo, "escolha">>[] = [
  {
    id: "manual",
    title: "Forjar passo a passo",
    text: "Nove etapas guiadas: nome e raça, classe, divindade, origem, atributos, magias, mochila e história. Você decide cada detalhe.",
    cta: "Abrir a Forja",
    icon: <Hammer />,
  },
  {
    id: "auto",
    title: "Sortear um herói",
    text: "Diga o nível e, se quiser, o nome e a classe. O gerador monta uma ficha válida e já a sobe até o nível pedido.",
    cta: "Sortear agora",
    icon: <Wand2 />,
  },
  {
    id: "import",
    title: "Trazer uma ficha",
    text: "Tem um arquivo .json exportado por aqui? Envie e o herói volta inteiro, com tudo o que estava salvo.",
    cta: "Escolher arquivo",
    icon: <FileUp />,
  },
];

export function NewCharacterEntry() {
  const [modo, setModo] = useState<Modo>("escolha");

  if (modo === "manual") return <CharacterWizard />;
  if (modo === "auto") return <AutoGenerateForm onBack={() => setModo("escolha")} />;
  if (modo === "import") {
    return (
      <ImportJsonForm
        systemLabel="Fantasia Épica"
        expectedFormat="rpglab.tormenta.v1"
        importUrl="/api/tormenta/characters/import"
        redirectBase="/dashboard/tormenta"
        system="tormenta"
        onBack={() => setModo("escolha")}
      />
    );
  }

  return (
    <Page width="wide">
      <PageHead
        eyebrow="Forja · Fantasia Épica"
        title={<>Como nasce o seu <span className="k-hl">herói</span>?</>}
        lead="Escolha um caminho. Em qualquer um deles a ficha sai pronta para jogar."
      />
      <ForgeModes modes={CAMINHOS} onPick={setModo} />
    </Page>
  );
}
