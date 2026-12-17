"use client";

import { Sessions } from "@/components/mesa/Sessions";
import { StoryForm, type StoryField } from "@/components/mesa/StoryForm";
import { Chip, Note } from "@/components/kit";
import { MEMBRANA_STATES, type OrdemStory } from "@/lib/ordem/ordemCampaignClient";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

const EMPTY: OrdemStory = { objective: "", hook: "", generalHistory: "", currentArc: "", mainThreat: "", membrana: "danificada" };
const FIELDS: StoryField<OrdemStory>[] = [
  { key: "objective", label: "Objetivo dos agentes", placeholder: "O que precisam descobrir ou impedir?", rows: 3 },
  { key: "hook", label: "Como a Ordem envolve os agentes", placeholder: "Um chamado, um corpo, uma denúncia…", rows: 3 },
  { key: "mainThreat", label: "Ameaça principal", placeholder: "Entidade, culto ou fenômeno central; elemento e objetivos.", rows: 3 },
  { key: "currentArc", label: "Arco atual", placeholder: "O que está acontecendo agora?", rows: 3 },
  { key: "generalHistory", label: "História de fundo", placeholder: "Contexto, passado do local, segredos que os agentes ainda não sabem.", rows: 6, wide: true },
];

export function OrdemScenario({ api }: { api: OperacaoApi }) {
  return (
    <StoryForm api={api} empty={EMPTY} fields={FIELDS} title="Cena e Membrana"
      lead="A base da operação e o estado da Membrana, a barreira entre a realidade e o Outro Lado."
      extra={({ draft, set, commit }) => {
        const cur = MEMBRANA_STATES.find((m) => m.id === draft.membrana) ?? MEMBRANA_STATES[2];
        return (
          <div className="k-stack">
            <span className="k-eyebrow">Estado da Membrana</span>
            <div className="mesa-trail" role="group" aria-label="Estado da Membrana">
              {MEMBRANA_STATES.map((m) => (
                <Chip key={m.id} on={draft.membrana === m.id} onClick={() => { set({ membrana: m.id }); commit({ membrana: m.id }); }}>{m.label}</Chip>
              ))}
            </div>
            <Note>{cur.effect}</Note>
          </div>
        );
      }}>
      <Sessions api={api} who="os agentes" />
    </StoryForm>
  );
}
