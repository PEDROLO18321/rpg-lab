"use client";

import { useState } from "react";
import { Eye, EyeOff, Plus, Search, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Input, Panel, Segmented, Select, Textarea } from "@/components/kit";
import { Fold } from "./Fold";
import { ToolHead } from "./MesaFrame";
import { sessionLabel, type ClueLite, type Mutations, type SessionLite } from "./api";

type CluesApi = Mutations<"clues"> & { campaign: { clues: ClueLite[]; sessions: SessionLite[] } };
type Filter = "todas" | "reveladas" | "ocultas";

/** Pistas: o que está guardado e o que os jogadores já viram. */
export function Clues({ api, who, titlePlaceholder, contentPlaceholder, sourcePlaceholder }: {
  api: CluesApi; who: string; titlePlaceholder: string; contentPlaceholder: string; sourcePlaceholder: string;
}) {
  const { clues, sessions } = api.campaign;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("todas");

  async function add() {
    if (!title.trim()) return;
    await api.addChild("clues", { title: title.trim(), content: content.trim(), source: source.trim() });
    setTitle(""); setContent(""); setSource("");
  }
  const shown = clues.filter((c) => filter === "todas" || (filter === "reveladas" ? c.discovered : !c.discovered));
  const revealed = clues.filter((c) => c.discovered).length;

  return (
    <div className="mesa-tool">
      <ToolHead
        icon={<Search />}
        title="Pistas"
        lead={`Guarde o que ${who} podem descobrir. Revele uma pista no olho: ela passa a aparecer para os jogadores.`}
        actions={clues.length > 0 ? <Badge tone="good">{revealed} de {clues.length} reveladas</Badge> : undefined}
      />

      <Panel title="Guardar pista">
        <form className="mesa-cols" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <Field label="Título" htmlFor="pista-titulo">
            <Input id="pista-titulo" value={title} placeholder={titlePlaceholder} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Onde ou com quem está" htmlFor="pista-fonte">
            <Input id="pista-fonte" value={source} placeholder={sourcePlaceholder} onChange={(e) => setSource(e.target.value)} />
          </Field>
          <Field label="O que ela revela" htmlFor="pista-conteudo" className="mesa-span">
            <Textarea id="pista-conteudo" className="mesa-textarea" rows={3} value={content} placeholder={contentPlaceholder} onChange={(e) => setContent(e.target.value)} />
          </Field>
          <div className="mesa-span"><Button type="submit" variant="primary" icon={<Plus />} disabled={!title.trim()}>Guardar pista</Button></div>
        </form>
      </Panel>

      <Segmented<Filter> label="Filtrar pistas" value={filter} onChange={setFilter}
        options={[{ id: "todas", label: `Todas (${clues.length})` }, { id: "reveladas", label: "Reveladas" }, { id: "ocultas", label: "Ocultas" }]} />

      {shown.length === 0 ? (
        <Empty icon={<Search />} title={clues.length === 0 ? "Nenhuma pista guardada" : "Nada neste filtro"}>
          {clues.length === 0 ? `Anote o primeiro indício que ${who} podem encontrar.` : "Troque o filtro para ver as outras pistas."}
        </Empty>
      ) : (
        <div className="mesa-list">
          {shown.map((c) => (
            <Fold
              key={c.id}
              open={openId === c.id}
              onToggle={() => setOpenId(openId === c.id ? null : c.id)}
              tone={c.discovered ? "good" : undefined}
              lead={<span className={`mesa-dot ${c.discovered ? "mesa-tone--good" : "mesa-tone--muted"}`} />}
              title={c.title}
              sub={c.source || undefined}
              meta={<Badge tone={c.discovered ? "good" : "neutral"}>{c.discovered ? "Revelada" : "Oculta"}</Badge>}
              actions={<>
                <button type="button" className="mesa-reveal" aria-pressed={c.discovered}
                  aria-label={c.discovered ? `Ocultar a pista ${c.title}` : `Revelar a pista ${c.title}`}
                  title={c.discovered ? "Revelada. Toque para ocultar." : "Oculta. Toque para revelar."}
                  onClick={() => api.editChild("clues", c.id, { discovered: !c.discovered })}>
                  {c.discovered ? <Eye /> : <EyeOff />}
                </button>
                <IconButton size="sm" label={`Excluir a pista ${c.title}`} onClick={() => api.removeChild("clues", c.id)}><Trash2 /></IconButton>
              </>}
            >
              <ClueEditor api={api} clue={c} sessions={sessions} />
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}

function ClueEditor({ api, clue, sessions }: { api: CluesApi; clue: ClueLite; sessions: SessionLite[] }) {
  const [d, setD] = useState(clue);
  const set = (p: Partial<ClueLite>) => setD((c) => ({ ...c, ...p }));
  const commit = (p: Partial<ClueLite>) => api.editChild("clues", clue.id, p);
  const id = `pista-${clue.id}`;
  return (
    <div className="mesa-cols">
      <Field label="Título" htmlFor={`${id}-t`}>
        <Input id={`${id}-t`} value={d.title} onChange={(e) => set({ title: e.target.value })} onBlur={(e) => commit({ title: e.target.value })} />
      </Field>
      <Field label="Sessão em que apareceu" htmlFor={`${id}-s`}>
        <Select id={`${id}-s`} value={d.sessionId ?? ""} onChange={(e) => { const v = e.target.value || null; set({ sessionId: v }); commit({ sessionId: v }); }}>
          <option value="">Nenhuma</option>
          {sessions.map((s) => <option key={s.id} value={s.id}>{sessionLabel(s)}</option>)}
        </Select>
      </Field>
      <Field label="Onde ou com quem está" htmlFor={`${id}-o`} className="mesa-span">
        <Input id={`${id}-o`} value={d.source} onChange={(e) => set({ source: e.target.value })} onBlur={(e) => commit({ source: e.target.value })} />
      </Field>
      <Field label="O que ela revela" htmlFor={`${id}-c`} className="mesa-span">
        <Textarea id={`${id}-c`} className="mesa-textarea" rows={4} value={d.content} onChange={(e) => set({ content: e.target.value })} onBlur={(e) => commit({ content: e.target.value })} />
      </Field>
    </div>
  );
}
