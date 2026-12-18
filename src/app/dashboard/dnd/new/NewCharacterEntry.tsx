"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, Hammer, Wand2, FileUp } from "lucide-react";
import { Badge, Page, PageHead } from "@/components/kit";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { useDndEdition } from "@/lib/dnd/edition";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";
import "@/components/creation/forge-ui.css";

type Mode = "choice" | "manual" | "auto" | "import";

const WAYS: { id: Exclude<Mode, "choice">; icon: ReactNode; tag: string; title: string; text: string; cta: string }[] = [
  {
    id: "manual",
    icon: <Hammer aria-hidden />,
    tag: "Passo a passo",
    title: "Forjar do zero",
    text: "Oito etapas guiadas: raça, classe, antecedente, atributos, descrição, equipamento e magias. Você decide cada detalhe e revisa tudo antes de criar.",
    cta: "Abrir a Forja",
  },
  {
    id: "auto",
    icon: <Wand2 aria-hidden />,
    tag: "Em segundos",
    title: "Sortear um personagem",
    text: "Diga o nível e, se quiser, o nome e a classe. O gerador devolve uma ficha completa e válida, já evoluída até o nível pedido.",
    cta: "Sortear agora",
  },
  {
    id: "import",
    icon: <FileUp aria-hidden />,
    tag: "Arquivo .json",
    title: "Trazer uma ficha pronta",
    text: "Já baixou um personagem da 5ª Edição por aqui? Envie o arquivo e ele volta inteiro para a sua lista.",
    cta: "Escolher arquivo",
  },
];

export function NewCharacterEntry() {
  const [mode, setMode] = useState<Mode>("choice");
  const edition = useDndEdition();

  if (mode === "manual") return <CharacterWizard />;
  if (mode === "auto") return <AutoGenerateForm onBack={() => setMode("choice")} />;
  if (mode === "import")
    return (
      <ImportJsonForm
        systemLabel={edition.name}
        expectedFormat="rpglab.dnd.v1"
        importUrl={`/api/dnd/characters/import?system=${edition.id}`}
        redirectBase={edition.base}
        system="dnd"
        onBack={() => setMode("choice")}
      />
    );

  return (
    <Page>
      <PageHead
        eyebrow={`Forja · ${edition.name}`}
        title={<>Quem vai entrar na <span className="k-hl">aventura</span>?</>}
        lead="Escolha como o personagem nasce. Em qualquer caminho, a ficha final segue as regras do sistema."
      />
      <div className="k-grid k-grid--fit k-stagger" style={{ "--k-min": "280px" } as React.CSSProperties}>
        {WAYS.map((w, i) => (
          <button
            key={w.id}
            type="button"
            className="k-panel k-panel--pad k-panel--link dfg-way"
            style={{ "--i": i } as React.CSSProperties}
            onClick={() => setMode(w.id)}
          >
            <span className="dfg-way__icon">{w.icon}</span>
            <Badge tone="accent">{w.tag}</Badge>
            <span className="k-h2">{w.title}</span>
            <span className="k-text">{w.text}</span>
            <span className="dfg-way__cta">{w.cta}<ArrowRight aria-hidden /></span>
          </button>
        ))}
      </div>
    </Page>
  );
}
