"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { BESTIARY, buscar, familias, type Criatura } from "@/lib/tormenta/bestiary";

const ACCENT = "var(--accent)";
const ACCENT_LIGHT = "var(--accent-light)";
const ACCENT_DIM = "var(--accent-dim)";
const ACCENT_BORD = "var(--border-accent)";
const POR_PAGINA = 60;

const ATTR_KEYS: { key: keyof Criatura["atributos"]; label: string }[] = [
  { key: "for", label: "For" }, { key: "des", label: "Des" }, { key: "con", label: "Con" },
  { key: "int", label: "Int" }, { key: "sab", label: "Sab" }, { key: "car", label: "Car" },
];

const TIPOS = [...new Set(BESTIARY.map((c) => c.tipo).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
const FAMILIAS = familias();
// Ids de pares JdA/Ameaças: a versão -jda só é escondida se a -ameacas existe de fato.
const IDS = new Set(BESTIARY.map((c) => c.id));
const temVersaoAmeacas = (c: Criatura) => c.id.endsWith("-jda") && IDS.has(c.id.replace(/-jda$/, "-ameacas"));

const FONTE_NOME = { JdA: "Livro Básico (Jogo do Ano)", "Ameaças": "Ameaças de Arton" } as const;

const sinal = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

function ndCor(nd: number) {
  if (nd <= 1) return "#4ade80";
  if (nd <= 4) return "#fbbf24";
  if (nd <= 10) return "#fb923c";
  if (nd <= 20) return "#f87171";
  return "#ffc857";
}

const campo: React.CSSProperties = { minWidth: 0, padding: "9px 12px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem", boxSizing: "border-box", width: "100%" };

function Linha({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <p style={{ fontSize: "0.82rem", color: "var(--text)", lineHeight: 1.55, margin: "0 0 6px" }}>
      <strong style={{ color: ACCENT_LIGHT }}>{rotulo}</strong> {children}
    </p>
  );
}

function FichaCriatura({ c, api, onClose }: { c: Criatura; api: TormentaApi; onClose: () => void }) {
  const fechar = useRef<HTMLButtonElement>(null);
  const [qtd, setQtd] = useState(0);
  const [ultima, setUltima] = useState<number | null>(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    fechar.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    // Sem isso a página de trás rola junto com a ficha no celular.
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = anterior; };
  }, [onClose]);

  async function adicionar() {
    const d20 = Math.floor(Math.random() * 20) + 1;
    const initiative = d20 + c.iniciativa;
    setErro(false);
    try {
      await api.addChild("combatants", {
        name: c.nome, initiative, pv: c.pv, maxPv: c.pv, pm: c.pm ?? null, maxPm: c.pm ?? null,
        defense: c.defesa, conditions: [], isPlayer: false, order: api.campaign.combatants.length,
      });
      setQtd((n) => n + 1);
      setUltima(initiative);
    } catch {
      setErro(true);
    }
  }

  const tipoLinha = `${c.tipo}${c.subtipo ? ` (${c.subtipo})` : ""} ${c.tamanho}`;
  const divisor = <div style={{ height: 1, background: ACCENT_BORD, margin: "10px 0" }} />;
  const nomeAtq = (t: string) => (t === "corpo a corpo" ? "Corpo a Corpo" : "À Distância");

  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex" }}>
      <div onClick={onClose} aria-hidden="true" style={{ flex: 1, background: "rgba(0,0,0,0.6)", minWidth: 0 }} />
      <div
        role="dialog" aria-modal="true" aria-label={`Ficha: ${c.nome}`}
        style={{ width: "min(560px, 100%)", flexShrink: 0, height: "100dvh", overflowY: "auto", overflowX: "hidden", boxSizing: "border-box", padding: "18px 16px 28px", background: "var(--surface)", borderLeft: `1px solid ${ACCENT_BORD}`, boxShadow: "-8px 0 32px rgba(0,0,0,0.4)", overflowWrap: "anywhere" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <h2 style={{ fontFamily: "var(--font-title), serif", fontVariant: "small-caps", letterSpacing: "0.04em", fontSize: "1.35rem", fontWeight: 700, color: ACCENT_LIGHT, lineHeight: 1.2, margin: 0, minWidth: 0 }}>
            {c.nome}
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <span style={{ fontFamily: "var(--font-title), serif", fontVariant: "small-caps", fontWeight: 700, fontSize: "1rem", color: ndCor(c.nd) }}>ND {c.ndTexto}</span>
            <button ref={fechar} onClick={onClose} aria-label="Fechar ficha" style={{ padding: "4px 8px", background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", cursor: "pointer", fontSize: "0.9rem" }}>✕</button>
          </div>
        </div>
        <p style={{ fontSize: "0.82rem", fontStyle: "italic", color: "var(--text-muted)", margin: "4px 0 0" }}>
          {tipoLinha}{c.papel && ` · ${c.papel}`}
        </p>
        {divisor}

        <Linha rotulo="Iniciativa">{sinal(c.iniciativa)}, <strong style={{ color: ACCENT_LIGHT }}>Percepção</strong> {sinal(c.percepcao)}{c.percepcaoNota && ` ${c.percepcaoNota}`}{c.sentidos.length > 0 && `, ${c.sentidos.join(", ")}`}</Linha>
        <Linha rotulo="Defesa">{c.defesa}{c.defesaNota && ` ${c.defesaNota}`}, <strong style={{ color: ACCENT_LIGHT }}>Fort</strong> {sinal(c.fort)}, <strong style={{ color: ACCENT_LIGHT }}>Ref</strong> {sinal(c.ref)}, <strong style={{ color: ACCENT_LIGHT }}>Von</strong> {sinal(c.von)}{c.resistencias && `, ${c.resistencias}`}</Linha>
        <Linha rotulo="Pontos de Vida">{c.pv}{c.pvNota && ` ${c.pvNota}`}{c.pm !== undefined && <>, <strong style={{ color: ACCENT_LIGHT }}>Pontos de Mana</strong> {c.pm}</>}</Linha>
        <Linha rotulo="Deslocamento">{c.deslocamento}</Linha>

        {c.ataques.length > 0 && divisor}
        {c.ataques.map((a, i) => <Linha key={i} rotulo={nomeAtq(a.tipo)}>{a.texto}</Linha>)}

        {c.habilidades.length > 0 && divisor}
        {c.habilidades.map((h, i) => <Linha key={i} rotulo={`${h.nome}.`}>{h.texto}</Linha>)}

        {divisor}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: 4, marginBottom: 10 }}>
          {ATTR_KEYS.map(({ key, label }) => {
            const v = c.atributos[key];
            return (
              <div key={key} style={{ textAlign: "center", padding: "6px 2px", background: "var(--surface-2)", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius)" }}>
                <p style={{ fontSize: "0.62rem", fontWeight: 700, color: ACCENT_LIGHT, textTransform: "uppercase", margin: 0 }}>{label}</p>
                <p style={{ fontSize: "0.92rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>{v === null ? "—" : v}</p>
              </div>
            );
          })}
        </div>

        {c.pericias && <Linha rotulo="Perícias">{c.pericias}</Linha>}
        {c.equipamento && <Linha rotulo="Equipamento">{c.equipamento}</Linha>}
        <Linha rotulo="Tesouro">{c.tesouro || "—"}</Linha>
        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: "10px 0 0" }}>
          {FONTE_NOME[c.source]}, p. {c.page} · {c.familia}
        </p>
        {divisor}

        <button
          onClick={adicionar}
          style={{ width: "100%", padding: "11px 16px", background: `linear-gradient(135deg, ${ACCENT_LIGHT} 0%, ${ACCENT} 100%)`, color: "var(--on-accent)", border: "none", borderRadius: "var(--radius)", fontSize: "0.86rem", fontWeight: 700, cursor: "pointer" }}
        >
          + Adicionar às Rodadas
        </button>
        <p role="status" style={{ minHeight: "1.2em", fontSize: "0.78rem", margin: "8px 0 0", color: erro ? "#f87171" : "#4ade80" }}>
          {erro ? "Não foi possível adicionar. Tente de novo." : qtd > 0 ? `✓ Adicionado às Rodadas (iniciativa ${ultima})${qtd > 1 ? ` · ${qtd} vezes` : ""}` : ""}
        </p>
      </div>
    </div>,
    document.body,
  );
}

export function OfficialBestiary({ api }: { api: TormentaApi }) {
  const [texto, setTexto] = useState("");
  const [ndMin, setNdMin] = useState("");
  const [ndMax, setNdMax] = useState("");
  const [familia, setFamilia] = useState("");
  const [tipo, setTipo] = useState("");
  const [fonte, setFonte] = useState("");
  const [mostrarJda, setMostrarJda] = useState(false);
  const [limite, setLimite] = useState(POR_PAGINA);
  const [selecionada, setSelecionada] = useState<Criatura | null>(null);

  // Qualquer mudança de filtro volta à primeira página, senão o "mostrar mais" fica órfão.
  const filtro = <T,>(set: (v: T) => void) => (v: T) => { set(v); setLimite(POR_PAGINA); };

  const lista = useMemo(() => {
    const min = ndMin.trim() === "" ? undefined : Number(ndMin.replace(",", "."));
    const max = ndMax.trim() === "" ? undefined : Number(ndMax.replace(",", "."));
    return buscar({
      texto,
      ndMin: min !== undefined && Number.isFinite(min) ? min : undefined,
      ndMax: max !== undefined && Number.isFinite(max) ? max : undefined,
      tipo,
    }).filter((c) => {
      if (familia && c.familia !== familia) return false;
      if (fonte && c.source !== fonte) return false;
      // Filtrar por fonte JdA já é pedir as versões do Livro Básico.
      if (!mostrarJda && fonte !== "JdA" && temVersaoAmeacas(c)) return false;
      return true;
    });
  }, [texto, ndMin, ndMax, familia, tipo, fonte, mostrarJda]);

  const fecharFicha = useMemo(() => () => setSelecionada(null), []);

  return (
    <div>
      <div style={{ padding: "14px 18px", background: ACCENT_DIM, border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-lg)", marginBottom: 20 }}>
        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.6, margin: 0 }}>
          Acervo oficial de <strong style={{ color: ACCENT_LIGHT }}>Tormenta20</strong>: {BESTIARY.length} criaturas do Jogo do Ano e de Ameaças de Arton. Abra a ficha para consultar e mandar direto para as Rodadas.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))", gap: 10, marginBottom: 12 }}>
        <input aria-label="Buscar criatura" value={texto} onChange={(e) => filtro(setTexto)(e.target.value)} placeholder="Buscar criatura..." style={campo} />
        <input aria-label="ND mínimo" inputMode="decimal" value={ndMin} onChange={(e) => filtro(setNdMin)(e.target.value)} placeholder="ND mín." style={campo} />
        <input aria-label="ND máximo" inputMode="decimal" value={ndMax} onChange={(e) => filtro(setNdMax)(e.target.value)} placeholder="ND máx." style={campo} />
        <select aria-label="Família" value={familia} onChange={(e) => filtro(setFamilia)(e.target.value)} style={campo}>
          <option value="">Todas as famílias</option>
          {FAMILIAS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <select aria-label="Tipo" value={tipo} onChange={(e) => filtro(setTipo)(e.target.value)} style={campo}>
          <option value="">Todos os tipos</option>
          {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select aria-label="Fonte" value={fonte} onChange={(e) => filtro(setFonte)(e.target.value)} style={campo}>
          <option value="">Todas as fontes</option>
          <option value="JdA">Livro Básico</option>
          <option value="Ameaças">Ameaças de Arton</option>
        </select>
      </div>

      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 12, cursor: "pointer" }}>
        <input type="checkbox" checked={mostrarJda} onChange={(e) => filtro(setMostrarJda)(e.target.checked)} />
        Mostrar versões do Livro Básico (quando Ameaças traz a mesma criatura)
      </label>

      <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 12 }}>
        {lista.length} criatura{lista.length !== 1 ? "s" : ""} encontrada{lista.length !== 1 ? "s" : ""}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(210px, 100%), 1fr))", gap: 10 }}>
        {lista.slice(0, limite).map((c) => {
          const cor = ndCor(c.nd);
          return (
            <button
              key={c.id}
              onClick={() => setSelecionada(c)}
              style={{ textAlign: "left", minWidth: 0, padding: "14px 16px", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", cursor: "pointer", overflowWrap: "anywhere" }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, gap: 6 }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 700, color: ACCENT_LIGHT, background: ACCENT_DIM, border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-full)", padding: "2px 7px", letterSpacing: "0.06em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
                  {c.tipo.toUpperCase()}
                </span>
                <span style={{ fontSize: "0.64rem", fontWeight: 700, color: cor, background: `${cor}18`, border: `1px solid ${cor}30`, borderRadius: "var(--radius-full)", padding: "2px 7px", flexShrink: 0 }}>
                  ND {c.ndTexto}
                </span>
              </div>
              <p style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--text)", margin: "0 0 4px", lineHeight: 1.3 }}>{c.nome}</p>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", margin: 0 }}>
                {c.tamanho} · PV {c.pv} · Defesa {c.defesa}
              </p>
            </button>
          );
        })}
      </div>

      {lista.length > limite && (
        <button onClick={() => setLimite((n) => n + POR_PAGINA)} style={{ display: "block", margin: "16px auto 0", padding: "9px 20px", background: ACCENT_DIM, color: ACCENT_LIGHT, border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius)", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer" }}>
          Mostrar mais ({lista.length - limite} restantes)
        </button>
      )}

      {lista.length === 0 && (
        <p style={{ fontSize: "0.86rem", color: "var(--text-subtle)", textAlign: "center", padding: "40px 0" }}>
          Nenhuma criatura encontrada com esses filtros.
        </p>
      )}

      {selecionada && <FichaCriatura c={selecionada} api={api} onClose={fecharFicha} />}
    </div>
  );
}
