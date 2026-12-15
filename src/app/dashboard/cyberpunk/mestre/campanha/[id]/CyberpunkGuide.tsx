"use client";

import { useId, useState } from "react";
import { BookMarked, Search } from "lucide-react";
import { Badge, Empty, Field, Input, Panel } from "@/components/kit";
import { RANGE_BANDS, RANGED_DV } from "@/lib/cyberpunk/rules";
import { Fold, ToolHead } from "./mesa-parts";

const RANGE_LABEL: Record<string, string> = { pistol: "Pistola", smg: "Submetralhadora", shotgun: "Escopeta", assaultRifle: "Fuzil de assalto", sniperRifle: "Fuzil de precisão", bow: "Arco", grenadeLauncher: "Lança-granadas", rocketLauncher: "Lança-foguetes" };

const DV_TABLE: [string, number][] = [["Simples", 9], ["Cotidiano", 13], ["Difícil", 15], ["Profissional", 17], ["Heroico", 21], ["Incrível", 24], ["Lendário", 29]];

const RULES: { title: string; lines: string[] }[] = [
  { title: "O teste básico", lines: ["ATRIBUTO + nível da perícia + 1d10 + modificadores, e o total precisa SUPERAR a DV (empate favorece a DV).", "10 natural: role outro d10 e some (uma vez). 1 natural: role outro d10 e subtraia (uma vez).", "Testes opostos: o maior vence; empate fica com o defensor."] },
  { title: "Vida e ferimentos", lines: ["HP = 10 + 5 × (média de CORPO e VONTADE, arredondada para cima).", "Abaixo do HP máximo: levemente ferido, sem penalidade. Abaixo da metade: gravemente ferido, −2 em todas as Ações.", "HP 0 ou menos: mortalmente ferido, −4 nas Ações e −6 em MOVIMENTO; salvaguarda a cada turno.", "Estabilizar: Primeiros Socorros/Paramédico com DV 10 (leve), 13 (grave) ou 15 (mortal)."] },
  { title: "Salvaguarda contra a Morte", lines: ["Role 1d10 e some a penalidade acumulada: precisa ficar ESTRITAMENTE abaixo do CORPO.", "Um 10 natural sempre falha. Cada nova salvaguarda aumenta a penalidade em +1.", "Alguns ferimentos críticos já começam com +1 de penalidade."] },
  { title: "Armadura e dano", lines: ["Cabeça e corpo têm PA separados; camadas não somam, vale a maior.", "O dano que passa da PA vai para o HP, e a armadura perde 1 ponto se algo atravessou.", "Tiro na cabeça: o dano que passa vale o dobro. Armas brancas ignoram metade da PA (arredondada para cima).", "Dois ou mais 6 nos dados de dano: ferimento crítico, +5 de dano direto ao HP."] },
  { title: "Iniciativa e movimento", lines: ["Iniciativa = REF + 1d10. A cada turno: uma Ação de Movimento (MOV × 2 m) e uma Ação.", "Correr usa as duas ações de movimento: MOV × 4 m no turno."] },
  { title: "Humanidade", lines: ["Humanidade = EMP × 10. A EMP atual é a dezena da Humanidade: HUM 44 → EMP 4.", "Cada peça de ciberware tira Humanidade (valor fixo na criação, rolado depois).", "Abaixo de zero: ciberpsicose. Terapia recupera pontos, a um custo em eurobucks."] },
];

export function CyberpunkGuide() {
  const searchId = useId();
  const [open, setOpen] = useState<string | null>(RULES[0].title);
  const [q, setQ] = useState("");

  const needle = q.trim().toLowerCase();
  // Com busca ativa, só ficam as linhas que casam e as seções abrem sozinhas.
  const view = RULES.map((r) => ({ ...r, lines: needle ? r.lines.filter((l) => l.toLowerCase().includes(needle) || r.title.toLowerCase().includes(needle)) : r.lines })).filter((r) => r.lines.length > 0);

  return (
    <div className="cpm-tool">
      <ToolHead icon={<BookMarked />} title="Guia de regras" lead="Números e fórmulas à mão durante a sessão. As regras completas estão no livro." />

      <Panel pad="tight">
        <Field label="Procurar uma regra" htmlFor={searchId}>
          <Input id={searchId} type="search" value={q} placeholder="Ex: salvaguarda, humanidade, armadura" onChange={(e) => setQ(e.target.value)} />
        </Field>
      </Panel>

      {view.length === 0 ? (
        <Panel><Empty icon={<Search />} title="Nenhuma regra com essa busca">Tente uma palavra mais curta, como “HP” ou “dano”.</Empty></Panel>
      ) : (
        <div className="cpm-stack">
          {view.map((r) => (
            <Fold key={r.title} open={needle ? true : open === r.title} onToggle={() => setOpen(open === r.title ? null : r.title)} title={r.title}>
              <ul className="cpm-bullets">{r.lines.map((l) => <li key={l}>{l}</li>)}</ul>
            </Fold>
          ))}
        </div>
      )}

      {!needle && (
        <>
          <Panel title="Dificuldades (DV)">
            <div className="k-row">
              {DV_TABLE.map(([n, v]) => <Badge key={n} tone="accent">{n} · {v}</Badge>)}
            </div>
          </Panel>

          <Panel title="DV de tiro por distância" eyebrow="Em metros">
            <div className="cpm-scroll">
              <table className="cpm-dv">
                <thead>
                  <tr>
                    <th scope="col">Arma</th>
                    {RANGE_BANDS.map((b) => <th scope="col" key={b}>≤{b}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(RANGED_DV).map(([k, row]) => (
                    <tr key={k}>
                      <th scope="row">{RANGE_LABEL[k] ?? k}</th>
                      {row.map((v, i) => <td key={i}>{v ?? "—"}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
