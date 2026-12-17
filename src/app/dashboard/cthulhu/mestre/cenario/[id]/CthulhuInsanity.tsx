"use client";

import { useState } from "react";
import { Brain, Minus, Plus, RotateCcw, Trash2, UserPlus } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Input, Meter, Note, Segmented, Textarea } from "@/components/kit";
import { parseJsonField } from "@/lib/characterTransfer";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";
import type { CthulhuInsanityRecord } from "@/lib/cthulhu/cthulhuCampaignClient";
import { Fold } from "@/components/mesa/Fold";
import { ConfirmButton } from "@/components/mesa/ConfirmButton";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { Tags } from "@/components/mesa/Tags";

const PHOBIAS = [
  "Acrofobia (alturas)", "Agorafobia (espaços abertos)", "Aracnofobia (aranhas)",
  "Claustrofobia (espaços fechados)", "Cinofobia (cães)", "Coulrofobia (palhaços)",
  "Entomofobia (insetos)", "Hematofobia (sangue)", "Hidrofobia (água profunda)",
  "Misofobia (germes/sujeira)", "Necrofobia (cadáveres)", "Noctifobia (escuridão)",
  "Ofidiofobia (cobras)", "Talassofobia (oceano profundo)", "Xenofobia (estranhos)",
  "Batofobia (profundidades)", "Medo de fogo", "Medo de símbolos do Mythos",
];
const MANIAS = [
  "Ablutomania (lavagem compulsiva)", "Aritmomania (contar objetos)", "Bibliofilia (coletar livros)",
  "Cleptomania (roubar)", "Dipsomania (beber álcool)", "Fascínio por fogo",
  "Fascínio por símbolos ocultos", "Grafomania (escrever compulsivamente)", "Hipocondria",
  "Misantropia (evitar humanos)", "Obsessão por um Grande Antigo", "Paranoia generalizada",
  "Sadismo", "Taciturnia (silêncio absoluto)", "Xenofilia (fascínio por estranhos)",
];

type Status = CthulhuInsanityRecord["status"];
const STATUS: Record<Status, { label: string; tone: "good" | "gold" | "bad" }> = {
  normal: { label: "Lúcido", tone: "good" },
  temp_insane: { label: "Insano (temporário)", tone: "gold" },
  indef_insane: { label: "Insano (indefinido)", tone: "bad" },
};

const tags = (json: unknown): string[] => {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
};
// Indefinida: perdeu 1/5+ da SAN que tinha no início da sessão (não da SAN máxima).
function computeStatus(sessionLoss: number, sanAtStart: number): Status {
  if (sessionLoss >= Math.floor(sanAtStart / 5)) return "indef_insane";
  if (sessionLoss >= 5) return "temp_insane";
  return "normal";
}

