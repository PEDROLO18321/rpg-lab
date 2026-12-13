"use client";

import { useState } from "react";
import { RULES_REFERENCE } from "@/lib/dnd/rulesReference";

export function CampaignGuide() {
  const [open, setOpen] = useState<string | null>(RULES_REFERENCE[0].id);

  const card: React.CSSProperties = { background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", overflow: "hidden" };

  function goTo(id: string) {
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(`regra-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <h2 style={{ fontFamily: "var(--font-title), serif", fontSize: "1rem", fontWeight: 700, color: "var(--text)", display: "flex", alignItems: "center", gap: 10 }}>
        Referência de regras
      </h2>
      <p style={{ fontSize: "0.8rem", color: "var(--text-subtle)", marginTop: -6 }}>
        Resumo das regras do SRD 5.1 para consulta durante a sessão.
      </p>

      <nav aria-label="Seções da referência de regras" style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {RULES_REFERENCE.map((s) => {
          const active = open === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(s.id)}
              aria-current={active ? "true" : undefined}
              style={{
                padding: "4px 12px", borderRadius: "var(--radius)", fontSize: "0.74rem", fontWeight: 700,
                cursor: "pointer", fontFamily: "inherit",
                background: active ? "var(--accent-dim)" : "var(--surface-2)",
                border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`,
                color: active ? "var(--accent-light)" : "var(--text-muted)",
              }}
            >
              {s.title}
            </button>
          );
        })}
      </nav>

      {RULES_REFERENCE.map((s) => {
        const active = open === s.id;
        const panelId = `regra-${s.id}-painel`;
        return (
          <section key={s.id} id={`regra-${s.id}`} style={{ ...card, scrollMarginTop: 16 }}>
            <button
              type="button"
              onClick={() => setOpen(active ? null : s.id)}
              aria-expanded={active}
              aria-controls={panelId}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}
            >
              <span>
                <span style={{ display: "block", fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>{s.title}</span>
                {s.note && <span style={{ display: "block", fontSize: "0.74rem", color: "var(--text-subtle)" }}>{s.note}</span>}
              </span>
              <span aria-hidden="true" style={{ color: "var(--text-subtle)", fontSize: "0.82rem", transform: active ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.22s" }}>▾</span>
            </button>

            {active && (
              <div id={panelId} style={{ padding: "0 20px 18px", display: "flex", flexDirection: "column", gap: 16 }}>
                {s.blocks.map((b, bi) => (
                  <div key={bi}>
                    {b.heading && (
                      <h3 style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--accent-light)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8, paddingTop: 4, borderTop: "1px solid var(--border-accent)" }}>{b.heading}</h3>
                    )}
                    {b.intro && <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 10, fontStyle: "italic" }}>{b.intro}</p>}
                    <dl style={{ display: "flex", flexDirection: "column", gap: 7, margin: 0 }}>
                      {b.rows.map((r, ri) => (
                        <div key={ri} style={{ display: "flex", flexWrap: "wrap", gap: "2px 10px", alignItems: "baseline", fontSize: "0.82rem", lineHeight: 1.5 }}>
                          <dt style={{ fontWeight: 700, color: "var(--text)", minWidth: 156, flex: "0 1 156px" }}>{r.term}</dt>
                          <dd style={{ color: "var(--text-muted)", flex: "1 1 260px", margin: 0 }}>{r.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
