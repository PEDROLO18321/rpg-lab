"use client";

import { CreationChoice } from "@/components/dashboard/CreationChoice";
import { useState } from "react";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";


const ACCENT_LIGHT = "#d56c6c";

const MODES = [
  {
    id: "manual" as const,
    label: "Deixe-me Criar",
    subtitle: "Fluxo Completo",
    desc: "Construa seu herói do zero, com acesso total a todas as etapas: raça, classe, origem, atributos, magias, equipamento e descrição.",
    cta: "Começar do Zero",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/>
      </svg>
    ),
  },
  {
    id: "auto" as const,
    label: "Crie Para Mim",
    subtitle: "Geração Automática",
    desc: "Escolha o nível e (opcionalmente) o nome e a classe — o sistema gera um herói completo e válido, já progredido, seguindo as regras de Tormenta 20.",
    cta: "Gerar Automaticamente",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 3v4"/><path d="M3 5h4"/>
        <path d="M19 17v4"/><path d="M17 19h4"/>
        <path d="m13 3 2.5 6.5L22 12l-6.5 2.5L13 21l-2.5-6.5L4 12l6.5-2.5L13 3Z"/>
      </svg>
    ),
  },
  {
    id: "import" as const,
    label: "Importar JSON",
    subtitle: "Trazer de Fora",
    desc: "Já tem uma ficha de Tormenta 20 exportada deste site em outro lugar? Envie o arquivo .json e importe o herói completo.",
    cta: "Escolher Arquivo",
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>
      </svg>
    ),
  },
];

export function NewCharacterEntry() {
  const [mode, setMode] = useState<"choice" | "manual" | "auto" | "import">("choice");

  if (mode === "manual") return <CharacterWizard />;
  if (mode === "auto") return <AutoGenerateForm onBack={() => setMode("choice")} />;
  if (mode === "import")
    return (
      <ImportJsonForm
        systemLabel="Tormenta 20"
        expectedFormat="rpglab.tormenta.v1"
        importUrl="/api/tormenta/characters/import"
        redirectBase="/dashboard/tormenta"
        accent={ACCENT_LIGHT}
        onBack={() => setMode("choice")}
      />
    );

  return (
    <CreationChoice
      system="tormenta"
      eyebrow="Tormenta 20"
      title={<>Como você quer <span className="cr-hl">criar</span> seu herói?</>}
      modes={MODES}
      onPick={setMode}
    />
  );
}
