"use client";

import { useState } from "react";
import { Plus, ScrollText, Trash2, BookOpen } from "lucide-react";
import { Badge, Button, Empty, Panel } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import type { TormentaStory, TormentaGameSession } from "@/lib/tormenta/tormentaCampaignClient";
import { Fold, TextField, ToolHead } from "../../mesa-ui";

const EMPTY_STORY: TormentaStory = { objective: "", purpose: "", generalHistory: "", currentArc: "", mainVillain: "" };

export function CampaignStory({ api }: { api: TormentaApi }) {
  const story = api.campaign.story ?? EMPTY_STORY;
  const sessions = api.campaign.sessions;
  const [draft, setDraft] = useState<TormentaStory>(story);
  const [openId, setOpenId] = useState<string | null>(null);

  const setField = (p: Partial<TormentaStory>) => setDraft((d) => ({ ...d, ...p }));
  const commit = (p: Partial<TormentaStory>) => api.patch({ story: p });

  async function addSession() {
    const number = sessions.length + 1;
    const s = await api.addChild<TormentaGameSession>("sessions", { number, name: `Sessão ${number}` });
    setOpenId(s.id);
  }

  return (
    <div className="mz-tool">
      <ToolHead icon={<BookOpen />} title="Enredo da mesa" lead="A espinha dorsal da aventura. Cada campo salva sozinho quando você sai dele." />

      <Panel title="Premissa" eyebrow="Para você, mestre">
        <div className="mz-cols">
          <TextField label="Meta dos heróis" area rows={3} value={draft.objective} onChange={(v) => setField({ objective: v })} onCommit={(v) => commit({ objective: v })} placeholder="O que o grupo precisa alcançar para vencer?" />
          <TextField label="Tema" area rows={3} value={draft.purpose} onChange={(v) => setField({ purpose: v })} onCommit={(v) => commit({ purpose: v })} placeholder="Redenção, poder, sobrevivência…" />
          <TextField label="Antagonista" area rows={3} value={draft.mainVillain} onChange={(v) => setField({ mainVillain: v })} onCommit={(v) => commit({ mainVillain: v })} placeholder="Quem se opõe ao grupo, o que quer e com que meios." />
          <TextField label="Arco em andamento" area rows={3} value={draft.currentArc} onChange={(v) => setField({ currentArc: v })} onCommit={(v) => commit({ currentArc: v })} placeholder="Onde a história está agora?" />
          <TextField wide label="Panorama do mundo" area rows={6} value={draft.generalHistory} onChange={(v) => setField({ generalHistory: v })} onCommit={(v) => commit({ generalHistory: v })} placeholder="Passado, facções, segredos e tudo o que molda a mesa." />
        </div>
      </Panel>

      <Panel
        title="Sessões"
        actions={<>
          {sessions.length > 0 && <Badge tone="accent">{sessions.length}</Badge>}
          <Button size="sm" variant="primary" icon={<Plus />} onClick={addSession}>Nova sessão</Button>
        </>}
      >
        {sessions.length === 0 ? (
          <Empty icon={<ScrollText />} title="Nenhuma sessão registrada" action={<Button variant="primary" icon={<Plus />} onClick={addSession}>Registrar a primeira sessão</Button>}>
            Cada sessão guarda o roteiro que você preparou e o resumo do que realmente aconteceu.
          </Empty>
        ) : (
          <div className="mz-folds">
            {sessions.map((s) => (
              <Fold
                key={s.id}
                open={openId === s.id}
                onToggle={() => setOpenId(openId === s.id ? null : s.id)}
                lead={<span className="mz-num" aria-hidden>{s.number}</span>}
                title={s.name || `Sessão ${s.number}`}
                sub={s.objective || undefined}
                aside={s.sessionDate ? <Badge>{s.sessionDate}</Badge> : undefined}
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

function SessionEditor({ api, session }: { api: TormentaApi; session: TormentaGameSession }) {
  const [s, setS] = useState(session);
  const set = (p: Partial<TormentaGameSession>) => setS((c) => ({ ...c, ...p }));
  const commit = (p: Partial<TormentaGameSession>) => api.editChild("sessions", session.id, p);
  return (
    <div className="k-stack">
      <div className="mz-cols">
        <TextField label="Nome" value={s.name} onChange={(v) => set({ name: v })} onCommit={(v) => commit({ name: v })} />
        <TextField label="Data" type="date" value={s.sessionDate} onChange={(v) => set({ sessionDate: v })} onCommit={(v) => commit({ sessionDate: v })} />
        <TextField wide label="Objetivo da sessão" area rows={2} value={s.objective} onChange={(v) => set({ objective: v })} onCommit={(v) => commit({ objective: v })} placeholder="O que os jogadores devem conseguir hoje?" />
        <TextField wide label="Roteiro" area rows={4} value={s.events} onChange={(v) => set({ events: v })} onCommit={(v) => commit({ events: v })} placeholder="Encontros, NPCs, locais e cenas planejadas." />
        <TextField wide label="Resumo do que aconteceu" area rows={4} value={s.summary} onChange={(v) => set({ summary: v })} onCommit={(v) => commit({ summary: v })} placeholder="Decisões, reviravoltas, ganchos deixados." />
      </div>
      <div className="k-row mz-end">
        <Button size="sm" variant="danger" icon={<Trash2 />} onClick={() => api.removeChild("sessions", session.id)}>Excluir sessão</Button>
      </div>
    </div>
  );
}
