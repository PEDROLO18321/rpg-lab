"use client";

import { useState } from "react";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";
import type { OrdemClue } from "@/lib/ordem/ordemCampaignClient";
import { Field } from "@/components/ui/Field";

const A = "var(--accent)";
const AL = "var(--accent-light)";
const AB = "var(--border-accent)";

const inputStyle: React.CSSProperties = {
  padding: "9px 12px", background: "var(--surface-2)", border: `1px solid ${AB}`, borderRadius: "var(--radius)",
  color: "var(--text)", fontSize: "0.86rem", width: "100%", boxSizing: "border-box",
};
const labelStyle: React.CSSProperties = {
  display: "block", fontSize: "0.68rem", fontWeight: 700, color: A, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4,
};

export function OrdemClues({ api }: { api: OperacaoApi }) {
  const clues = api.campaign.clues;
  const sessions = api.campaign.sessions;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"todas" | "reveladas" | "ocultas">("todas");

  async function add() {
    if (!title.trim()) return;
    await api.addChild("clues", { title: title.trim(), content: content.trim(), source: source.trim() });
    setTitle(""); setContent(""); setSource("");
  }

  const filtered = clues.filter((c) =>
    filter === "todas" ? true : filter === "reveladas" ? c.discovered : !c.discovered,
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div>
        <h2 style={{ fontFamily: "var(--font-title), serif", fontSize: "1rem", fontWeight: 700, color: "var(--text)", display: "flex", alignItems: "center", gap: 10 }}>
          Pistas & Evidências
        </h2>
        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 4 }}>
          Guarde aqui o que os agentes podem descobrir. Marque uma pista como <strong>revelada</strong> para ela aparecer na tela dos jogadores.
        </p>
      </div>

      {/* Add form */}
      <div style={{ padding: "18px 20px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${AB}`, borderRadius: "var(--radius-xl)" }}>
        <div className="op-clues-form-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, marginBottom: 12 }}>
          <div><Field label="Título" style={labelStyle}><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Bilhete rasgado" style={inputStyle} /></Field></div>
          <div><Field label="Onde ou como foi achada" style={labelStyle}><input value={source} onChange={(e) => setSource(e.target.value)} placeholder="Ex: Cena do crime, NPC X" style={inputStyle} /></Field></div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <Field label="Conteúdo" style={labelStyle}><textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Ex: Um endereço escrito à mão, com data de ontem" style={{ ...inputStyle, resize: "vertical", minHeight: 70 }} /></Field>
        </div>
        <button onClick={add} disabled={!title.trim()} style={{ padding: "9px 20px", background: title.trim() ? `linear-gradient(135deg, ${A} 0%, #b9b9c6 100%)` : "var(--surface-2)", color: title.trim() ? "var(--on-accent)" : "var(--text-muted)", border: "none", borderRadius: "var(--radius)", fontSize: "0.84rem", fontWeight: 700, cursor: title.trim() ? "pointer" : "not-allowed" }}>+ Adicionar Pista</button>
      </div>

      {/* Filter */}
      <div style={{ display: "flex", gap: 6 }}>
        {(["todas", "reveladas", "ocultas"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "6px 14px", borderRadius: "var(--radius-lg)", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer", background: filter === f ? "rgba(255,255,255,0.12)" : "var(--surface-2)", border: `1px solid ${filter === f ? AB : "var(--border)"}`, color: filter === f ? AL : "var(--text-muted)", textTransform: "capitalize" }}>{f}</button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <p style={{ fontSize: "0.84rem", color: "var(--text-subtle)", textAlign: "center", padding: "32px 0" }}>{filter === "todas" ? "Nenhuma pista ainda. Anote a primeira quando os jogadores descobrirem algo." : `Nenhuma pista ${filter === "reveladas" ? "revelada" : "oculta"} por enquanto.`}</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map((c: OrdemClue) => {
            const isOpen = expandedId === c.id;
            return (
              <div key={c.id} style={{ background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${c.discovered ? "rgba(125,211,168,0.35)" : "var(--border)"}`, borderRadius: "var(--radius-xl)", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px" }}>
                  <button onClick={() => api.editChild("clues", c.id, { discovered: !c.discovered })} title={c.discovered ? "Revelada para os jogadores. Clique para ocultar." : "Oculta dos jogadores. Clique para revelar."} aria-label={c.discovered ? `Ocultar a pista ${c.title}` : `Revelar a pista ${c.title}`} style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, cursor: "pointer", background: c.discovered ? "rgba(125,211,168,0.16)" : "var(--surface-2)", border: `1px solid ${c.discovered ? "#7dd3a8" : "var(--border)"}`, color: c.discovered ? "#7dd3a8" : "var(--text-subtle)", fontSize: "0.8rem" }}>{c.discovered ? "" : "∅"}</button>
                  <button onClick={() => setExpandedId(isOpen ? null : c.id)} style={{ flex: 1, textAlign: "left", background: "transparent", border: "none", cursor: "pointer", minWidth: 0 }}>
                    <p style={{ fontSize: "0.88rem", fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.title}</p>
                    {c.source && <p style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{c.source}</p>}
                  </button>
                  <span style={{ fontSize: "0.66rem", fontWeight: 700, color: c.discovered ? "#7dd3a8" : "var(--text-subtle)", flexShrink: 0 }}>{c.discovered ? "REVELADA" : "OCULTA"}</span>
                  <button onClick={() => api.removeChild("clues", c.id)} aria-label={`Excluir pista ${c.title}`} title="Excluir pista" style={{ padding: "4px 8px", background: "transparent", color: "var(--text-subtle)", border: "none", cursor: "pointer", fontSize: "0.8rem" }}>✕</button>
                </div>
                {isOpen && <ClueEditor api={api} clue={c} sessions={sessions} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ClueEditor({ api, clue, sessions }: { api: OperacaoApi; clue: OrdemClue; sessions: OperacaoApi["campaign"]["sessions"] }) {
  const [d, setD] = useState(clue);
  const set = (p: Partial<OrdemClue>) => setD((c) => ({ ...c, ...p }));
  const commit = (p: Partial<OrdemClue>) => api.editChild("clues", clue.id, p);
  return (
    <div style={{ padding: "0 16px 16px 16px", borderTop: "1px solid var(--border)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
      <div className="op-clues-form-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
        <div><Field label="Título" style={labelStyle}><input style={inputStyle} value={d.title} onChange={(e) => set({ title: e.target.value })} onBlur={(e) => commit({ title: e.target.value })} /></Field></div>
        <div><Field label="Sessão em que apareceu" style={labelStyle}><select style={{ ...inputStyle, cursor: "pointer" }} value={d.sessionId ?? ""} onChange={(e) => { const v = e.target.value || null; set({ sessionId: v }); commit({ sessionId: v }); }}>
            <option value="">Nenhuma</option>
            {sessions.map((s) => <option key={s.id} value={s.id}>Sessão {s.number}</option>)}
          </select></Field>
        </div>
      </div>
      <div><Field label="Onde ou como foi achada" style={labelStyle}><input style={inputStyle} value={d.source} onChange={(e) => set({ source: e.target.value })} onBlur={(e) => commit({ source: e.target.value })} /></Field></div>
      <div><Field label="Conteúdo" style={labelStyle}><textarea style={{ ...inputStyle, resize: "vertical", minHeight: 80 }} value={d.content} onChange={(e) => set({ content: e.target.value })} onBlur={(e) => commit({ content: e.target.value })} /></Field></div>
    </div>
  );
}
