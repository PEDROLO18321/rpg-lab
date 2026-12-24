"use client";

import { useId, useState } from "react";
import { Eye, EyeOff, Plus, Search, Trash2 } from "lucide-react";
import { Badge, Button, Chip, Empty, Field, IconButton, Input, Panel, Select, Textarea } from "@/components/kit";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import type { CyberpunkClue } from "@/lib/cyberpunk/cyberpunkCampaignClient";
import { Fold, ToolHead } from "./mesa-parts";

type Filter = "todas" | "reveladas" | "ocultas";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "todas", label: "Todas" }, { id: "reveladas", label: "Reveladas" }, { id: "ocultas", label: "Guardadas" },
];

export function CampaignClues({ api }: { api: CyberpunkApi }) {
  const clues = api.campaign.clues;
  const sessions = api.campaign.sessions;
  const uid = useId();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("todas");

  async function add() {
    if (!title.trim()) return;
    await api.addChild("clues", { title: title.trim(), content: content.trim(), source: source.trim() });
    setTitle(""); setContent(""); setSource("");
  }
  const filtered = clues.filter((c) => filter === "todas" ? true : filter === "reveladas" ? c.discovered : !c.discovered);
  const revealed = clues.filter((c) => c.discovered).length;

  return (
    <div className="cpm-tool">
      <ToolHead
        icon={<Search />}
        title="Pistas"
        lead="Guarde o que o grupo pode descobrir. Só as pistas reveladas aparecem para os jogadores."
        actions={<Badge tone="accent">{revealed} de {clues.length} reveladas</Badge>}
      />

      <Panel title="Anotar uma pista" tone="glow">
        <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <div className="cpm-form2">
            <Field label="Título" htmlFor={`${uid}-t`}>
              <Input id={`${uid}-t`} value={title} placeholder="Ex: Manifesto de carga selado" onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Onde ou com quem está" htmlFor={`${uid}-s`}>
              <Input id={`${uid}-s`} value={source} placeholder="Ex: terminal do porto, o informante" onChange={(e) => setSource(e.target.value)} />
            </Field>
            <Field label="O que ela revela" htmlFor={`${uid}-c`} className="cpm-wide">
              <Textarea id={`${uid}-c`} rows={3} value={content} onChange={(e) => setContent(e.target.value)} />
            </Field>
          </div>
          <div><Button type="submit" variant="primary" icon={<Plus />} disabled={!title.trim()}>Guardar pista</Button></div>
        </form>
      </Panel>

      <div className="k-row" role="group" aria-label="Filtrar pistas">
        {FILTERS.map((f) => <Chip key={f.id} on={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</Chip>)}
      </div>

      {filtered.length === 0 ? (
        <Panel><Empty icon={<Search />} title={clues.length === 0 ? "Nenhuma pista guardada" : "Nada nesse filtro"}>
          {clues.length === 0 ? "Anote aqui o que os jogadores podem encontrar e revele quando chegar a hora." : "Troque o filtro para ver as outras pistas."}
        </Empty></Panel>
      ) : (
        <div className="cpm-stack">
          {filtered.map((c: CyberpunkClue) => (
            <Fold
              key={c.id}
              open={expandedId === c.id}
              onToggle={() => setExpandedId(expandedId === c.id ? null : c.id)}
              title={c.title}
              sub={c.source || (c.discovered ? "Revelada" : "Guardada")}
              lead={
                <button type="button" className="cpm-reveal" aria-pressed={c.discovered} aria-label={`${c.discovered ? "Esconder" : "Revelar"} a pista ${c.title}`} title={c.discovered ? "Revelada: clique ou toque para esconder" : "Guardada: clique ou toque para revelar"} onClick={() => api.editChild("clues", c.id, { discovered: !c.discovered })}>
                  {c.discovered ? <Eye /> : <EyeOff />}
                </button>
              }
              aside={<IconButton size="sm" label={`Apagar a pista ${c.title}`} onClick={() => api.removeChild("clues", c.id)}><Trash2 /></IconButton>}
            >
              <ClueEditor api={api} clue={c} sessions={sessions} />
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}

function ClueEditor({ api, clue, sessions }: { api: CyberpunkApi; clue: CyberpunkClue; sessions: CyberpunkApi["campaign"]["sessions"] }) {
  const uid = useId();
  const [d, setD] = useState(clue);
  const set = (p: Partial<CyberpunkClue>) => setD((c) => ({ ...c, ...p }));
  const commit = (p: Partial<CyberpunkClue>) => api.editChild("clues", clue.id, p);
  return (
    <div className="cpm-form2">
      <Field label="Título" htmlFor={`${uid}-t`}>
        <Input id={`${uid}-t`} value={d.title} onChange={(e) => set({ title: e.target.value })} onBlur={(e) => commit({ title: e.target.value })} />
      </Field>
      <Field label="Sessão em que aparece" htmlFor={`${uid}-ss`}>
        <Select id={`${uid}-ss`} value={d.sessionId ?? ""} onChange={(e) => { const v = e.target.value || null; set({ sessionId: v }); commit({ sessionId: v }); }}>
          <option value="">Nenhuma em especial</option>
          {sessions.map((s) => <option key={s.id} value={s.id}>Sessão {s.number}</option>)}
        </Select>
      </Field>
      <Field label="Onde ou com quem está" htmlFor={`${uid}-o`} className="cpm-wide">
        <Input id={`${uid}-o`} value={d.source} onChange={(e) => set({ source: e.target.value })} onBlur={(e) => commit({ source: e.target.value })} />
      </Field>
      <Field label="O que ela revela" htmlFor={`${uid}-c`} className="cpm-wide">
        <Textarea id={`${uid}-c`} rows={4} value={d.content} onChange={(e) => set({ content: e.target.value })} onBlur={(e) => commit({ content: e.target.value })} />
      </Field>
    </div>
  );
}
