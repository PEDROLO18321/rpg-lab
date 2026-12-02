"use client";

import {
  COMPLETE_STAT_POINTS, STATS, STAT_KEYS, STAT_MAX, STAT_MIN, STREETRAT_STATS, statsFromRow, type Stats,
} from "@/lib/cyberpunk/data";
import { hpMax, humanityMax, rollD, seriousThreshold } from "@/lib/cyberpunk/rules";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, Glyph, type CodexFact } from "@/components/creation/Codex";
import { defaultCompleteSkills, statsForMethod, type Method, type WizardData } from "../wizardModel";
import { METHOD_GLYPH, STAT_GLYPH } from "./glyphs";
import "./cyberpunk-steps.css";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

const METHODS: { id: Method; label: string; sub: string; desc: string; facts: CodexFact[] }[] = [
  {
    id: "streetrat", label: "Streetrat", sub: "Rápido",
    desc: "Escolha (ou sorteie com 1d10) uma linha inteira da tabela do seu papel.",
    facts: [{ k: "Dados", v: "1d10, opcional", accent: true }, { k: "Perícias", v: "Pacote do papel" }],
  },
  {
    id: "edgerunner", label: "Edgerunner", sub: "Aleatório por atributo",
    desc: "Role 1d10 para cada atributo; o resultado aponta a linha da tabela daquela coluna.",
    facts: [{ k: "Dados", v: "Um d10 por atributo", accent: true }, { k: "Perícias", v: "Pacote do papel" }],
  },
  {
    id: "complete", label: "Pacote Completo", sub: "Total controle",
    desc: `Distribua ${COMPLETE_STAT_POINTS} pontos entre os 10 atributos, de ${STAT_MIN} a ${STAT_MAX} cada.`,
    facts: [{ k: "Pontos", v: String(COMPLETE_STAT_POINTS), accent: true }, { k: "Perícias", v: "86 pontos à mão" }],
  },
];

export function sumStats(s: Stats) {
  return STAT_KEYS.reduce((n, k) => n + s[k], 0);
}

const BASE_COMPLETE = Object.fromEntries(STAT_KEYS.map((k) => [k, STAT_MIN])) as Stats;

