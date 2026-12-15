"use client";

import { useState } from "react";
import { BookMarked } from "lucide-react";
import { Chip, Note } from "@/components/kit";
import { Fold, ToolHead } from "../../mesa-ui";
import { CATEGORY_COLOR, CONDITIONS, CONDITION_BY_ID, type Alvo, type ConditionCategory, type Restricao } from "@/lib/tormenta/conditions";
import { EXEMPLOS_ACUMULO, REGRA_ACUMULO, resolveCondicoes } from "@/lib/tormenta/effects";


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

function Resultado({ ids }: { ids: string[] }) {
  const r = resolveCondicoes(ids);
  const mods = (Object.entries(r.modificadores) as [Alvo, number][]).filter(([a, v]) => a !== "deslocamento" && v !== 0);
  const d = r.deslocamento;
  const desloc = [d.fator !== 1 && `×${virgula(d.fator)}`, d.maximo !== null && `máx. ${virgula(d.maximo)} m`, d.ajuste !== 0 && `${sinal(d.ajuste)} m`].filter(Boolean).join(", ");
  const vazio = mods.length === 0 && !desloc && r.restricoes.length === 0;
  return (
    <div className="k-stack" >
      <span className="k-text"><b>Em vigor:</b> {r.ativas.length ? r.ativas.map(nomeCond).join(", ") : "nenhuma"}</span>
      {mods.length > 0 && (
        <span className="k-row">
          {mods.map(([a, v]) => <span key={a} className="mz-cond">{ALVO_LABEL[a]} {sinal(v)}</span>)}
        </span>
      )}
      {desloc && <span className="k-text"><b>Deslocamento:</b> {desloc}</span>}
      {r.restricoes.length > 0 && <span className="k-text"><b>Restrições:</b> {r.restricoes.map((x) => RESTRICAO_LABEL[x]).join("; ")}</span>}
      {vazio && <span className="k-text">Sem modificadores numéricos.</span>}
      {r.avisos.map((a, i) => <span key={i} className="k-text mz-bad">{a}</span>)}
    </div>
  );
}

function SecaoAcumulo() {
  const [marcadas, setMarcadas] = useState<string[]>([]);
  const alternar = (id: string) => setMarcadas((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));

  return (
    <div className="k-stack">
      <Note>{REGRA_ACUMULO}</Note>

      <div className="k-stack">
        <h3 className="k-eyebrow">Exemplos calculados ao vivo</h3>
        <div className="k-grid mz-gens">
          {EXEMPLOS_ACUMULO.map((e) => (
            <div key={e.titulo} className="mz-block">
              <p className="mz-block__name">{e.titulo}</p>
              <Resultado ids={e.ids} />
              <p className="k-small">Livro: {e.resultado}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="k-stack">
        <h3 className="k-eyebrow">Repetir agrava</h3>
        {CADEIAS.map((c) => <div key={c[0]} className="mz-block k-text">{c.map(nomeCond).join(" → ")}</div>)}
      </div>

      <div className="mz-block k-stack">
        <h3 className="k-eyebrow">Calculadora de condições</h3>
        <p className="k-text">Marque as condições que o alvo tem e veja o efeito combinado.</p>
        <div className="k-row">
          {CONDITIONS.map((c) => <Chip key={c.id} on={marcadas.includes(c.id)} title={c.desc} onClick={() => alternar(c.id)}>{c.name}</Chip>)}
        </div>
        <Resultado ids={marcadas} />
        {marcadas.length > 0 && <div className="k-row"><button type="button" className="k-btn k-btn--ghost k-btn--sm" onClick={() => setMarcadas([])}>Limpar seleção</button></div>}
      </div>
    </div>
  );
}

function SecaoCondicoes() {
  const categorias = (Object.keys(CATEGORIA_LABEL) as ConditionCategory[]).filter((k) => CONDITIONS.some((c) => c.category === k));
  return (
    <div className="k-stack">
      {categorias.map((k) => (
        <div key={k} className="k-stack">
          <h3 className="k-eyebrow">
            <span aria-hidden className="mz-dot" style={{ "--c": CATEGORY_COLOR[k] } as React.CSSProperties} />
            {CATEGORIA_LABEL[k]}
          </h3>
          <dl className="mz-kv">
            {CONDITIONS.filter((c) => c.category === k).map((c) => (
              <div key={c.id} className="mz-kv__row">
                <dt>{c.name}</dt>
                <dd>{c.desc}{c.impoe && <em> Impõe: {c.impoe.map(nomeCond).join(", ")}.</em>}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

export function TormentaGuide() {
  const [open, setOpen] = useState<string | null>("acumulo");

  function goTo(id: string) {
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(`regra-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div className="mz-tool">
      <ToolHead icon={<BookMarked />} title="Manual da Mesa" lead="Lembretes de Tormenta 20 (Jogo do Ano) para decidir rápido: acúmulo de efeitos, resistência, magia, perícias, combate e condições. Para o texto completo, consulte o livro." />

      <nav aria-label="Seções do guia" className="k-row">
        {SECTIONS.map((s) => <Chip key={s.id} on={open === s.id} onClick={() => goTo(s.id)}>{s.title}</Chip>)}
      </nav>

      <div className="mz-folds">
        {SECTIONS.map((s) => (
          <section key={s.id} id={`regra-${s.id}`} className="mz-anchor">
            <Fold open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} title={s.title} sub={s.note}>
              <div className="k-stack">
                {s.custom === "acumulo" && <SecaoAcumulo />}
                {s.custom === "condicoes" && <SecaoCondicoes />}
                {s.blocks.map((b, bi) => (
                  <div key={bi} className="k-stack">
                    {b.heading && <h3 className="k-eyebrow">{b.heading}</h3>}
                    {b.intro && <p className="k-text mz-intro">{b.intro}</p>}
                    <dl className="mz-kv">
                      {b.rows.map((r, ri) => (
                        <div key={ri} className="mz-kv__row">
                          <dt>{r.term}</dt>
                          <dd>{r.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </Fold>
          </section>
        ))}
      </div>
    </div>
  );
}
