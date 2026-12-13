"use client";

import { useState, useMemo } from "react";
import { BESTIARY, type CthulhuCreature } from "@/lib/cthulhu/bestiary";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";
import "../../../cthulhu-responsive.css";

interface Props { api: CthulhuApi; }

const TYPES = [...new Set(BESTIARY.map((c) => c.type))];
const HP_OPTIONS = [
  { id: "Todos" },
  { id: "1-10", min: 0, max: 10 },
  { id: "11-20", min: 11, max: 20 },
  { id: "21-50", min: 21, max: 50 },
  { id: "51+", min: 51, max: Infinity },
];

export function CthulhuBestiary({ api }: Props) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("Todos");
  const [hpFilter, setHpFilter] = useState("Todos");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [addTarget, setAddTarget] = useState<string | null>(null);
  const [addDex, setAddDex] = useState("");

  async function addToInitiative(creature: CthulhuCreature) {
    const dex = addDex !== "" ? Number(addDex) : creature.dex;
    await api.addChild("combatants", {
      name: creature.name, dex, hp: creature.hp, maxHp: creature.hp,
      san: null, maxSan: null, mp: null, maxMp: null, conditions: [], isPlayer: false,
      order: api.campaign.combatants.length,
    });
    setAddTarget(null);
    setAddDex("");
  }

  const filtered = useMemo(() => {
    return BESTIARY.filter((c) => {
      if (search && !c.name.toLowerCase().includes(search.toLowerCase()) && !c.description.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== "Todos" && c.type !== typeFilter) return false;
      const hp = HP_OPTIONS.find((h) => h.id === hpFilter);
      if (hp && "min" in hp && hp.min !== undefined && hp.max !== undefined && (c.hp < hp.min || c.hp > hp.max)) return false;
      return true;
    });
  }, [search, typeFilter, hpFilter]);

  const sanColor = (san: string) => {
    const match = san.match(/(\d+)/);
    if (!match) return "var(--text-muted)";
    const n = Number(match[1]);
    return n >= 6 ? "#f87171" : n >= 3 ? "#fbbf24" : "var(--accent)";
  };

  return (
    <div>
      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar criatura..."
          style={{ flex: 1, minWidth: 180, padding: "9px 14px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border-accent)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem" }}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{ padding: "9px 12px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.84rem", cursor: "pointer" }}
        >
          <option value="Todos">Todos os Tipos</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select
          value={hpFilter}
          onChange={(e) => setHpFilter(e.target.value)}
          style={{ padding: "9px 12px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.84rem", cursor: "pointer" }}
        >
          {HP_OPTIONS.map((h) => <option key={h.id} value={h.id}>{h.id === "Todos" ? "Todos os PV" : `PV ${h.id}`}</option>)}
        </select>
      </div>

      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginBottom: 16 }}>
        {filtered.length} criatura{filtered.length !== 1 ? "s" : ""} encontrada{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Creature list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filtered.map((creature) => {
          const isOpen = expanded === creature.name;
          return (
            <div key={creature.name} style={{ background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${isOpen ? "var(--border-accent)" : "var(--border)"}`, borderRadius: "var(--radius-xl)", overflow: "hidden", transition: "border-color 0.2s" }}>
              {/* Header */}
              <div style={{ display: "flex", alignItems: "center" }}>
                <button
                  onClick={() => setExpanded(isOpen ? null : creature.name)}
                  style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}
                >
                  {/* San indicator */}
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: sanColor(creature.san), boxShadow: `0 0 6px ${sanColor(creature.san)}88`, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>{creature.name}</p>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>
                      {creature.type} · {creature.origin}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-xs)", padding: "2px 8px" }}>
                      PV {creature.hp}
                    </span>
                    <span style={{ fontSize: "0.7rem", color: sanColor(creature.san), background: "var(--surface-2)", border: `1px solid ${sanColor(creature.san)}44`, borderRadius: "var(--radius-xs)", padding: "2px 8px" }}>
                      SAN {creature.san}
                    </span>
                    <span style={{ color: "var(--text-subtle)", fontSize: "0.82rem", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.22s" }}>▾</span>
                  </div>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setAddTarget(addTarget === creature.name ? null : creature.name); setAddDex(""); }}
                  title="Adicionar à Ordem de Ação"
                  style={{ margin: "0 12px", padding: "6px 12px", background: addTarget === creature.name ? "color-mix(in srgb, var(--accent) 22%, transparent)" : "var(--accent-dim)", color: "var(--accent)", border: "1px solid var(--border-accent)", borderRadius: "var(--radius)", fontSize: "0.7rem", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}
                >
                  Ordem
                </button>
              </div>

              {/* Add to initiative popover */}
              {addTarget === creature.name && (
                <div style={{ padding: "12px 20px", borderTop: "1px solid var(--border-accent)", background: "color-mix(in srgb, var(--accent) 8%, transparent)", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", flexShrink: 0 }}>
                    DEX para ordem <span style={{ color: "var(--text-subtle)" }}>(vazio = {creature.dex})</span>
                  </p>
                  <input
                    type="number"
                    value={addDex}
                    onChange={(e) => setAddDex(e.target.value)}
                    placeholder={String(creature.dex)}
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && addToInitiative(creature)}
                    style={{ width: 80, padding: "6px 10px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.84rem" }}
                  />
                  <button onClick={() => addToInitiative(creature)} style={{ padding: "6px 14px", background: "var(--accent-dim)", color: "var(--accent)", border: "1px solid var(--border-accent)", borderRadius: "var(--radius)", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer" }}>
                    + Adicionar
                  </button>
                  <button onClick={() => setAddTarget(null)} style={{ padding: "6px 10px", background: "transparent", color: "var(--text-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "0.78rem", cursor: "pointer" }}>
                    Cancelar
                  </button>
                </div>
              )}

              {/* Expanded stats */}
              {isOpen && (
                <div style={{ padding: "0 20px 20px", borderTop: "1px solid var(--border)" }}>
                  {/* Attributes grid */}
                  <div className="cth-bestiary-grid" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, margin: "16px 0 14px" }}>
                    {[["FOR", creature.str], ["CON", creature.con], ["TAM", creature.siz], ["DES", creature.dex], ["INT", creature.int], ["POD", creature.pow], ["PV", creature.hp]].map(([label, val]) => (
                      <div key={label} style={{ textAlign: "center", padding: "8px 4px", background: "var(--surface-2)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                        <p style={{ fontSize: "0.56rem", fontWeight: 700, color: "var(--text-subtle)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 3 }}>{label}</p>
                        <p style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--text)" }}>{val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="cth-bestiary-detail-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div style={{ padding: "10px 14px", background: "var(--surface-2)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                      <p style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Movimento</p>
                      <p style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>{creature.mov}</p>
                    </div>
                    <div style={{ padding: "10px 14px", background: "rgba(248,113,113,0.06)", borderRadius: "var(--radius)", border: "1px solid rgba(248,113,113,0.2)" }}>
                      <p style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--danger)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Perda de Sanidade</p>
                      <p style={{ fontSize: "0.84rem", color: sanColor(creature.san), fontWeight: 700 }}>{creature.san}</p>
                    </div>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <p style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Ataques</p>
                    <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{creature.attacks}</p>
                  </div>

                  <div style={{ marginBottom: creature.special ? 12 : 0 }}>
                    <p style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Descrição</p>
                    <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.7 }}>{creature.description}</p>
                  </div>

                  {creature.special && (
                    <div style={{ padding: "10px 14px", background: "var(--accent-dim)", borderRadius: "var(--radius)", border: "1px solid var(--border-accent)", marginTop: 12 }}>
                      <p style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5 }}>Habilidades Especiais</p>
                      <p style={{ fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{creature.special}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p style={{ textAlign: "center", color: "var(--text-subtle)", fontSize: "0.9rem", padding: "48px 0" }}>
          Nenhuma criatura encontrada com esses filtros.
        </p>
      )}
    </div>
  );
}
