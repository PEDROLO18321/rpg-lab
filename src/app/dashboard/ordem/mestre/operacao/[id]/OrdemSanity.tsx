"use client";

import { useState } from "react";
import { Brain, Minus, Plus, RotateCcw, Trash2, UserPlus } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Input, Meter, Segmented, Textarea } from "@/components/kit";
import { parseJsonField } from "@/lib/characterTransfer";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";
import type { OrdemSanityRecord } from "@/lib/ordem/ordemCampaignClient";
import { Fold } from "@/components/mesa/Fold";
import { ConfirmButton } from "@/components/mesa/ConfirmButton";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { Tags } from "@/components/mesa/Tags";

const TRAUMAS = [
  "Flashbacks do evento traumático", "Paranoia constante", "Insônia severa",
  "Pavor do escuro", "Pavor de sangue", "Compulsão por verificar tudo",
  "Mutismo seletivo sob estresse", "Crises de pânico", "Dissociação da realidade",
  "Obsessão por símbolos do Outro Lado", "Agressividade descontrolada",
  "Negação compulsiva do paranormal", "Fobia de multidões", "Automutilação ritual",
  "Visões e alucinações", "Fé fanática em uma entidade",
];

type Status = OrdemSanityRecord["status"];
const STATUS: Record<Status, { label: string; tone: "good" | "gold" | "bad" }> = {
  normal: { label: "Estável", tone: "good" }, perturbado: { label: "Perturbado", tone: "gold" }, enlouquecido: { label: "Enlouquecido", tone: "bad" },
};

const traumasOf = (json: unknown): string[] => {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
};
function computeStatus(cur: number, max: number): Status {
  if (cur <= 0) return "enlouquecido";
  if (cur <= Math.floor(max / 3)) return "perturbado";
  return "normal";
}

