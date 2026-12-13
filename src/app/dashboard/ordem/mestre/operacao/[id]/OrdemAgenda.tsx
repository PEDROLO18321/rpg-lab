"use client";

import { useId, useState } from "react";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

const A = "var(--accent)";
const AL = "var(--accent-light)";
const AB = "var(--border-accent)";

function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function OrdemAgenda({ api }: { api: OperacaoApi }) {
  const [value, setValue] = useState(toLocalInput(api.campaign.nextSessionAt));
  const dateId = useId();

  function save() { api.patch({ nextSessionAt: value ? new Date(value).toISOString() : null }); }
  function clear() { setValue(""); api.patch({ nextSessionAt: null }); }

  const next = api.campaign.nextSessionAt ? new Date(api.campaign.nextSessionAt) : null;
  const sessionsWithDate = api.campaign.sessions.filter((s) => s.sessionDate);

  const card: React.CSSProperties = { background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${AB}`, borderRadius: "var(--radius-xl)", padding: "20px 22px" };
  const labelStyle: React.CSSProperties = { display: "block", fontSize: "0.68rem", fontWeight: 700, color: A, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <h2 style={{ fontFamily: "var(--font-title), serif", fontSize: "1rem", fontWeight: 700, color: "var(--text)", display: "flex", alignItems: "center", gap: 10 }}>
        Agenda da Operação
      </h2>
      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: -10 }}>
        Marque o dia e a hora da próxima sessão para não esquecer.
      </p>

      {/* Next session */}
      <div style={card}>
        <label style={labelStyle} htmlFor={dateId}>Próxima Sessão</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <input id={dateId} type="datetime-local" title="Escolha o dia e a hora da próxima sessão" value={value} onChange={(e) => setValue(e.target.value)} style={{ padding: "9px 12px", background: "var(--surface-2)", border: `1px solid ${AB}`, borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem" }} />
          <button onClick={save} style={{ padding: "9px 18px", background: `linear-gradient(135deg, ${A} 0%, #b9b9c6 100%)`, color: "var(--on-accent)", border: "none", borderRadius: "var(--radius)", fontSize: "0.84rem", fontWeight: 700, cursor: "pointer" }}>Salvar data</button>
          {api.campaign.nextSessionAt && <button onClick={clear} style={{ padding: "9px 14px", background: "transparent", color: "var(--text-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "0.84rem", cursor: "pointer" }}>Limpar data</button>}
        </div>
        {next && (
          <p style={{ fontSize: "0.84rem", color: AL, marginTop: 12 }}>
            {next.toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
      </div>

      {/* Past/scheduled session dates */}
      {sessionsWithDate.length > 0 && (
        <div style={card}>
          <h3 style={labelStyle}>Sessões com data</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {sessionsWithDate.map((s) => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem", color: "var(--text-muted)", padding: "5px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--text)" }}>Sessão {s.number}{s.name ? ` · ${s.name}` : ""}</span>
                <span>{s.sessionDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
