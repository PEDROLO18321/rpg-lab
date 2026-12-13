"use client";

import { useState } from "react";
import { CATEGORY_COLOR, CONDITIONS, CONDITION_BY_ID, type Alvo, type ConditionCategory, type Restricao } from "@/lib/tormenta/conditions";
import { EXEMPLOS_ACUMULO, REGRA_ACUMULO, resolveCondicoes } from "@/lib/tormenta/effects";

const ACCENT_LIGHT = "var(--accent-light)";
const ACCENT_BORD = "var(--border-accent)";

interface Row { term: string; text: string; }
interface Block { heading?: string; intro?: string; rows: Row[]; }
interface Section { id: string; icon: string; title: string; note?: string; blocks: Block[]; custom?: "acumulo" | "condicoes"; }

const SECTIONS: Section[] = [
  {
    id: "acumulo",
    icon: "",
    title: "Acúmulo de Efeitos",
    note: "O que soma e o que não soma, com calculadora de condições.",
    custom: "acumulo",
    blocks: [],
  },
  {
    id: "resistencia",
    icon: "",
    title: "Testes de Resistência",
    note: "Fortitude, Reflexos e Vontade.",
    blocks: [
      {
        rows: [
          { term: "CD do Teste", text: "10 + metade do nível de quem causa o efeito (arred. para baixo) + valor do atributo relevante. O valor do atributo é somado direto; não existe modificador." },
          { term: "Fortitude (Con)", text: "Resiste a venenos, doenças, efeitos físicos e de Constituição." },
          { term: "Reflexos (Des)", text: "Resiste a explosões, armadilhas e efeitos de área — geralmente reduz o efeito pela metade." },
          { term: "Vontade (Sab)", text: "Resiste a efeitos mentais, medo e ilusões." },
          { term: "Sucesso/Fracasso", text: "d20 + bônus da perícia de resistência (metade do nível + atributo + treino) igual ou maior que a CD = sucesso (efeito anulado ou reduzido, conforme o poder)." },
        ],
      },
    ],
  },
  {
    id: "magia",
    icon: "",
    title: "Custo de Magias",
    note: "Tabela 4-1 — Pontos de Mana (PM) por círculo.",
    blocks: [
      {
        rows: [
          { term: "1º Círculo", text: "1 PM." },
          { term: "2º Círculo", text: "3 PM." },
          { term: "3º Círculo", text: "6 PM." },
          { term: "4º Círculo", text: "10 PM." },
          { term: "5º Círculo", text: "15 PM." },
          { term: "CD das magias", text: "10 + metade do nível + valor do atributo-chave de conjuração da classe." },
        ],
      },
    ],
  },
  {
    id: "pericias",
    icon: "",
    title: "Perícias & Testes",
    note: "Tabela 2-1, 29 perícias.",
    blocks: [
      {
        rows: [
          { term: "Fórmula do Teste", text: "d20 + metade do nível (arred. para baixo) + valor do atributo-chave + bônus de treino (se treinado). O atributo entra direto, sem modificador." },
          { term: "Treino: 1º–6º nível", text: "+2 na perícia treinada." },
          { term: "Treino: 7º–14º nível", text: "+4 na perícia treinada." },
          { term: "Treino: 15º nível+", text: "+6 na perícia treinada." },
          { term: "Somente Treinada", text: "Algumas perícias (ex.: Conhecimento, Misticismo, Ofício, Nobreza) só podem ser usadas se treinadas." },
          { term: "Penalidade de Armadura", text: "Armaduras pesadas aplicam penalidade a perícias como Acrobacia e Furtividade." },
        ],
      },
    ],
  },
  {
    id: "combate",
    icon: "",
    title: "Ações em Combate",
    note: "Tipos de ação por rodada.",
    blocks: [
      {
        rows: [
          { term: "Ação Padrão", text: "Ataques, a maioria das magias, uso de itens, manobras." },
          { term: "Ação de Movimento", text: "Deslocar-se, levantar-se do chão caído, sacar uma arma." },
          { term: "Ação Completa", text: "Ocupa toda a rodada — ataques múltiplos, corrida, algumas magias." },
          { term: "Ação Livre", text: "Falar, largar um item — praticamente sem custo, uso limitado pelo mestre." },
          { term: "Reação", text: "Resposta a um gatilho específico fora do próprio turno; 1 por rodada." },
        ],
      },
    ],
  },
  {
    id: "condicoes",
    icon: "",
    title: "Condições",
    note: "Lista de Condições (JdA, Apêndice, pág. 394-395).",
    custom: "condicoes",
    blocks: [],
  },
  {
    id: "perigos",
    icon: "",
    title: "Perigos Ambientais",
    note: "Riscos que não são criaturas. Valores a conferir no livro.",
    blocks: [
      {
        rows: [
          { term: "Queda", text: "1d6 de dano por 3m caídos, máximo 20d6. A criatura fica caída ao final." },
          { term: "Afogamento", text: "Depois de prender a respiração (tempo ligado à Constituição), testes de Fortitude; falhar leva a perda progressiva de PV. Confira o número exato no livro." },
          { term: "Fogo", text: "1d6 de dano por rodada em contato com chamas; tocar algo em brasa também causa dano. Rolar no chão ou água apaga." },
        ],
      },
    ],
  },
  {
    id: "patamares",
    icon: "",
    title: "Patamares de Jogo",
    note: "Evolução de poder ao longo da campanha.",
    blocks: [
      {
        rows: [
          { term: "Iniciante", text: "Níveis 1 a 4 — heróis comuns, ameaças locais." },
          { term: "Veterano", text: "Níveis 5 a 10 — heróis experientes, ameaças regionais." },
          { term: "Campeão", text: "Níveis 11 a 16 — heróis lendários, ameaças que abalam reinos." },
          { term: "Lenda", text: "Níveis 17 a 20 — heróis semidivinos, ameaças que decidem o destino de Arton." },
        ],
      },
    ],
  },
];

