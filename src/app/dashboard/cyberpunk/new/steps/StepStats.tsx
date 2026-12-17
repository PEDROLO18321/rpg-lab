"use client";

import { Dices, Minus, Plus, RotateCcw } from "lucide-react";
import {
  COMPLETE_STAT_POINTS, STATS, STAT_KEYS, STAT_MAX, STAT_MIN, STREETRAT_STATS, statsFromRow, type Stats,
} from "@/lib/cyberpunk/data";
import { rollD } from "@/lib/cyberpunk/rules";
import { Badge, Button, IconButton, Meter } from "@/components/kit";
import { Block, Opt, OptionGrid, StepIntro } from "@/components/creation/forge-ui";
import { defaultCompleteSkills, statTotal, statsForMethod, type Method, type WizardData } from "../wizardModel";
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
    if (d > 0 && statTotal(cur) >= COMPLETE_STAT_POINTS) return;
    onChange({ stats: { ...cur, [k]: v } });
  }

  const stats = data.stats;
  const used = stats ? statTotal(stats) : 0;
  const m = METHODS.find((x) => x.id === data.method) ?? METHODS[0];

  const status =
    data.method === "streetrat"
      ? { ok: !!stats, text: stats && data.streetratRow !== null ? `Linha ${data.streetratRow + 1} escolhida` : "Nenhuma linha escolhida" }
      : data.method === "edgerunner"
        ? { ok: data.edgeLocked, text: data.edgeLocked ? "Dados rolados" : "Dados ainda não rolados" }
        : { ok: used === COMPLETE_STAT_POINTS, text: `${COMPLETE_STAT_POINTS - used} pontos para gastar` };

  return (
    <div className="dfg-step">
      <StepIntro
        title="Do que ele é capaz?"
        lead="Escolha como os números nascem. O papel só muda as tabelas dos métodos Streetrat e Edgerunner."
      />

      <OptionGrid label="Método de atributos">
        {METHODS.map((x) => <Opt key={x.id} icon={METHOD_ICON[x.id]} name={x.label} meta={x.sub} selected={data.method === x.id} onSelect={() => setMethod(x.id)} />)}
      </OptionGrid>

      <Block title={m.label} aside={<Badge tone={status.ok ? "good" : "gold"}>{status.text}</Badge>} note={m.desc}>
        <div className="k-stack" aria-live="polite">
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
      </Block>

      {data.method === "complete" && stats && (
        <Block title="Distribua os pontos" note={`De ${STAT_MIN} a ${STAT_MAX} em cada atributo.`}>
          <div className="cpf-stats">
            {STATS.map((s) => {
              const v = stats[s.key];
              return (
                <div key={s.key} className="cpf-stat" title={s.desc}>
                  <span className="cpf-stat__short">{s.short}</span>
                  <b className="cpf-stat__v">{v}</b>
                  <span className="k-small">{s.name}</span>
                  <span className="cpf-nudge">
                    <IconButton size="sm" label={`Diminuir ${s.name}`} onClick={() => step(s.key, -1)} disabled={v <= STAT_MIN}><Minus /></IconButton>
                    <IconButton size="sm" label={`Aumentar ${s.name}`} onClick={() => step(s.key, 1)} disabled={v >= STAT_MAX || used >= COMPLETE_STAT_POINTS}><Plus /></IconButton>
                  </span>
                </div>
              );
            })}
          </div>
        </Block>
      )}

      {data.method === "edgerunner" && data.edgeLocked && (
        <Block title="Seus dados" note="Cada d10 apontou a linha da tabela naquela coluna; o resultado está na ficha.">
          <dl className="cpf-rolls">{STATS.map((s) => <div key={s.key}><dt>{s.short}</dt><dd>{data.edgeRolls[STAT_KEYS.indexOf(s.key)]}</dd></div>)}</dl>
        </Block>
      )}
    </div>
  );
}
