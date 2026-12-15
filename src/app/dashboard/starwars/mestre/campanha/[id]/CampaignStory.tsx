"use client";

import { useId, useState } from "react";
import { BookOpen, Plus, ScrollText, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, Input, Panel, Textarea } from "@/components/kit";
import type { StarWarsApi } from "@/lib/starwars/useStarWarsCampaign";
import type { StarWarsStory, StarWarsGameSession } from "@/lib/starwars/starwarsCampaignClient";
import { Fold, ToolHead } from "./mesa-parts";

const EMPTY_STORY: StarWarsStory = { objective: "", purpose: "", generalHistory: "", currentArc: "", mainVillain: "" };

export function CampaignStory({ api }: { api: StarWarsApi }) {
  const story = api.campaign.story ?? EMPTY_STORY;
  const sessions = api.campaign.sessions;
  const uid = useId();
  const [draft, setDraft] = useState<StarWarsStory>(story);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const setField = (p: Partial<StarWarsStory>) => setDraft((d) => ({ ...d, ...p }));
  const commit = (p: Partial<StarWarsStory>) => api.patch({ story: p });

  async function addSession() {
    const number = sessions.length + 1;
    const s = await api.addChild<StarWarsGameSession>("sessions", { number, name: `Sessão ${number}` });
    setExpandedId(s.id);
  }

  return (
    <div className="swm-tool">
      <ToolHead
        icon={<BookOpen />}
        title="História"
        lead="O pano de fundo da campanha e o diário de cada sessão. Os textos são salvos quando você sai do campo."
      />

      <Panel title="A campanha em poucas linhas" tone="glow">
        <div className="swm-form2">
          <Field label="O que o grupo quer alcançar" htmlFor={`${uid}-o`}>
            <Textarea id={`${uid}-o`} rows={3} value={draft.objective} onChange={(e) => setField({ objective: e.target.value })} onBlur={(e) => commit({ objective: e.target.value })} />
          </Field>
          <Field label="Tema" htmlFor={`${uid}-p`} hint="Exploração, redenção, sobrevivência…">
            <Textarea id={`${uid}-p`} rows={3} value={draft.purpose} onChange={(e) => setField({ purpose: e.target.value })} onBlur={(e) => commit({ purpose: e.target.value })} />
          </Field>
          <Field label="Quem ou o que ameaça" htmlFor={`${uid}-v`}>
            <Textarea id={`${uid}-v`} rows={3} value={draft.mainVillain} onChange={(e) => setField({ mainVillain: e.target.value })} onBlur={(e) => commit({ mainVillain: e.target.value })} />
          </Field>
          <Field label="Onde a história está agora" htmlFor={`${uid}-a`}>
            <Textarea id={`${uid}-a`} rows={3} value={draft.currentArc} onChange={(e) => setField({ currentArc: e.target.value })} onBlur={(e) => commit({ currentArc: e.target.value })} />
          </Field>
          <Field label="Contexto e segredos" htmlFor={`${uid}-g`} hint="Eventos passados, facções, o que só você sabe." className="swm-wide">
            <Textarea id={`${uid}-g`} rows={6} value={draft.generalHistory} onChange={(e) => setField({ generalHistory: e.target.value })} onBlur={(e) => commit({ generalHistory: e.target.value })} />
          </Field>
        </div>
      </Panel>

      <Panel
        title="Diário de sessões"
        actions={<>
          {sessions.length > 0 && <Badge tone="accent">{sessions.length}</Badge>}
          <Button variant="primary" size="sm" icon={<Plus />} onClick={addSession}>Nova sessão</Button>
        </>}
      >
        {sessions.length === 0 ? (
          <Empty icon={<ScrollText />} title="Nenhuma sessão registrada">Crie a primeira sessão para planejar o roteiro e, depois, escrever o que aconteceu.</Empty>
        ) : (
          <div className="swm-stack">
            {sessions.map((s) => (
              <Fold
                key={s.id}
                open={expandedId === s.id}
                onToggle={() => setExpandedId(expandedId === s.id ? null : s.id)}
                lead={<span className="swm-num" aria-hidden>{s.number}</span>}
                title={s.name || `Sessão ${s.number}`}
                sub={[s.sessionDate, s.objective].filter(Boolean).join(" · ") || undefined}
              >
                <SessionEditor api={api} session={s} />
              </Fold>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

function SessionEditor({ api, session }: { api: StarWarsApi; session: StarWarsGameSession }) {
  const uid = useId();
  const [s, setS] = useState(session);
  const set = (p: Partial<StarWarsGameSession>) => setS((c) => ({ ...c, ...p }));
  const commit = (p: Partial<StarWarsGameSession>) => api.editChild("sessions", session.id, p);
  return (
    <>
      <div className="swm-form2">
        <Field label="Nome da sessão" htmlFor={`${uid}-n`}>
          <Input id={`${uid}-n`} value={s.name} onChange={(e) => set({ name: e.target.value })} onBlur={(e) => commit({ name: e.target.value })} />
        </Field>
        <Field label="Data" htmlFor={`${uid}-d`}>
          <Input id={`${uid}-d`} type="date" value={s.sessionDate} onChange={(e) => set({ sessionDate: e.target.value })} onBlur={(e) => commit({ sessionDate: e.target.value })} />
        </Field>
        <Field label="Meta da sessão" htmlFor={`${uid}-o`} className="swm-wide">
          <Textarea id={`${uid}-o`} rows={2} value={s.objective} onChange={(e) => set({ objective: e.target.value })} onBlur={(e) => commit({ objective: e.target.value })} placeholder="O que o grupo deve conseguir hoje?" />
        </Field>
        <Field label="Roteiro" htmlFor={`${uid}-e`} className="swm-wide">
          <Textarea id={`${uid}-e`} rows={4} value={s.events} onChange={(e) => set({ events: e.target.value })} onBlur={(e) => commit({ events: e.target.value })} placeholder="Encontros, locais, NPCs e cenas planejadas." />
        </Field>
        <Field label="O que aconteceu" htmlFor={`${uid}-r`} className="swm-wide">
          <Textarea id={`${uid}-r`} rows={4} value={s.summary} onChange={(e) => set({ summary: e.target.value })} onBlur={(e) => commit({ summary: e.target.value })} placeholder="Escreva depois da sessão: decisões e consequências." />
        </Field>
      </div>
      <div className="k-row k-row--end">
        <Button variant="danger" size="sm" icon={<Trash2 />} onClick={() => api.removeChild("sessions", session.id)}>Excluir sessão</Button>
      </div>
    </>
  );
}
