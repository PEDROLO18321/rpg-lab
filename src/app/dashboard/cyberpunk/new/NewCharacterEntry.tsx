"use client";

import { useState } from "react";
import { Hammer, FileUp, Dices } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ForgeModes, type ForgeMode } from "@/components/creation/ForgeModes";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./forge.css";

type Mode = "choice" | "manual" | "auto" | "import";

const MODES: ForgeMode<Exclude<Mode, "choice">>[] = [
  {
    id: "manual", title: "Forjar passo a passo", cta: "Abrir a Forja", icon: <Hammer />,
    text: "Você decide tudo: papel, atributos (três métodos), perícias, passado e cada peça de equipamento e ciberware.",
  },
  {
    id: "auto", title: "Sortear um edgerunner", cta: "Sortear agora", icon: <Dices />,
    text: "Escolha o papel e o método de atributos, ou deixe tudo ao acaso. A ficha sai pronta, com kit e passado, e você ajusta depois.",
  },
  {
    id: "import", title: "Trazer uma ficha pronta", cta: "Escolher arquivo", icon: <FileUp />,
    text: "Tem um arquivo .json de Cyberpunk RED exportado daqui? Envie e o personagem volta inteiro.",
  },
];

export function NewCharacterEntry() {
  const [mode, setMode] = useState<Mode>("choice");

  if (mode === "manual") return <CharacterWizard />;
  if (mode === "auto") return <AutoGenerateForm onBack={() => setMode("choice")} />;
  if (mode === "import")
    return (
      <ImportJsonForm
        systemLabel="Cyberpunk RED"
        expectedFormat="rpglab.cyberpunk.v1"
        importUrl="/api/cyberpunk/characters/import"
        redirectBase="/dashboard/cyberpunk"
        system="cyberpunk"
        onBack={() => setMode("choice")}
      />
    );

  return (
    <Page width="wide">
      <PageHead
        eyebrow="Forja · Cyberpunk RED"
        title={<>Quem vai pras <span className="k-hl">ruas</span> hoje?</>}
        lead="Três jeitos de chegar a um edgerunner jogável. Escolha o que cabe no seu tempo."
      />
      <ForgeModes modes={MODES} onPick={setMode} />
    </Page>
  );
}
