"use client";

import {
  COMPLETE_STAT_POINTS, STATS, STAT_KEYS, STAT_MAX, STAT_MIN, STREETRAT_STATS, statsFromRow, type Stats,
} from "@/lib/cyberpunk/data";
import { hpMax, humanityMax, rollD, seriousThreshold } from "@/lib/cyberpunk/rules";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { ROLL_RESET, defaultCompleteSkills, type Method, type WizardData } from "../wizardModel";
import "./cyberpunk-steps.css";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

const METHODS: { id: Method; label: string; sub: string; desc: string }[] = [
  { id: "streetrat", label: "Streetrat", sub: "Rápido", desc: "Escolha (ou sorteie com 1d10) uma linha inteira da tabela do seu papel." },
  { id: "edgerunner", label: "Edgerunner", sub: "Aleatório por atributo", desc: "Role 1d10 para cada atributo; o resultado aponta a linha da tabela daquela coluna." },
  { id: "complete", label: "Pacote Completo", sub: "Total controle", desc: `Distribua ${COMPLETE_STAT_POINTS} pontos entre os 10 atributos, de ${STAT_MIN} a ${STAT_MAX} cada.` },
];

export function sumStats(s: Stats) {
  return STAT_KEYS.reduce((n, k) => n + s[k], 0);
}

const BASE_COMPLETE = Object.fromEntries(STAT_KEYS.map((k) => [k, STAT_MIN])) as Stats;

export function StepStats({ data, onChange }: Props) {
  const table = STREETRAT_STATS[data.role];

  function setMethod(m: Method) {
    // Trocar de método descarta o que o outro produziu: misturar linhas de
    // tabela com pontos distribuídos não tem regra no livro.
    onChange({
      method: m, stats: m === "complete" ? { ...BASE_COMPLETE } : null,
      ...ROLL_RESET,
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

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 2"
        title={<><em>Atributos</em></>}
        lead="Escolha o método de criação. O papel só altera as tabelas dos métodos Streetrat e Edgerunner."
      />

      <div className="wz-grid" style={{ "--wz-min": "220px" } as React.CSSProperties}>
        {METHODS.map((m) => (
          <button key={m.id} type="button" className="wz-choice" aria-pressed={data.method === m.id} onClick={() => setMethod(m.id)}>
            <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
            <span className="wz-choice__title">{m.label}</span>
            <span className="wz-choice__meta">{m.sub}</span>
            <span className="wz-choice__desc">{m.desc}</span>
          </button>
        ))}
      </div>

      {data.method === "streetrat" && (
        <div className="cps-col">
          <div className="cps-actions">
            <Button icon="dice" onClick={rollRow} disabled={data.streetratRolled}>{data.streetratRolled ? "Rolado" : "Rolar 1d10"}</Button>
            <span className="cps-hint">
              {data.streetratRolled ? "O d10 já foi usado. Para sortear de novo, troque de método ou de papel; a tabela segue clicável." : "ou toque numa linha da tabela."}
            </span>
          </div>
          <StatTable
            rows={table.map((r, i) => ({ label: String(i + 1), values: r, active: data.streetratRow === i, onPick: () => pickRow(i) }))}
          />
        </div>
      )}

      {data.method === "edgerunner" && (
        <div className="cps-col">
          <div className="cps-actions">
            <Button icon="dice" onClick={rollEdge} disabled={data.edgeLocked}>{data.edgeLocked ? "Rolado" : "Rolar todos"}</Button>
            <span className="cps-hint">
              {data.edgeLocked ? "Valores travados: o livro manda rolar uma vez só. Para sortear de novo, troque de método ou de papel." : "Cada atributo usa o próprio d10, uma única vez."}
            </span>
          </div>
          <div className="cps-cells">
            {STATS.map((s, c) => {
              const r = data.edgeRolls[c];
              return (
                <div key={s.key} className="cps-cell">
                  <span className="cps-cell__k">{s.short}</span>
                  <span className="cps-cell__v">
                    {r === null ? "—" : <>d10 <b>{r}</b> → <b className="is-out">{table[r - 1][c]}</b></>}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {data.method === "complete" && stats && (
        <div className="cps-col">
          <div>
            <span className="wz-counter" data-done={used === COMPLETE_STAT_POINTS ? "" : undefined} aria-live="polite">
              {used}/{COMPLETE_STAT_POINTS} pontos gastos — restam {COMPLETE_STAT_POINTS - used}
            </span>
          </div>
          <div className="wz-grid" style={{ "--wz-min": "190px", gap: 8 } as React.CSSProperties}>
            {STATS.map((s) => (
              <div key={s.key} className="cps-stepper" data-on={stats[s.key] > STAT_MIN ? "" : undefined}>
                <span className="cps-stepper__name">
                  <span className="cps-stepper__k">{s.short}</span>
                  <small>{s.name}</small>
                </span>
                <button type="button" className="cps-round" onClick={() => step(s.key, -1)} aria-label={`Diminuir ${s.name}`}>−</button>
                <b className="cps-stepper__v">{stats[s.key]}</b>
                <button type="button" className="cps-round" onClick={() => step(s.key, 1)} aria-label={`Aumentar ${s.name}`}>+</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats && data.method !== "complete" && (
        <div className="cps-results">
          {STATS.map((s) => (
            <div key={s.key} className="wz-stat wz-stat--accent" style={{ textAlign: "center" }}>
              <span className="wz-stat__k">{s.short}</span>
              <span className="wz-stat__v" style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "1.2rem" }}>{stats[s.key]}</span>
            </div>
          ))}
        </div>
      )}

      {stats && (
        <div className="cps-derived">
          <Derived label="HP" value={hpMax(stats.body, stats.will)} hint={`Gravemente ferido abaixo de ${seriousThreshold(hpMax(stats.body, stats.will))}`} />
          <Derived label="Humanidade" value={humanityMax(stats.emp)} hint="EMP × 10" />
          <Derived label="Salvaguarda" value={stats.body} hint="rolar abaixo do CORPO" />
        </div>
      )}

      {data.method === "streetrat" && stats && (
        <div><Button variant="ghost" onClick={() => onChange({ stats: null, streetratRow: null })}>Limpar escolha</Button></div>
      )}
    </div>
  );
}

function Derived({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="wz-stat">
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
