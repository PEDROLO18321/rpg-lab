"use client";

import { Dices, Minus, Plus, RotateCcw } from "lucide-react";
import {
  COMPLETE_STAT_POINTS, STATS, STAT_KEYS, STAT_MAX, STAT_MIN, STREETRAT_STATS, statsFromRow, type Stats,
} from "@/lib/cyberpunk/data";
import { hpMax, humanityMax, rollD, seriousThreshold } from "@/lib/cyberpunk/rules";
import { Badge, Button, IconButton, Meter, Orb, Panel, Pick, Stat } from "@/components/kit";
import { StepHead } from "../ForgeFrame";
import { defaultCompleteSkills, statsForMethod, type Method, type WizardData } from "../wizardModel";
import { METHOD_ICON } from "./glyphs";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

const METHODS: { id: Method; label: string; sub: string; desc: string }[] = [
  {
    id: "streetrat", label: "Streetrat", sub: "Rápido",
    desc: "Escolha, ou sorteie com um d10, uma linha inteira da tabela do seu papel.",
  },
  {
    id: "edgerunner", label: "Edgerunner", sub: "Um dado por atributo",
    desc: "Role um d10 para cada atributo; cada resultado aponta uma linha naquela coluna.",
  },
  {
    id: "complete", label: "Pacote Completo", sub: "Controle total",
    desc: `Distribua ${COMPLETE_STAT_POINTS} pontos entre os 10 atributos, de ${STAT_MIN} a ${STAT_MAX} cada. As perícias também são à mão.`,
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
  const showOrbs = !!stats || data.method === "edgerunner";

  const status =
    data.method === "streetrat"
      ? { ok: !!stats, text: stats && data.streetratRow !== null ? `Linha ${data.streetratRow + 1} escolhida` : "Nenhuma linha escolhida" }
      : data.method === "edgerunner"
        ? { ok: data.edgeLocked, text: data.edgeLocked ? "Dados rolados" : "Dados ainda não rolados" }
        : { ok: used === COMPLETE_STAT_POINTS, text: `${COMPLETE_STAT_POINTS - used} pontos para gastar` };

  return (
    <>
      <StepHead
        n={2} title="Atributos"
        lead="Escolha como os números do seu edgerunner nascem. O papel só muda as tabelas dos métodos Streetrat e Edgerunner."
      />

      <div className="cpf-methods k-stagger" role="group" aria-label="Método de atributos">
        {METHODS.map((x, i) => {
          const Icon = METHOD_ICON[x.id];
          return (
            <Pick key={x.id} selected={data.method === x.id} onClick={() => setMethod(x.id)} style={{ "--i": i } as React.CSSProperties}>
              <span className="cpf-method__icon"><Icon aria-hidden /></span>
              <span className="k-h3">{x.label}</span>
              <span className="k-eyebrow">{x.sub}</span>
            </Pick>
          );
        })}
      </div>

      <Panel
        title={m.id === "complete" ? "Distribua os pontos" : "Defina os valores"}
        eyebrow={m.label}
        actions={<Badge tone={status.ok ? "good" : "gold"}>{status.text}</Badge>}
      >
        <div className="k-stack" aria-live="polite">
          <p className="k-text">{m.desc}</p>

          {data.method === "streetrat" && (
            <>
              <div className="k-row">
                <Button variant="primary" icon={<Dices />} onClick={rollRow} disabled={data.streetratRolled}>
                  {data.streetratRolled ? "d10 já usado" : "Rolar 1d10"}
                </Button>
                <span className="k-small">
                  {data.streetratRolled
                    ? "O d10 não rola de novo, nem trocando de método ou de papel. A tabela continua clicável."
                    : "Ou toque direto numa linha da tabela."}
                </span>
              </div>
              <div className="cpf-tablewrap">
                <table className="cpf-table">
                  <caption className="sr-only">Linhas de atributos do papel</caption>
                  <thead>
                    <tr>
                      <th scope="col">d10</th>
                      {STATS.map((s) => <th key={s.key} scope="col">{s.short}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((r, i) => (
                      <tr
                        key={i} role="button" tabIndex={0} aria-pressed={data.streetratRow === i}
                        onClick={() => pickRow(i)}
                        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickRow(i); } }}
                      >
                        <td>{i + 1}</td>
                        {r.map((v, j) => <td key={j}>{v}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {stats && (
                <div><Button variant="ghost" size="sm" icon={<RotateCcw />} onClick={() => onChange({ stats: null, streetratRow: null })}>Limpar linha escolhida</Button></div>
              )}
            </>
          )}

          {data.method === "edgerunner" && (
            <div className="k-row">
              <Button variant="primary" icon={<Dices />} onClick={rollEdge} disabled={data.edgeLocked}>
                {data.edgeLocked ? "Dados travados" : "Rolar os dez dados"}
              </Button>
              <span className="k-small">
                {data.edgeLocked
                  ? "Os valores ficaram travados: o livro manda rolar uma vez só. Trocar de papel relê a tabela com os mesmos d10."
                  : "Cada atributo usa o próprio d10, uma única vez."}
              </span>
            </div>
          )}

          {data.method === "complete" && (
            <Meter label="Pontos gastos" value={used} max={COMPLETE_STAT_POINTS} tone={used === COMPLETE_STAT_POINTS ? "good" : "accent"} display={`${used} / ${COMPLETE_STAT_POINTS}`} />
          )}
        </div>
      </Panel>

      {showOrbs && (
        <Panel title="Seus atributos" eyebrow="Resultado">
          <div className="cpf-orbs">
            {STATS.map((s) => {
              const v = stats ? stats[s.key] : null;
              const r = data.edgeRolls[STAT_KEYS.indexOf(s.key)];
              return (
                <div key={s.key} className="cpf-orbbox" data-high={v !== null && v >= 6 ? "true" : undefined}>
                  <Orb
                    label={`${s.short} · ${s.name}`} value={v ?? "—"}
                    mod={data.method === "edgerunner" && r !== null ? `d10 ${r}` : undefined}
                  />
                  {data.method === "complete" && v !== null && (
                    <span className="cpf-nudge">
                      <IconButton size="sm" label={`Diminuir ${s.name}`} onClick={() => step(s.key, -1)} disabled={v <= STAT_MIN}><Minus /></IconButton>
                      <IconButton size="sm" label={`Aumentar ${s.name}`} onClick={() => step(s.key, 1)} disabled={v >= STAT_MAX || used >= COMPLETE_STAT_POINTS}><Plus /></IconButton>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {stats && (
        <div className="k-grid" style={{ "--k-min": "180px" } as React.CSSProperties}>
          <Stat accent label="HP" value={hpMax(stats.body, stats.will)} sub={`Grave abaixo de ${seriousThreshold(hpMax(stats.body, stats.will))}`} />
          <Stat accent label="Humanidade" value={humanityMax(stats.emp)} sub="EMP × 10" />
          <Stat label="Salvaguarda" value={stats.body} sub="rolar abaixo do CORPO" />
        </div>
      )}
    </>
  );
}
