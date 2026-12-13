"use client";

import { useState } from "react";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";
import type { OrdemClock } from "@/lib/ordem/ordemCampaignClient";
import { Field } from "@/components/ui/Field";

const A = "var(--accent)";
const AL = "var(--accent-light)";
const AB = "var(--border-accent)";

const KIND_COLOR: Record<OrdemClock["kind"], string> = {
  ameaca: "#e0524c", missao: "#7dd3a8", neutro: "#9aa0a6",
};
const KIND_LABEL: Record<OrdemClock["kind"], string> = {
  ameaca: "Ameaça", missao: "Missão", neutro: "Neutro",
};
const SEGMENT_OPTIONS = [4, 6, 8, 10, 12];

function ClockDial({ segments, filled, color, size = 84 }: { segments: number; filled: number; color: string; size?: number }) {
  const cx = size / 2, cy = size / 2, r = size / 2 - 4;
  const slices = Array.from({ length: segments }, (_, i) => {
    const a0 = (i / segments) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / segments) * 2 * Math.PI - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return { d: `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`, on: i < filled };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((s, i) => (
        <path key={i} d={s.d} fill={s.on ? color : "transparent"} fillOpacity={s.on ? 0.85 : 0} stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="1.6" />
    </svg>
  );
}

export function OrdemClocks({ api }: { api: OperacaoApi }) {
  const clocks = api.campaign.clocks;
  const [name, setName] = useState("");
  const [segments, setSegments] = useState(4);
  const [kind, setKind] = useState<OrdemClock["kind"]>("ameaca");

  async function add() {
    if (!name.trim()) return;
    await api.addChild("clocks", { name: name.trim(), segments, filled: 0, kind });
    setName("");
  }

  function tick(c: OrdemClock, delta: number) {
    const filled = Math.max(0, Math.min(c.segments, c.filled + delta));
    api.editChild("clocks", c.id, { filled });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div>
        <h2 style={{ fontFamily: "var(--font-title), serif", fontSize: "1rem", fontWeight: 700, color: "var(--text)", display: "flex", alignItems: "center", gap: 10 }}>
          Relógios de Tensão
        </h2>
        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 4 }}>
          Acompanhe o avanço de uma ameaça, ritual ou objetivo. Preencha um segmento a cada passo; quando o relógio completa, o desfecho acontece.
        </p>
      </div>

      {/* Add */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end", padding: "16px 20px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${AB}`, borderRadius: "var(--radius-xl)" }}>
        <div style={{ flex: "2 1 200px" }}>
          <Field label="Nome" style={{ display: "block", fontSize: "0.68rem", fontWeight: 700, color: A, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}><input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Ex: Ritual de invocação" style={{ padding: "9px 12px", background: "var(--surface-2)", border: `1px solid ${AB}`, borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem", width: "100%", boxSizing: "border-box" }} /></Field>
        </div>
        <div>
          <Field label="Segmentos (quantas etapas)" style={{ display: "block", fontSize: "0.68rem", fontWeight: 700, color: A, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}><select value={segments} onChange={(e) => setSegments(Number(e.target.value))} style={{ padding: "9px 12px", background: "var(--surface-2)", border: `1px solid ${AB}`, borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem", cursor: "pointer" }}>
            {SEGMENT_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></Field>
        </div>
        <div>
          <Field label="Tipo" style={{ display: "block", fontSize: "0.68rem", fontWeight: 700, color: A, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}><select value={kind} onChange={(e) => setKind(e.target.value as OrdemClock["kind"])} style={{ padding: "9px 12px", background: "var(--surface-2)", border: `1px solid ${AB}`, borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem", cursor: "pointer" }}>
            {(["ameaca", "missao", "neutro"] as const).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
          </select></Field>
        </div>
        <button onClick={add} disabled={!name.trim()} style={{ padding: "9px 20px", background: name.trim() ? `linear-gradient(135deg, ${A} 0%, #b9b9c6 100%)` : "var(--surface-2)", color: name.trim() ? "var(--on-accent)" : "var(--text-muted)", border: "none", borderRadius: "var(--radius)", fontSize: "0.84rem", fontWeight: 700, cursor: name.trim() ? "pointer" : "not-allowed" }}>+ Criar relógio</button>
      </div>

      {/* Grid */}
      {clocks.length === 0 ? (
        <p style={{ fontSize: "0.84rem", color: "var(--text-subtle)", textAlign: "center", padding: "32px 0" }}>Nenhum relógio ainda. Crie o primeiro para acompanhar uma ameaça ou objetivo.</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
          {clocks.map((c: OrdemClock) => {
            const color = KIND_COLOR[c.kind];
            const done = c.filled >= c.segments;
            return (
              <div key={c.id} style={{ padding: "18px 16px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${done ? color : "var(--border)"}`, borderRadius: "var(--radius-xl)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                  <span style={{ fontSize: "0.66rem", fontWeight: 700, color, background: `${color}1a`, border: `1px solid ${color}55`, borderRadius: "var(--radius-xs)", padding: "2px 8px" }}>{KIND_LABEL[c.kind]}</span>
                  <button onClick={() => api.removeChild("clocks", c.id)} aria-label={`Excluir relógio ${c.name}`} title="Excluir relógio" style={{ padding: "2px 6px", background: "transparent", color: "var(--text-subtle)", border: "none", cursor: "pointer", fontSize: "0.8rem" }}>✕</button>
                </div>
                <ClockDial segments={c.segments} filled={c.filled} color={color} />
                <p style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--text)", textAlign: "center", lineHeight: 1.3 }}>{c.name}</p>
                <p style={{ fontSize: "0.74rem", color: done ? color : "var(--text-muted)", fontWeight: 700 }}>{c.filled}/{c.segments}{done ? " — completo!" : ""}</p>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => tick(c, -1)} aria-label={`Tirar um segmento de ${c.name}`} title="Tirar um segmento" style={{ width: 34, height: 30, borderRadius: "var(--radius)", background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-muted)", cursor: "pointer", fontSize: "1rem", fontWeight: 700 }}>−</button>
                  <button onClick={() => tick(c, 1)} aria-label={`Preencher um segmento de ${c.name}`} title="Preencher um segmento" style={{ width: 34, height: 30, borderRadius: "var(--radius)", background: `${color}1a`, border: `1px solid ${color}55`, color, cursor: "pointer", fontSize: "1rem", fontWeight: 700 }}>+</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
