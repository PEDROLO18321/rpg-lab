"use client";

import { useState } from "react";
import { Hammer, Wand2, FileUp } from "lucide-react";
import { Page, PageHead } from "@/components/kit";
import { ForgeModes, type ForgeMode } from "@/components/creation/ForgeModes";
import { ImportJsonForm } from "@/components/dashboard/ImportJsonForm";
import { useDndEdition } from "@/lib/dnd/edition";
import { CharacterWizard } from "./CharacterWizard";
import { AutoGenerateForm } from "./AutoGenerateForm";

type Mode = "choice" | "manual" | "auto" | "import";

const WAYS: ForgeMode<Exclude<Mode, "choice">>[] = [
  {
    id: "manual",
    icon: <Hammer aria-hidden />,
    title: "Forjar do zero",
    text: "Oito etapas guiadas: raça, classe, antecedente, atributos, descrição, equipamento e magias. Você decide cada detalhe e revisa tudo antes de criar.",
    cta: "Abrir a Forja",
  },
  {
    id: "auto",
    icon: <Wand2 aria-hidden />,
    title: "Sortear um personagem",
    text: "Diga o nível e, se quiser, o nome e a classe. O gerador devolve uma ficha completa e válida, já evoluída até o nível pedido.",
    cta: "Sortear agora",
  },
  {
    id: "import",
    icon: <FileUp aria-hidden />,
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
    <Page width="wide">
      <PageHead
        eyebrow={`Forja · ${edition.name}`}
        title={<>Quem vai entrar na <span className="k-hl">aventura</span>?</>}
        lead="Escolha como o personagem nasce. Em qualquer caminho, a ficha final segue as regras do sistema."
      />
      <ForgeModes modes={WAYS} onPick={setMode} />
    </Page>
  );
}
