"use client";

import { useState } from "react";
import { ArrowRight, FileUp, PencilLine, Sparkles } from "lucide-react";
import { Page, PageHead, Pick } from "@/components/kit";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CthulhuWizard } from "./CthulhuWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./forja.css";

type Mode = "choice" | "manual" | "auto" | "import";

const WAYS = [
  {
    id: "manual" as const,
    icon: <PencilLine aria-hidden />,
    title: "Montar passo a passo",
    text: "Você rola as características, escolhe a ocupação, reparte os pontos de perícia e escreve o passado do investigador.",
    go: "Abrir a Forja",
  },
  {
    id: "auto" as const,
    icon: <Sparkles aria-hidden />,
    title: "Sortear um investigador",
    text: "Diga só o que quiser fixar (nome, ocupação, era). O resto sai dos dados, seguindo as regras do jogo.",
    go: "Sortear agora",
  },
  {
    id: "import" as const,
    icon: <FileUp aria-hidden />,
    title: "Trazer uma ficha pronta",
    text: "Tem um arquivo .json exportado por aqui? Envie e o investigador volta inteiro, com perícias e anotações.",
    go: "Escolher arquivo",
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
    <Page width="normal">
      <PageHead
        eyebrow="Forja · Call of Cthulhu"
        title={<>Quem vai encarar o <span className="k-hl">desconhecido</span>?</>}
        lead="Escolha como nasce o seu investigador. Não há níveis aqui: ele sai da Forja pronto para a primeira cena."
      />
      <div className="cf-choice k-stagger">
        {WAYS.map((w, i) => (
          <Pick key={w.id} selected={false} aria-pressed={undefined} style={{ "--i": i } as React.CSSProperties} onClick={() => setMode(w.id)}>
            <span className="cf-choice__icon">{w.icon}</span>
            <span className="k-h3">{w.title}</span>
            <span className="k-text">{w.text}</span>
            <span className="cf-choice__go">{w.go}<ArrowRight aria-hidden /></span>
          </Pick>
        ))}
      </div>
    </Page>
  );
}