const ALVO_LABEL: Record<Alvo, string> = {
  defesa: "Defesa", defesaCorpo: "Defesa vs. corpo a corpo", defesaDistancia: "Defesa vs. à distância",
  reflexos: "Reflexos", ataque: "Ataques", ataqueCorpo: "Ataques corpo a corpo",
  pericias: "Todas as perícias", fisicas: "For/Des/Con e perícias", mentais: "Int/Sab/Car e perícias",
  forDes: "Perícias de For/Des", percepcao: "Percepção", iniciativa: "Iniciativa",
  deslocamento: "Deslocamento (m)", custoPM: "Custo em PM", penalidadeArmadura: "Penalidade de armadura",
};

const RESTRICAO_LABEL: Record<Restricao, string> = {
  "sem-acoes": "não pode fazer ações", "sem-reacoes": "não pode fazer reações",
  "so-acoes-mentais": "só ações puramente mentais", "falha-reflexos": "falha automaticamente em Reflexos",
  "sem-correr-investir": "não corre nem faz investida", "nao-ouve": "não ouve (Percepção para ouvir)",
  "nao-observa-percepcao": "sem Percepção para observar", "golpe-de-misericordia": "sujeito a golpe de misericórdia",
  "camuflagem-total-alvos": "alvos têm camuflagem total",
};

const CATEGORIA_LABEL: Record<ConditionCategory, string> = {
  geral: "Gerais", mental: "Mentais", medo: "Medo", paralisia: "Paralisia e movimento", sentidos: "Sentidos", fadiga: "Fadiga",
};

const nomeCond = (id: string) => CONDITION_BY_ID[id]?.name ?? id;
const sinal = (v: number) => (v > 0 ? `+${v}` : `${v}`);
const virgula = (n: number) => String(n).replace(".", ",");

// As cadeias saem de `repetida`: raiz = condição que escalona e para a qual ninguém escalona.
const DESTINOS = new Set(CONDITIONS.map((c) => c.repetida).filter(Boolean));
const CADEIAS: string[][] = CONDITIONS.filter((c) => c.repetida && !DESTINOS.has(c.id)).map((c) => {
  const cadeia = [c.id];
  for (let n = c.repetida; n; n = CONDITION_BY_ID[n]?.repetida) cadeia.push(n);
  return cadeia;
});

