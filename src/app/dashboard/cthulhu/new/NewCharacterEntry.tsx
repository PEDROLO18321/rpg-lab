"use client";

import { useState } from "react";
import { FileUp, Hammer, Sparkles } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ForgeModes, type ForgeMode } from "@/components/creation/ForgeModes";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CthulhuWizard } from "./CthulhuWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./forja.css";

type Mode = "choice" | "manual" | "auto" | "import";

const WAYS: ForgeMode<Exclude<Mode, "choice">>[] = [
  {
    id: "manual",
    icon: <Hammer aria-hidden />,
    title: "Montar passo a passo",
    text: "Você rola as características, escolhe a ocupação, reparte os pontos de perícia e escreve o passado do investigador.",
    cta: "Abrir a Forja",
  },
  {
    id: "auto",
    icon: <Sparkles aria-hidden />,
    title: "Sortear um investigador",
    text: "Diga só o que quiser fixar (nome, ocupação, era). O resto sai dos dados, seguindo as regras do jogo.",
    cta: "Sortear agora",
  },
  {
    id: "import",
    icon: <FileUp aria-hidden />,
    title: "Trazer uma ficha pronta",
    text: "Tem um arquivo .json exportado por aqui? Envie e o investigador volta inteiro, com perícias e anotações.",
    cta: "Escolher arquivo",
  },
];

export function NewCharacterEntry() {
  const [mode, setMode] = useState<Mode>("choice");

  if (mode === "manual") return <CthulhuWizard />;
  if (mode === "auto") return <AutoGenerateForm onBack={() => setMode("choice")} />;
  if (mode === "import") {
    return (
      <ImportJsonForm
        systemLabel="Call of Cthulhu"
        expectedFormat="rpglab.cthulhu.v1"
        importUrl="/api/cthulhu/characters/import"
        redirectBase="/dashboard/cthulhu"
        system="cthulhu"
        onBack={() => setMode("choice")}
      />
    );
  }

  return (
    <Page width="wide">
      <PageHead
        eyebrow="Forja · Call of Cthulhu"
        title={<>Quem vai encarar o <span className="k-hl">desconhecido</span>?</>}
        lead="Escolha como nasce o seu investigador. Não há níveis aqui: ele sai da Forja pronto para a primeira cena."
      />
      <ForgeModes modes={WAYS} onPick={setMode} />
    </Page>
  );
}
