"use client";

import { useId, useState } from "react";
import { Eye, EyeOff, KeyRound, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Panel, Segmented, Select } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import type { TormentaClue } from "@/lib/tormenta/tormentaCampaignClient";
import { Fold, TextField, ToolHead } from "../../mesa-ui";

type Filter = "todas" | "reveladas" | "ocultas";

export function CampaignClues({ api }: { api: TormentaApi }) {
  const clues = api.campaign.clues;
  const sessions = api.campaign.sessions;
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
  const shown = clues.filter((c) => (filter === "todas" ? true : filter === "reveladas" ? c.discovered : !c.discovered));
  const revealed = clues.filter((c) => c.discovered).length;

  return (
    <div className="mz-tool">
      <ToolHead
        icon={<KeyRound />}
        title="Pistas e segredos"
        lead="Guarde o que o grupo pode descobrir. Pistas reveladas aparecem para os jogadores; as ocultas ficam só com você."
        actions={<Badge tone="good">{revealed} de {clues.length} reveladas</Badge>}
      />

      <Panel title="Nova pista" tone="glow">
        <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <div className="mz-cols">
            <TextField label="Título" value={title} onChange={setTitle} placeholder="Ex.: carta lacrada do barão" />
            <TextField label="Onde ou com quem está" value={source} onChange={setSource} placeholder="Ex.: cripta, o ferreiro" />
            <TextField wide label="O que ela revela" area rows={3} value={content} onChange={setContent} placeholder="O texto que o grupo recebe ao encontrar a pista." />
          </div>
          <div className="k-row">
            <Button type="submit" variant="primary" icon={<Plus />} disabled={!title.trim()}>Guardar pista</Button>
          </div>
        </form>
      </Panel>

      <div className="k-row k-row--between">
        <Segmented<Filter>
          label="Filtrar pistas"
          value={filter}
          onChange={setFilter}
          options={[{ id: "todas", label: "Todas" }, { id: "reveladas", label: "Reveladas" }, { id: "ocultas", label: "Ocultas" }]}
        />
        <span className="k-small">{shown.length} {shown.length === 1 ? "pista" : "pistas"}</span>
      </div>

      {shown.length === 0 ? (
        <Empty icon={<KeyRound />} title={clues.length === 0 ? "Nenhuma pista guardada" : "Nada neste filtro"}>
          {clues.length === 0 ? "Registre o primeiro segredo da aventura no formulário acima." : "Troque o filtro para ver as outras pistas."}
        </Empty>
      ) : (
        <div className="mz-folds">
          {shown.map((c) => (
            <Fold
              key={c.id}
              open={openId === c.id}
              onToggle={() => setOpenId(openId === c.id ? null : c.id)}
              lead={
                <IconButton
                  label={c.discovered ? "Esconder dos jogadores" : "Revelar aos jogadores"}
                  aria-pressed={c.discovered}
                  className={c.discovered ? "mz-on" : undefined}
                  onClick={() => api.editChild("clues", c.id, { discovered: !c.discovered })}
                >
                  {c.discovered ? <Eye /> : <EyeOff />}
                </IconButton>
              }
              title={c.title}
              sub={c.source || undefined}
              aside={<Badge tone={c.discovered ? "good" : "neutral"}>{c.discovered ? "Revelada" : "Oculta"}</Badge>}
              trail={<IconButton size="sm" label={`Excluir pista ${c.title}`} onClick={() => api.removeChild("clues", c.id)}><Trash2 /></IconButton>}
            >
              <ClueEditor api={api} clue={c} sessions={sessions} />
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}

function ClueEditor({ api, clue, sessions }: { api: TormentaApi; clue: TormentaClue; sessions: TormentaApi["campaign"]["sessions"] }) {
  const [d, setD] = useState(clue);
  const set = (p: Partial<TormentaClue>) => setD((c) => ({ ...c, ...p }));
  const commit = (p: Partial<TormentaClue>) => api.editChild("clues", clue.id, p);
  const sessionId = useId();
  return (
    <div className="mz-cols">
      <TextField label="Título" value={d.title} onChange={(v) => set({ title: v })} onCommit={(v) => commit({ title: v })} />
      <Field label="Ligada à sessão" htmlFor={sessionId}>
        <Select id={sessionId} value={d.sessionId ?? ""} onChange={(e) => { const v = e.target.value || null; set({ sessionId: v }); commit({ sessionId: v }); }}>
          <option value="">Nenhuma</option>
          {sessions.map((s) => <option key={s.id} value={s.id}>Sessão {s.number}</option>)}
        </Select>
      </Field>
      <TextField wide label="Onde ou com quem está" value={d.source} onChange={(v) => set({ source: v })} onCommit={(v) => commit({ source: v })} />
      <TextField wide label="O que ela revela" area rows={4} value={d.content} onChange={(v) => set({ content: v })} onCommit={(v) => commit({ content: v })} />
    </div>
  );
}