const cartinha: React.CSSProperties = { padding: "12px 14px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", minWidth: 0, overflowWrap: "anywhere" };
const subtitulo: React.CSSProperties = { fontSize: "0.72rem", fontWeight: 700, color: ACCENT_LIGHT, textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 8px" };

function Resultado({ ids }: { ids: string[] }) {
  const r = resolveCondicoes(ids);
  const mods = (Object.entries(r.modificadores) as [Alvo, number][]).filter(([a, v]) => a !== "deslocamento" && v !== 0);
  const d = r.deslocamento;
  const desloc = [d.fator !== 1 && `×${virgula(d.fator)}`, d.maximo !== null && `máx. ${virgula(d.maximo)} m`, d.ajuste !== 0 && `${sinal(d.ajuste)} m`].filter(Boolean).join(", ");
  const vazio = mods.length === 0 && !desloc && r.restricoes.length === 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.8rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
      <span><strong style={{ color: "var(--text)" }}>Em vigor:</strong> {r.ativas.length ? r.ativas.map(nomeCond).join(", ") : "nenhuma"}</span>
      {mods.length > 0 && (
        <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {mods.map(([a, v]) => (
            <span key={a} style={{ padding: "2px 8px", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-xs)", color: "var(--text)", fontWeight: 700 }}>{ALVO_LABEL[a]} {sinal(v)}</span>
          ))}
        </span>
      )}
      {desloc && <span><strong style={{ color: "var(--text)" }}>Deslocamento:</strong> {desloc}</span>}
      {r.restricoes.length > 0 && <span><strong style={{ color: "var(--text)" }}>Restrições:</strong> {r.restricoes.map((x) => RESTRICAO_LABEL[x]).join("; ")}</span>}
      {vazio && <span>Sem modificadores numéricos.</span>}
      {r.avisos.map((a, i) => <span key={i} style={{ color: ACCENT_LIGHT }}>{a}</span>)}
    </div>
  );
}

function SecaoAcumulo() {
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const alternar = (id: string) => setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <p style={{ margin: 0, padding: "12px 14px", background: "var(--accent-dim)", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-lg)", fontSize: "0.84rem", lineHeight: 1.6, color: "var(--text)" }}>
        {REGRA_ACUMULO}
      </p>

      <div>
        <p style={subtitulo}>Exemplos (calculados ao vivo)</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: 10 }}>
          {EXEMPLOS_ACUMULO.map((e) => (
            <div key={e.titulo} style={cartinha}>
              <p style={{ margin: "0 0 6px", fontWeight: 700, fontSize: "0.84rem", color: "var(--text)" }}>{e.titulo}</p>
              <Resultado ids={e.ids} />
              <p style={{ margin: "6px 0 0", fontSize: "0.74rem", color: "var(--text-subtle)" }}>Livro: {e.resultado}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p style={subtitulo}>Escalonamento: repetir agrava</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {CADEIAS.map((c) => (
            <div key={c[0]} style={{ ...cartinha, padding: "8px 12px", fontSize: "0.82rem", color: "var(--text)" }}>
              {c.map(nomeCond).join(" → ")}
            </div>
          ))}
        </div>
      </div>

      <div style={cartinha}>
        <p style={subtitulo}>Calculadora de condições</p>
        <p style={{ margin: "0 0 10px", fontSize: "0.78rem", color: "var(--text-muted)" }}>Marque as condições que o alvo tem e veja o efeito combinado.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {CONDITIONS.map((c) => {
            const on = marcadas.includes(c.id);
            return (
              <button key={c.id} type="button" aria-pressed={on} title={c.desc} onClick={() => alternar(c.id)}
                style={{ padding: "4px 10px", borderRadius: "var(--radius-xs)", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer", background: on ? "color-mix(in srgb, var(--accent) 25%, transparent)" : "var(--surface)", border: `1px solid ${on ? ACCENT_LIGHT : "var(--border)"}`, color: on ? "var(--text)" : "var(--text-muted)" }}>
                {c.name}
              </button>
            );
          })}
        </div>
        <Resultado ids={marcadas} />
        {marcadas.length > 0 && (
          <button type="button" onClick={() => setMarcadas([])} style={{ marginTop: 10, padding: "5px 12px", background: "transparent", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text-muted)", fontSize: "0.76rem", cursor: "pointer" }}>Limpar</button>
        )}
      </div>
    </div>
  );
}

function SecaoCondicoes() {
  const categorias = (Object.keys(CATEGORIA_LABEL) as ConditionCategory[]).filter((k) => CONDITIONS.some((c) => c.category === k));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {categorias.map((k) => (
        <div key={k}>
          <p style={{ ...subtitulo, display: "flex", alignItems: "center", gap: 8 }}>
            <span aria-hidden="true" style={{ width: 10, height: 10, borderRadius: "50%", background: CATEGORY_COLOR[k], flexShrink: 0 }} />
            {CATEGORIA_LABEL[k]}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {CONDITIONS.filter((c) => c.category === k).map((c) => (
              <div key={c.id} style={{ display: "flex", flexWrap: "wrap", gap: "2px 10px", fontSize: "0.82rem", lineHeight: 1.5 }}>
                <span style={{ fontWeight: 700, color: "var(--text)", minWidth: 120 }}>{c.name}</span>
                <span style={{ color: "var(--text-muted)", flex: "1 1 220px", minWidth: 0 }}>
                  {c.desc}
                  {c.impoe && <em style={{ color: "var(--text-subtle)" }}> Impõe: {c.impoe.map(nomeCond).join(", ")}.</em>}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TormentaGuide() {
  const [open, setOpen] = useState<string | null>("acumulo");

  const card: React.CSSProperties = { background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", overflow: "hidden" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <h2 style={{ fontFamily: "var(--font-title), serif", fontSize: "1rem", fontWeight: 700, color: "var(--text)", display: "flex", alignItems: "center", gap: 10 }}>
        Lembretes de Regras do Mestre
      </h2>
      <p style={{ fontSize: "0.8rem", color: "var(--text-subtle)", marginTop: -6 }}>
        Referência rápida de Tormenta 20 (Jogo do Ano) — acúmulo de efeitos, resistência, magia, perícias, combate e condições. Consulte o livro para o texto completo.
      </p>

      {SECTIONS.map((s) => {
        const active = open === s.id;
        return (
          <div key={s.id} style={card}>
            <button
              onClick={() => setOpen(active ? null : s.id)}
              aria-expanded={active}
              style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: "1rem" }}>{s.icon}</span>
                <span>
                  <span style={{ display: "block", fontWeight: 700, fontSize: "0.9rem", color: "var(--text)" }}>{s.title}</span>
                  {s.note && <span style={{ display: "block", fontSize: "0.74rem", color: "var(--text-subtle)" }}>{s.note}</span>}
                </span>
              </span>
              <span style={{ color: "var(--text-subtle)", fontSize: "0.82rem", transform: active ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.22s" }}>▾</span>
            </button>

            {active && (
              <div style={{ padding: "0 20px 18px", display: "flex", flexDirection: "column", gap: 16 }}>
                {s.custom === "acumulo" && <SecaoAcumulo />}
                {s.custom === "condicoes" && <SecaoCondicoes />}
                {s.blocks.map((b, bi) => (
                  <div key={bi}>
                    {b.heading && (
                      <p style={{ fontSize: "0.72rem", fontWeight: 700, color: ACCENT_LIGHT, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8, paddingTop: 4, borderTop: `1px solid ${ACCENT_BORD}` }}>{b.heading}</p>
                    )}
                    {b.intro && <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 10, fontStyle: "italic" }}>{b.intro}</p>}
                    <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                      {b.rows.map((r, ri) => (
                        <div key={ri} style={{ display: "flex", flexWrap: "wrap", gap: "2px 10px", alignItems: "baseline", fontSize: "0.82rem", lineHeight: 1.5 }}>
                          <span style={{ fontWeight: 700, color: "var(--text)", minWidth: 156, flexShrink: 0 }}>{r.term}</span>
                          <span style={{ color: "var(--text-muted)", flex: "1 1 220px", minWidth: 0 }}>{r.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