export function CthulhuInsanity({ api }: { api: CthulhuApi }) {
  const records = api.campaign.insanity;
  const [openId, setOpenId] = useState<string | null>(null);

  async function add() {
    const r = await api.addChild<CthulhuInsanityRecord>("insanity", { investigatorName: "", currentSan: 50, maxSan: 50 });
    setOpenId(r.id);
  }
  const patch = (id: string, p: Partial<CthulhuInsanityRecord>) => api.editChild("insanity", id, p as Record<string, unknown>);

  function adjust(r: CthulhuInsanityRecord, delta: number) {
    const next = Math.max(0, Math.min(r.maxSan, r.currentSan + delta));
    const loss = r.sessionLoss + (delta < 0 ? -delta : 0);
    patch(r.id, { currentSan: next, sessionLoss: loss, status: computeStatus(loss, r.currentSan + r.sessionLoss) });
  }
  function addTag(r: CthulhuInsanityRecord, field: "phobias" | "manias", value: string) {
    const v = value.trim(); const cur = tags(r[field]);
    if (!v || cur.includes(v)) return;
    patch(r.id, { [field]: [...cur, v] });
  }
  const dropTag = (r: CthulhuInsanityRecord, field: "phobias" | "manias", v: string) => patch(r.id, { [field]: tags(r[field]).filter((t) => t !== v) });

  return (
    <div className="mesa-tool">
      <ToolHead
        icon={<Brain />}
        title="Insanidade"
        lead="Acompanhe a SAN de cada investigador. Perder 5 ou mais de uma vez é insanidade temporária; perder 1/5 da SAN de início de sessão, indefinida."
        actions={<Button variant="primary" icon={<UserPlus />} onClick={add}>Acompanhar investigador</Button>}
      />
      {records.length === 0 ? (
        <Empty icon={<Brain />} title="Ninguém sob observação" action={<Button variant="primary" icon={<UserPlus />} onClick={add}>Acompanhar investigador</Button>}>
          Registre os investigadores para ver a SAN, a perda da sessão e as fobias e manias que ganharam.
        </Empty>
      ) : (
        <div className="mesa-list">
          {records.map((r) => {
            const st = STATUS[r.status];
            const who = r.investigatorName || "Investigador sem nome";
            return (
              <Fold key={r.id} open={openId === r.id} onToggle={() => setOpenId(openId === r.id ? null : r.id)}
                title={who} sub={`${tags(r.phobias).length} fobias · ${tags(r.manias).length} manias`}
                meta={<Badge tone={st.tone}>{st.label}</Badge>}
                actions={<>
                  <IconButton size="sm" label={`Perder 1 de SAN: ${who}`} onClick={() => adjust(r, -1)}><Minus /></IconButton>
                  <span className="mesa-vital__val">{r.currentSan}/{r.maxSan}</span>
                  <IconButton size="sm" label={`Recuperar 1 de SAN: ${who}`} onClick={() => adjust(r, 1)}><Plus /></IconButton>
                </>}>
                <Editor r={r} patch={(p) => patch(r.id, p)} addTag={(f, v) => addTag(r, f, v)} dropTag={(f, v) => dropTag(r, f, v)}
                  onRemove={() => { api.removeChild("insanity", r.id); setOpenId(null); }} />
              </Fold>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Editor({ r, patch, addTag, dropTag, onRemove }: {
  r: CthulhuInsanityRecord; patch: (p: Partial<CthulhuInsanityRecord>) => void;
  addTag: (f: "phobias" | "manias", v: string) => void; dropTag: (f: "phobias" | "manias", v: string) => void; onRemove: () => void;
}) {
  const [name, setName] = useState(r.investigatorName);
  const [notes, setNotes] = useState(r.notes);
  const limit = Math.floor((r.currentSan + r.sessionLoss) / 5);
  const over = r.sessionLoss >= limit;
  const id = `ins-${r.id}`;
  return (
    <>
      <Meter label="Sanidade" value={r.currentSan} max={r.maxSan} tone="auto" />
      <div className="mesa-cols">
        <Field label="Nome do investigador" htmlFor={`${id}-n`}>
          <Input id={`${id}-n`} value={name} onChange={(e) => setName(e.target.value)} onBlur={(e) => patch({ investigatorName: e.target.value })} />
        </Field>
        <Field label="SAN atual" htmlFor={`${id}-a`}>
          <Input id={`${id}-a`} numeric type="number" min={0} max={r.maxSan} value={r.currentSan}
            onChange={(e) => patch({ currentSan: Math.max(0, Math.min(r.maxSan, Number(e.target.value))) })} />
        </Field>
        <Field label="SAN máxima" htmlFor={`${id}-m`}>
          <Input id={`${id}-m`} numeric type="number" min={1} max={99} value={r.maxSan}
            onChange={(e) => { const v = Math.max(1, Number(e.target.value)); patch({ maxSan: v, currentSan: Math.min(r.currentSan, v) }); }} />
        </Field>
        <Field label="Perdida nesta sessão" htmlFor={`${id}-p`}>
          <div className="k-row">
            <strong className="k-num" id={`${id}-p`}>{r.sessionLoss}</strong>
            <Button size="sm" variant="ghost" icon={<RotateCcw />} onClick={() => patch({ sessionLoss: 0, status: "normal" })}>Zerar</Button>
          </div>
        </Field>
      </div>
      <Note tone={over ? "bad" : "info"}>
        Limite de insanidade indefinida: <strong>{limit} pontos perdidos na sessão</strong>.{over && " O limite foi atingido."}
      </Note>
      <Segmented<Status> label="Estado mental" value={r.status} onChange={(s) => patch({ status: s })}
        options={(Object.keys(STATUS) as Status[]).map((s) => ({ id: s, label: STATUS[s].label }))} />
      <Tags label="Fobias" tags={tags(r.phobias)} options={PHOBIAS} tone="bad" pickLabel="Fobia da lista" customLabel="Outra fobia" onAdd={(v) => addTag("phobias", v)} onRemove={(v) => dropTag("phobias", v)} />
      <Tags label="Manias" tags={tags(r.manias)} options={MANIAS} tone="gold" pickLabel="Mania da lista" customLabel="Outra mania" onAdd={(v) => addTag("manias", v)} onRemove={(v) => dropTag("manias", v)} />
      <Field label="Anotações" htmlFor={`${id}-o`}>
        <Textarea id={`${id}-o`} className="mesa-textarea" rows={3} value={notes} placeholder="Episódios, traumas, o que o personagem não esquece."
          onChange={(e) => setNotes(e.target.value)} onBlur={(e) => patch({ notes: e.target.value })} />
      </Field>
      <div className="k-row k-row--end"><ConfirmButton label="Parar de acompanhar" confirmLabel="Confirmar" icon={<Trash2 />} onConfirm={onRemove} /></div>
    </>
  );
}