export function OrdemSanity({ api }: { api: OperacaoApi }) {
  const records = api.campaign.sanity;
  const [openId, setOpenId] = useState<string | null>(null);

  async function add() {
    const r = await api.addChild<OrdemSanityRecord>("sanity", { agentName: "", currentSan: 12, maxSan: 12 });
    setOpenId(r.id);
  }
  const patch = (id: string, p: Partial<OrdemSanityRecord>) => api.editChild("sanity", id, p as Record<string, unknown>);
  function adjust(r: OrdemSanityRecord, delta: number) {
    const next = Math.max(0, Math.min(r.maxSan, r.currentSan + delta));
    patch(r.id, { currentSan: next, sessionLoss: r.sessionLoss + (delta < 0 ? -delta : 0), status: computeStatus(next, r.maxSan) });
  }
  function addTrauma(r: OrdemSanityRecord, value: string) {
    const v = value.trim(); const cur = traumasOf(r.traumas);
    if (!v || cur.includes(v)) return;
    patch(r.id, { traumas: [...cur, v] });
  }

  return (
    <div className="mesa-tool">
      <ToolHead
        icon={<Brain />}
        title="Sanidade"
        lead="Acompanhe a SAN de cada agente. Com SAN baixa ele fica perturbado; com SAN 0, enlouquece e vira NPC do mestre."
        actions={<Button variant="primary" icon={<UserPlus />} onClick={add}>Acompanhar agente</Button>}
      />
      {records.length === 0 ? (
        <Empty icon={<Brain />} title="Nenhum agente sob observação" action={<Button variant="primary" icon={<UserPlus />} onClick={add}>Acompanhar agente</Button>}>
          Registre os agentes para ver a SAN, a perda da sessão e os traumas que carregam.
        </Empty>
      ) : (
        <div className="mesa-list">
          {records.map((r) => {
            const st = STATUS[r.status];
            const who = r.agentName || "Agente sem nome";
            const n = traumasOf(r.traumas).length;
            return (
              <Fold key={r.id} open={openId === r.id} onToggle={() => setOpenId(openId === r.id ? null : r.id)}
                title={who} sub={n > 0 ? `${n} trauma(s)` : "Sem traumas"}
                meta={<Badge tone={st.tone}>{st.label}</Badge>}
                actions={<>
                  <IconButton size="sm" label={`Perder 1 de SAN: ${who}`} onClick={() => adjust(r, -1)}><Minus /></IconButton>
                  <span className="mesa-vital__val">{r.currentSan}/{r.maxSan}</span>
                  <IconButton size="sm" label={`Recuperar 1 de SAN: ${who}`} onClick={() => adjust(r, 1)}><Plus /></IconButton>
                </>}>
                <Editor r={r} patch={(p) => patch(r.id, p)} addTrauma={(v) => addTrauma(r, v)}
                  dropTrauma={(v) => patch(r.id, { traumas: traumasOf(r.traumas).filter((t) => t !== v) })}
                  onRemove={() => { api.removeChild("sanity", r.id); setOpenId(null); }} />
              </Fold>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Editor({ r, patch, addTrauma, dropTrauma, onRemove }: {
  r: OrdemSanityRecord; patch: (p: Partial<OrdemSanityRecord>) => void;
  addTrauma: (v: string) => void; dropTrauma: (v: string) => void; onRemove: () => void;
}) {
  const [name, setName] = useState(r.agentName);
  const [notes, setNotes] = useState(r.notes);
  const id = `san-${r.id}`;
  return (
    <>
      <Meter label="Sanidade" value={r.currentSan} max={r.maxSan} tone="auto" />
      <div className="mesa-cols">
        <Field label="Nome do agente" htmlFor={`${id}-n`}>
          <Input id={`${id}-n`} value={name} placeholder="Ex.: Marina Duarte" onChange={(e) => setName(e.target.value)} onBlur={(e) => patch({ agentName: e.target.value })} />
        </Field>
        <Field label="SAN atual" htmlFor={`${id}-a`}>
          <Input id={`${id}-a`} numeric type="number" min={0} max={r.maxSan} value={r.currentSan}
            onChange={(e) => { const v = Math.max(0, Math.min(r.maxSan, Number(e.target.value))); patch({ currentSan: v, status: computeStatus(v, r.maxSan) }); }} />
        </Field>
        <Field label="SAN máxima" htmlFor={`${id}-m`}>
          <Input id={`${id}-m`} numeric type="number" min={1} value={r.maxSan}
            onChange={(e) => { const v = Math.max(1, Number(e.target.value)); const cur = Math.min(r.currentSan, v); patch({ maxSan: v, currentSan: cur, status: computeStatus(cur, v) }); }} />
        </Field>
        <Field label="Perdida nesta sessão" htmlFor={`${id}-p`}>
          <div className="k-row">
            <strong className="k-num" id={`${id}-p`}>{r.sessionLoss}</strong>
            <Button size="sm" variant="ghost" icon={<RotateCcw />} onClick={() => patch({ sessionLoss: 0 })}>Zerar</Button>
          </div>
        </Field>
      </div>
      <Segmented<Status> label="Estado mental" value={r.status} onChange={(s) => patch({ status: s })}
        options={(Object.keys(STATUS) as Status[]).map((s) => ({ id: s, label: STATUS[s].label }))} />
      <Tags label="Traumas" tags={traumasOf(r.traumas)} options={TRAUMAS} tone="bad" pickLabel="Trauma da lista" customLabel="Outro trauma" onAdd={addTrauma} onRemove={dropTrauma} />
      <Field label="Anotações" htmlFor={`${id}-o`}>
        <Textarea id={`${id}-o`} className="mesa-textarea" rows={3} value={notes} placeholder="Episódios, gatilhos, observações sobre o agente."
          onChange={(e) => setNotes(e.target.value)} onBlur={(e) => patch({ notes: e.target.value })} />
      </Field>
      <div className="k-row k-row--end"><ConfirmButton label="Parar de acompanhar" confirmLabel="Confirmar" icon={<Trash2 />} onConfirm={onRemove} /></div>
    </>
  );
}