export function StepStats({ data, onChange }: Props) {
  const table = STREETRAT_STATS[data.role];

  function setMethod(m: Method) {
    // Trocar de método recupera o que aquele método já tinha rolado: cada um
    // rola uma única vez, e ir e voltar não libera um sorteio novo.
    onChange({
      method: m,
      stats: m === "complete" ? { ...BASE_COMPLETE } : statsForMethod(data, m, data.role),
      skills: m === "complete" ? defaultCompleteSkills() : {},
    });
  }

  function pickRow(i: number) {
    onChange({ streetratRow: i, stats: statsFromRow(table[i]) });
  }

  function rollRow() {
    if (data.streetratRolled) return;
    const i = rollD(10) - 1;
    onChange({ streetratRolled: true, streetratRow: i, stats: statsFromRow(table[i]) });
  }

  // Um clique rola o d10 de cada atributo de uma vez e trava: o livro (p.77)
  // manda rolar uma única vez por atributo.
  function rollEdge() {
    if (data.edgeLocked) return;
    const rolls = STAT_KEYS.map(() => rollD(10));
    onChange({
      edgeRolls: rolls, edgeLocked: true,
      stats: statsFromRow(STAT_KEYS.map((_, c) => table[rolls[c] - 1][c])),
    });
  }

  function step(k: (typeof STAT_KEYS)[number], d: number) {
    const cur = data.stats ?? BASE_COMPLETE;
    const v = cur[k] + d;
    if (v < STAT_MIN || v > STAT_MAX) return;
    if (d > 0 && sumStats(cur) >= COMPLETE_STAT_POINTS) return;
    onChange({ stats: { ...cur, [k]: v } });
  }

  const stats = data.stats;
  const used = stats ? sumStats(stats) : 0;
  const m = METHODS.find((x) => x.id === data.method) ?? METHODS[0];
  const showCards = !!stats || data.method === "edgerunner";

  // Contador de cada método no cabeçalho do bloco de decisão.
  const counter =
    data.method === "streetrat"
      ? { done: !!stats, text: stats && data.streetratRow !== null ? `Linha ${data.streetratRow + 1} escolhida` : "Nenhuma linha escolhida" }
      : data.method === "edgerunner"
        ? { done: data.edgeLocked, text: data.edgeLocked ? "Rolado" : "Ainda não rolado" }
        : { done: used === COMPLETE_STAT_POINTS, text: `${used}/${COMPLETE_STAT_POINTS} pontos gastos — restam ${COMPLETE_STAT_POINTS - used}` };

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 2 · Atributos"
        title={<><em>Atributos</em> do edgerunner</>}
        lead="Escolha o método de criação. O papel só altera as tabelas dos métodos Streetrat e Edgerunner."
      />

      <Codex
        label="Métodos"
        count={METHODS.length}
        options={METHODS.map((x) => (
          <CodexOption
            key={x.id}
            glyph={METHOD_GLYPH[x.id] ?? "dice"}
            name={x.label}
            meta={x.sub}
            selected={data.method === x.id}
            onSelect={() => setMethod(x.id)}
          />
        ))}
      >
        <article key={m.id} className="cx-page" aria-label={m.label}>
          <CodexHero
            emblem={<Glyph name={METHOD_GLYPH[m.id] ?? "dice"} size={76} on />}
            kicker="Método de criação"
            name={m.label}
            desc={m.desc}
            facts={m.facts}
          />
          <div className="cx-body">
            <CodexSection
              act title={m.id === "complete" ? "Distribuição de pontos" : "Valores dos atributos"} badge="Obrigatório"
              aside={<span className="wz-counter" data-done={counter.done ? "" : undefined} aria-live="polite">{counter.text}</span>}
            >
              {data.method === "streetrat" && (
                <div className="cps-col">
                  <div className="cps-actions">
                    <Button icon="dice" onClick={rollRow} disabled={data.streetratRolled}>{data.streetratRolled ? "Rolado" : "Rolar 1d10"}</Button>
                    <span className="cps-hint">
                      {data.streetratRolled ? "O d10 já foi usado e não rola de novo, nem trocando de método ou de papel. A tabela segue clicável." : "ou toque numa linha da tabela."}
                    </span>
                  </div>
                  <StatTable
                    rows={table.map((r, i) => ({ label: String(i + 1), values: r, active: data.streetratRow === i, onPick: () => pickRow(i) }))}
                  />
                  {stats && (
                    <div><Button variant="ghost" onClick={() => onChange({ stats: null, streetratRow: null })}>Limpar escolha</Button></div>
                  )}
                </div>
              )}

              {data.method === "edgerunner" && (
                <div className="cps-actions">
                  <Button icon="dice" onClick={rollEdge} disabled={data.edgeLocked}>{data.edgeLocked ? "Rolado" : "Rolar todos"}</Button>
                  <span className="cps-hint">
                    {data.edgeLocked ? "Valores travados: o livro manda rolar uma vez só. Trocar de papel relê a tabela com os mesmos d10." : "Cada atributo usa o próprio d10, uma única vez."}
                  </span>
                </div>
              )}

              {data.method === "complete" && (
                <p className="cps-hint">Use + e − em cada atributo; o mínimo é {STAT_MIN} e o máximo {STAT_MAX}.</p>
              )}
            </CodexSection>

            {showCards && (
              <CodexSection title="Atributos">
                <div className="cps-attrs">
                  {STATS.map((s, c) => {
                    const v = stats ? stats[s.key] : null;
                    const r = data.edgeRolls[c];
                    return (
                      <div key={s.key} className="cps-attr" data-high={v !== null && v >= 6 ? "" : undefined}>
                        <span className="cps-attr__top">
                          <Icon name={STAT_GLYPH[s.key] ?? "star"} size={20} />
                          <span className="cps-attr__id">
                            <span className="cps-attr__short">{s.short}</span>
                            <span className="cps-attr__name">{s.name}</span>
                          </span>
                        </span>
                        <b className="cps-attr__v">{v ?? "—"}</b>
                        {data.method === "edgerunner" && r !== null && <span className="cps-attr__roll">d10 {r}</span>}
                        {data.method === "complete" && v !== null && (
                          <span className="cps-attr__ctl">
                            <button type="button" className="cps-round" onClick={() => step(s.key, -1)} aria-label={`Diminuir ${s.name}`}>−</button>
                            <button type="button" className="cps-round" onClick={() => step(s.key, 1)} aria-label={`Aumentar ${s.name}`}>+</button>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CodexSection>
            )}

            {stats && (
              <CodexSection title="Derivados">
                <div className="cps-derived">
                  <Derived label="HP" value={hpMax(stats.body, stats.will)} hint={`Gravemente ferido abaixo de ${seriousThreshold(hpMax(stats.body, stats.will))}`} />
                  <Derived label="Humanidade" value={humanityMax(stats.emp)} hint="EMP × 10" />
                  <Derived label="Salvaguarda" value={stats.body} hint="rolar abaixo do CORPO" />
                </div>
              </CodexSection>
            )}
          </div>
        </article>
      </Codex>
    </div>
  );
}

function Derived({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="wz-stat wz-stat--accent">
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v">{value}</span>
      <small>{hint}</small>
    </div>
  );
}

/** Tabela de 10 linhas × 10 colunas; rola na horizontal dentro do próprio contêiner. */
function StatTable({ rows }: { rows: { label: string; values: number[]; active: boolean; onPick: () => void }[] }) {
  return (
    <div className="cps-tablewrap">
      <table className="cps-table">
        <thead>
          <tr>
            <th>d10</th>
            {STATS.map((s) => <th key={s.key}>{s.short}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.label}
              role="button" tabIndex={0} aria-pressed={r.active}
              onClick={r.onPick}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); r.onPick(); } }}
            >
              <td>{r.label}</td>
              {r.values.map((v, i) => <td key={i}>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
