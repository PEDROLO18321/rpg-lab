"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, FileUp, Hammer, Wand2 } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "./forja.css";

type Modo = "escolha" | "manual" | "auto" | "import";

const CAMINHOS: { id: Exclude<Modo, "escolha">; titulo: string; texto: string; cta: string; icone: ReactNode }[] = [
  {
    id: "manual",
    titulo: "Forjar passo a passo",
    texto: "Nove etapas guiadas: nome e raça, classe, divindade, origem, atributos, magias, mochila e história. Você decide cada detalhe.",
    cta: "Começar a Forja",
    icone: <Hammer />,
  },
  {
    id: "auto",
    titulo: "Sortear um herói",
    texto: "Diga o nível e, se quiser, o nome e a classe. O gerador monta uma ficha válida e já a sobe até o nível pedido.",
    cta: "Sortear herói",
    icone: <Wand2 />,
  },
  {
    id: "import",
    titulo: "Trazer uma ficha",
    texto: "Tem um arquivo .json exportado por aqui? Envie e o herói volta inteiro, com tudo o que estava salvo.",
    cta: "Escolher arquivo",
    icone: <FileUp />,
  },
];

export function NewCharacterEntry() {
  const [modo, setModo] = useState<Modo>("escolha");

  if (modo === "manual") return <CharacterWizard />;
  if (modo === "auto") return <AutoGenerateForm onBack={() => setModo("escolha")} />;
  if (modo === "import") {
    return (
      <ImportJsonForm
        systemLabel="Tormenta 20"
        expectedFormat="rpglab.tormenta.v1"
        importUrl="/api/tormenta/characters/import"
        redirectBase="/dashboard/tormenta"
        system="tormenta"
        onBack={() => setModo("escolha")}
      />
    );
  }

  return (
    <Page>
      <PageHead
        eyebrow="Forja · Tormenta 20"
        title={<>Como nasce o seu <span className="k-hl">herói</span>?</>}
        lead="Escolha um caminho. Em qualquer um deles a ficha sai pelas regras do Jogo do Ano."
      />
      <div className="tf-modes k-stagger">
        {CAMINHOS.map((c, i) => (
          <button
            key={c.id}
            type="button"
            className="k-panel k-panel--pad k-panel--link tf-mode"
            style={{ "--i": i } as CSSProperties}
            onClick={() => setModo(c.id)}
          >
            <span className="tf-mode__ico" aria-hidden>{c.icone}</span>
            <h2 className="k-h2">{c.titulo}</h2>
            <p className="k-text">{c.texto}</p>
            <span className="tf-mode__cta">{c.cta}<ArrowRight aria-hidden /></span>
          </button>
        ))}
      </div>
    </Page>
  );
}
