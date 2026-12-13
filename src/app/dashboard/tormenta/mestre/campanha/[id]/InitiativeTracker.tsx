"use client";

import "../../../tormenta-responsive.css";
import { useState } from "react";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import type { TormentaCombatant } from "@/lib/tormenta/tormentaCampaignClient";
import { InitiativeValue } from "@/components/party/InitiativeValue";
import { parseJsonField } from "@/lib/characterTransfer";
import { CONDITIONS, CONDITION_BY_ID } from "@/lib/tormenta/conditions";
import { aplicar, expirar, lerCondicao, remover, situacao } from "@/lib/tormenta/rodadas";

const ACCENT = "var(--accent)";
const ACCENT_LIGHT = "var(--accent-light)";
const ACCENT_DIM = "var(--accent-dim)";
const ACCENT_BORD = "var(--border-accent)";

function rollD20() { return Math.floor(Math.random() * 20) + 1; }

const btnBase: React.CSSProperties = { height: 26, background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius)", cursor: "pointer", fontSize: "0.72rem", fontWeight: 700, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 5px", color: "var(--text-muted)", transition: "all 0.15s" };
const inputStyle: React.CSSProperties = { padding: "9px 12px", background: "var(--surface-2)", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem", width: "100%", boxSizing: "border-box" };

function parseConditions(json: unknown): string[] {
  const v = parseJsonField<unknown>(json, []);
  return Array.isArray(v) ? (v as string[]) : [];
}

export function InitiativeTracker({ api }: { api: TormentaApi }) {
  const combatants = api.campaign.combatants;
  const [name, setName] = useState("");
  const [initVal, setInitVal] = useState("");
  const [pv, setPv] = useState("");
  const [pm, setPm] = useState("");
  const [defense, setDefense] = useState("");
  const [isPlayer, setIsPlayer] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const chave = `rpglab:t20:rodada:${api.campaign.id}`;
  const [round, setRoundState] = useState(() => {
    try { return Number(localStorage.getItem(chave)) || 1; } catch { return 1; }
  });
  const setRound = (n: number | ((r: number) => number)) => setRoundState((r) => {
    const v = typeof n === "function" ? n(r) : n;
    try { localStorage.setItem(chave, String(v)); } catch { /* sem storage */ }
    return v;
  });
  const [condFor, setCondFor] = useState<string | null>(null);
  const [duracao, setDuracao] = useState("");
  const [log, setLog] = useState<string[]>([]);

  async function add() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const initiative = initVal !== "" ? Number(initVal) : rollD20();
    const pvNum = pv !== "" ? Number(pv) : null;
    const pmNum = pm !== "" ? Number(pm) : null;
    await api.addChild("combatants", {
      name: trimmed, initiative, pv: pvNum, maxPv: pvNum, pm: pmNum, maxPm: pmNum,
      defense: defense !== "" ? Number(defense) : null, conditions: [], isPlayer, order: combatants.length,
    });
    setName(""); setInitVal(""); setPv(""); setPm(""); setDefense(""); setIsPlayer(false);
  }

  function sortByInit() {
    const sorted = [...combatants].sort((a, b) => b.initiative - a.initiative);
    for (let i = 0; i < sorted.length; i++) if (sorted[i].order !== i) api.editChild("combatants", sorted[i].id, { order: i });
  }

  function nextTurn() {
    if (combatants.length === 0) return;
    if (activeId === null) { setActiveId(combatants[0].id); return; }
    const idx = combatants.findIndex((c) => c.id === activeId);
    const nextIdx = (idx + 1) % combatants.length;
    if (nextIdx === 0) {
      // Fim da rodada: condições com duração que acabaram saem sozinhas.
      const msgs: string[] = [];
      for (const c of combatants) {
        const { restantes, expiradas } = expirar(parseConditions(c.conditions), round);
        if (expiradas.length) {
          api.editChild("combatants", c.id, { conditions: restantes });
          msgs.push(`${c.name}: ${expiradas.map((id) => CONDITION_BY_ID[id]?.name ?? id).join(", ")} terminou`);
        }
      }
      setLog(msgs);
      setRound((r) => r + 1);
    }
    setActiveId(combatants[nextIdx].id);
  }

  function adjust(c: TormentaCombatant, field: "pv" | "pm", delta: number) {
    if (c[field] === null) return;
    const max = field === "pv" ? c.maxPv : c.maxPm;
    let next = (c[field] as number) + delta;
    next = Math.max(0, next);
    if (max !== null) next = Math.min(max, next);
    api.editChild("combatants", c.id, { [field]: next });
  }
  function addCondition(c: TormentaCombatant, id: string) {
    const n = duracao.trim() === "" ? null : Math.max(1, Number(duracao) || 1);
    api.editChild("combatants", c.id, { conditions: aplicar(parseConditions(c.conditions), id, round, n) });
  }
  function removeCondition(c: TormentaCombatant, id: string) {
    api.editChild("combatants", c.id, { conditions: remover(parseConditions(c.conditions), id) });
  }

  function vital(c: TormentaCombatant, field: "pv" | "pm", label: string) {
    const cur = c[field];
    const max = field === "pv" ? c.maxPv : c.maxPm;
    if (cur === null || max === null) return null;
    const pct = max > 0 ? Math.max(0, cur / max) : 0;
    const color = field === "pv" ? (pct < 0.3 ? "#f87171" : pct < 0.6 ? "#fbbf24" : "#4ade80") : "#60a5fa";
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 3, flexShrink: 0 }}>
        <span style={{ fontSize: "0.6rem", color: "var(--text-subtle)", marginRight: 2 }}>{label}</span>
        <button onClick={() => adjust(c, field, -1)} style={{ ...btnBase, color, borderColor: `${color}44`, background: `${color}14`, width: 24 }}>−</button>
        <div style={{ minWidth: 46, textAlign: "center" }}>
          <p style={{ fontSize: "0.8rem", fontWeight: 700, color }}>{cur}/{max}</p>
          <div style={{ height: 3, background: "var(--surface-2)", borderRadius: 2, marginTop: 2 }}><div style={{ height: "100%", width: `${pct * 100}%`, background: color, borderRadius: 2, transition: "width 0.3s" }} /></div>
        </div>
        <button onClick={() => adjust(c, field, 1)} style={{ ...btnBase, color, borderColor: `${color}44`, background: `${color}14`, width: 24 }}>+</button>
      </div>
    );
  }

  return (
    <div>
      {/* Add combatant */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 420px", padding: "16px 20px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-xl)" }}>
          <p style={{ fontSize: "0.72rem", fontWeight: 700, color: ACCENT_LIGHT, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>Adicionar Combatente</p>
          <div className="tm-initiative-add-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 8, marginBottom: 10 }}>
            <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Ex: Goblin Arqueiro" style={inputStyle} />
            <input type="number" value={initVal} onChange={(e) => setInitVal(e.target.value)} placeholder="Inic" title="Iniciativa (vazio = d20)" style={inputStyle} />
            <input type="number" value={pv} onChange={(e) => setPv(e.target.value)} placeholder="PV" style={inputStyle} />
            <input type="number" value={pm} onChange={(e) => setPm(e.target.value)} placeholder="PM" title="Pontos de Mana" style={inputStyle} />
            <input type="number" value={defense} onChange={(e) => setDefense(e.target.value)} placeholder="Defesa" style={inputStyle} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.82rem", color: "var(--text-muted)", cursor: "pointer" }}>
              <input type="checkbox" checked={isPlayer} onChange={(e) => setIsPlayer(e.target.checked)} /> Jogador (PC)
            </label>
            <button onClick={add} disabled={!name.trim()} style={{ padding: "9px 20px", background: name.trim() ? `linear-gradient(135deg, ${ACCENT_LIGHT} 0%, ${ACCENT} 100%)` : "var(--surface-2)", color: name.trim() ? "var(--on-accent)" : "var(--text-muted)", border: "none", borderRadius: "var(--radius)", fontSize: "0.86rem", fontWeight: 700, cursor: name.trim() ? "pointer" : "not-allowed" }}>+ Adicionar</button>
          </div>
        </div>
      </div>

      {combatants.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
          <button onClick={sortByInit} style={{ padding: "8px 16px", background: ACCENT_DIM, color: ACCENT_LIGHT, border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius)", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>↕ Ordenar por Iniciativa</button>
          <button onClick={nextTurn} style={{ padding: "8px 16px", background: ACCENT_DIM, color: ACCENT_LIGHT, border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius)", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>▶ Próximo Turno</button>
          <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 700 }}>Rodada {round}</span>
          <button onClick={() => { setActiveId(null); setRound(1); setLog([]); }} style={{ padding: "8px 14px", background: "transparent", color: "var(--text-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "0.82rem", cursor: "pointer", marginLeft: "auto" }}>Reiniciar rodadas</button>
        </div>
      )}

      {log.length > 0 && (
        <div role="status" style={{ marginBottom: 12, padding: "8px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "0.76rem", color: "var(--text-muted)" }}>
          Fim da rodada {round - 1}: {log.join(" · ")}
        </div>
      )}

      {combatants.length === 0 ? (
        <p style={{ fontSize: "0.86rem", color: "var(--text-subtle)", textAlign: "center", padding: "40px 0" }}>Nenhum combatente. Adicione personagens, monstros ou NPCs acima.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {combatants.map((c) => {
            const isActive = c.id === activeId;
            const conds = parseConditions(c.conditions);
            const sit = situacao(conds, c.defense);
            return (
              <div key={c.id} style={{ background: isActive ? ACCENT_DIM : "var(--surface)", border: `1px solid ${isActive ? ACCENT_BORD : "var(--border)"}`, borderRadius: "var(--radius-xl)", transition: "all 0.2s", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", flexWrap: "wrap" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: isActive ? ACCENT : "transparent", border: `2px solid ${isActive ? ACCENT : "var(--border)"}`, flexShrink: 0 }} />
                  <div style={{ minWidth: 36, height: 36, borderRadius: "var(--radius)", background: isActive ? ACCENT_DIM : c.isPlayer ? "rgba(99,179,237,0.1)" : "var(--surface-2)", border: `1px solid ${isActive ? ACCENT_BORD : c.isPlayer ? "rgba(99,179,237,0.25)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.82rem", fontWeight: 700, color: isActive ? ACCENT_LIGHT : c.isPlayer ? "#63b3ed" : "var(--text-muted)", flexShrink: 0 }}><InitiativeValue api={api} field="initiative" combatant={c} /></div>
                  <div style={{ flex: 1, minWidth: 90 }}>
                    <p style={{ fontSize: "0.88rem", fontWeight: 700, color: isActive ? ACCENT_LIGHT : "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</p>
                    <p style={{ fontSize: "0.68rem", color: "var(--text-subtle)" }}>{c.isPlayer ? "Jogador" : "Monstro/NPC"}
                      {c.defense !== null && (sit.modDefesa !== 0
                        ? <> · Defesa <s style={{ opacity: 0.6 }}>{c.defense}</s> <b style={{ color: "#fbbf24" }} title="Com as condições, pela regra de acúmulo de efeitos">{sit.defesaEfetiva}</b></>
                        : ` · Defesa ${c.defense}`)}</p>
                  </div>

                  {vital(c, "pv", "PV")}
                  {vital(c, "pm", "PM")}

                  <button onClick={() => setCondFor(condFor === c.id ? null : c.id)} title="Condições" style={{ ...btnBase, height: 30, padding: "0 10px", color: conds.length ? "#fbbf24" : "var(--text-muted)", borderColor: conds.length ? "#fbbf2444" : "var(--border)" }}>{conds.length || ""}</button>
                  <button onClick={() => api.removeChild("combatants", c.id)} style={{ padding: "4px 8px", background: "transparent", color: "var(--text-subtle)", border: "none", cursor: "pointer", fontSize: "0.8rem", flexShrink: 0 }}>✕</button>
                </div>

                {conds.length > 0 && (
                  <div style={{ padding: "0 14px 10px 30px", display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {conds.map((raw, i) => {
                        const { id, ate } = lerCondicao(raw);
                        const cd = CONDITION_BY_ID[id]; if (!cd) return null;
                        const resta = ate === null ? "cena" : `${Math.max(0, ate - round + 1)} rod.`;
                        return <span key={`${raw}-${i}`} title={cd.desc} style={{ display: "flex", alignItems: "center", gap: 4, padding: "2px 8px", background: "#fbbf241a", border: "1px solid #fbbf2455", borderRadius: "var(--radius-xs)", fontSize: "0.7rem", color: "#fbbf24", fontWeight: 700 }}>{cd.name}<span style={{ fontWeight: 500, opacity: 0.8 }}>· {resta}</span><button onClick={() => removeCondition(c, id)} aria-label={`Remover ${cd.name}`} style={{ background: "transparent", border: "none", color: "#fbbf24", cursor: "pointer", fontSize: "0.75rem", lineHeight: 1, padding: 0 }}>×</button></span>;
                      })}
                      {sit.ativas.filter((id) => !conds.some((r) => lerCondicao(r).id === id)).map((id) => (
                        <span key={`d-${id}`} title={CONDITION_BY_ID[id]?.desc} style={{ padding: "2px 8px", border: "1px dashed #fbbf2455", borderRadius: "var(--radius-xs)", fontSize: "0.7rem", color: "#fbbf24bb" }}>{CONDITION_BY_ID[id]?.name ?? id} (derivada)</span>
                      ))}
                    </div>
                    {sit.avisos.map((a) => (
                      <p key={a} role="status" style={{ fontSize: "0.72rem", color: "var(--danger)", fontWeight: 700 }}>{a}</p>
                    ))}
                  </div>
                )}

                {condFor === c.id && (
                  <div style={{ padding: "10px 14px 14px 30px", borderTop: "1px solid var(--border)" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <p style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Aplicar condição</p>
                      <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.72rem", color: "var(--text-muted)" }}>
                        por
                        <input type="number" min={1} value={duracao} onChange={(e) => setDuracao(e.target.value)} placeholder="cena" style={{ ...inputStyle, width: 70, padding: "4px 8px" }} />
                        rodadas
                      </label>
                    </div>
                    <p style={{ fontSize: "0.68rem", color: "var(--text-subtle)", marginBottom: 8 }}>Clicar de novo numa condição ativa aplica outra vez (ex.: fatigado duas vezes vira exausto).</p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                      {CONDITIONS.map((cd) => {
                        const on = conds.some((r) => lerCondicao(r).id === cd.id);
                        return <button key={cd.id} title={cd.desc} onClick={() => addCondition(c, cd.id)} style={{ padding: "3px 9px", borderRadius: "var(--radius-xs)", fontSize: "0.7rem", fontWeight: 700, cursor: "pointer", background: on ? "#fbbf242a" : "var(--surface-2)", border: `1px solid ${on ? "#fbbf24" : "var(--border)"}`, color: on ? "#fbbf24" : "var(--text-muted)" }}>{cd.name}</button>;
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
