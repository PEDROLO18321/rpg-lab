"use client";

import { Sessions } from "@/components/mesa/Sessions";
import { StoryForm, type StoryField } from "@/components/mesa/StoryForm";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";
import type { CthulhuStory } from "@/lib/cthulhu/cthulhuCampaignClient";

const EMPTY: CthulhuStory = { objective: "", hook: "", generalHistory: "", currentArc: "", mainCult: "" };
const FIELDS: StoryField<CthulhuStory>[] = [
  { key: "objective", label: "O que os investigadores buscam", placeholder: "Descobrir ou impedir o quê?", rows: 3 },
  { key: "hook", label: "Como a história começa", placeholder: "Um contrato, um desaparecimento, uma carta…", rows: 3 },
  { key: "mainCult", label: "Culto ou entidade central", placeholder: "Quem move as coisas, o que quer, quem são os membros-chave.", rows: 3 },
  { key: "currentArc", label: "Arco atual", placeholder: "O que está acontecendo agora na história?", rows: 3 },
  { key: "generalHistory", label: "História de fundo", placeholder: "Passado do local, contexto do Mythos, segredos que ninguém sabe ainda.", rows: 6, wide: true },
];

export function CthulhuScenario({ api }: { api: CthulhuApi }) {
  return (
    <StoryForm api={api} empty={EMPTY} fields={FIELDS} title="Cenário" lead="A base da sua história. Cada campo grava ao sair dele.">
      <Sessions api={api} who="os investigadores" />
    </StoryForm>
  );
}
