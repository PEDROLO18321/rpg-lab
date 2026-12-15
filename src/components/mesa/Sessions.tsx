"use client";

import { useState } from "react";
import { Plus, ScrollText, Trash2 } from "lucide-react";
import { Button, Empty, Field, Input, Textarea } from "@/components/kit";
import { Fold } from "./Fold";
import { ConfirmButton } from "./ConfirmButton";
import { ToolHead } from "./MesaFrame";
import type { Mutations, SessionLite } from "./api";

type SessionsApi = Mutations<"sessions"> & { campaign: { sessions: SessionLite[] } };

/** Diário de sessões: o que planejar antes, o que aconteceu depois. */
export function Sessions({ api, who }: { api: SessionsApi; who: string }) {
  const sessions = api.campaign.sessions;
  const [openId, setOpenId] = useState<string | null>(null);

  async function add() {
    const number = sessions.length + 1;
    const s = await api.addChild<SessionLite>("sessions", { number, name: `Sessão ${number}` });
    setOpenId(s.id);
  }

  return (
    <div className="mesa-tool">
      <ToolHead
        title="Sessões"
        lead={`Planeje o roteiro antes de cada encontro e registre o que ${who} fizeram depois. Os itens e as pistas podem ser ligados a uma sessão.`}
        actions={<Button variant="primary" icon={<Plus />} onClick={add}>Nova sessão</Button>}
      />
      {sessions.length === 0 ? (
        <Empty icon={<ScrollText />} title="Nenhuma sessão registrada" action={<Button variant="primary" icon={<Plus />} onClick={add}>Planejar a primeira sessão</Button>}>
          Cada sessão guarda objetivo, roteiro e resumo. Comece pela próxima que você vai mestrar.
        </Empty>
      ) : (
        <div className="mesa-list">
          {sessions.map((s) => (
            <Fold
              key={s.id}
              open={openId === s.id}
              onToggle={() => setOpenId(openId === s.id ? null : s.id)}
              lead={<span className="mesa-num">{s.number}</span>}
              title={s.name || `Sessão ${s.number}`}
              sub={s.objective || undefined}
              meta={s.sessionDate ? <span className="k-small">{s.sessionDate}</span> : undefined}
            >
              <SessionEditor api={api} session={s} who={who} />
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}

function SessionEditor({ api, session, who }: { api: SessionsApi; session: SessionLite; who: string }) {
  const [s, setS] = useState(session);
  const set = (p: Partial<SessionLite>) => setS((cur) => ({ ...cur, ...p }));
  const commit = (p: Partial<SessionLite>) => api.editChild("sessions", session.id, p);
  const id = `sessao-${session.id}`;
  return (
    <>
      <div className="mesa-cols">
        <Field label="Nome da sessão" htmlFor={`${id}-nome`}>
          <Input id={`${id}-nome`} value={s.name} onChange={(e) => set({ name: e.target.value })} onBlur={(e) => commit({ name: e.target.value })} />
        </Field>
        <Field label="Data" htmlFor={`${id}-data`}>
          <Input id={`${id}-data`} type="date" value={s.sessionDate} onChange={(e) => set({ sessionDate: e.target.value })} onBlur={(e) => commit({ sessionDate: e.target.value })} />
        </Field>
        <Field label="Objetivo" htmlFor={`${id}-obj`} className="mesa-span">
          <Textarea id={`${id}-obj`} className="mesa-textarea" rows={2} value={s.objective} placeholder={`O que ${who} precisam descobrir ou impedir nesta sessão?`}
            onChange={(e) => set({ objective: e.target.value })} onBlur={(e) => commit({ objective: e.target.value })} />
        </Field>
        <Field label="Roteiro" htmlFor={`${id}-rot`} className="mesa-span">
          <Textarea id={`${id}-rot`} className="mesa-textarea" rows={4} value={s.events} placeholder="Cenas, encontros, locais, revelações, na ordem em que pretende usá-los."
            onChange={(e) => set({ events: e.target.value })} onBlur={(e) => commit({ events: e.target.value })} />
        </Field>
        <Field label="O que aconteceu" htmlFor={`${id}-res`} className="mesa-span">
          <Textarea id={`${id}-res`} className="mesa-textarea" rows={3} value={s.summary} placeholder="Escreva depois da sessão: decisões, perdas, ganchos que ficaram abertos."
            onChange={(e) => set({ summary: e.target.value })} onBlur={(e) => commit({ summary: e.target.value })} />
        </Field>
      </div>
      <div className="k-row k-row--end">
        <ConfirmButton label="Excluir sessão" icon={<Trash2 />} onConfirm={() => api.removeChild("sessions", session.id)} />
      </div>
    </>
  );
}
