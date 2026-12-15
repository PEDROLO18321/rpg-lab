"use client";

import { useMemo, useState, type ReactNode } from "react";
import { SPECIES, TIER_LABEL, TIER_DESCRIPTION, type PvPeTier } from "@/lib/starwars/species";
import { CLASSES, ARCHETYPE_LABEL, ARCHETYPE_DESCRIPTION, ARCHETYPE_FORMULA, type Archetype, type StarWarsClass } from "@/lib/starwars/classes";
import { SKILLS } from "@/lib/starwars/skills";
import {
  ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, SKILL_GRADE_BONUS, SKILL_GRADE_LABEL, SKILL_GRADE_ORDER,
  ATTR_CREATION_POINTS, ATTR_CREATION_MAX_PER_ATTR,
} from "@/lib/starwars/data";
import { attributeDicePool } from "@/lib/starwars/creation";
import { PLANETS } from "@/lib/starwars/planets";
import { GENERAL_POWERS_BASIC, GENERAL_POWERS_ADVANCED } from "@/lib/starwars/powers/generalPowers";
import { getAbilitiesGroupedByLevel, getClassMilestones } from "@/lib/starwars/powers/registry";
import { SABRE_FORMS, SABRE_FORM_BY_ID } from "@/lib/starwars/sabreForms";
import { ITEMS, CATEGORY_LABEL, CATEGORY_ORDER, type ItemCategory } from "@/lib/starwars/items";
import {
  MAX_LEVEL, CLASS_LEVEL_CAP, FREE_MULTICLASS_LEVEL, EXPERT_SKILLS_PER_MULTICLASS,
  PATH_CLASS_UNLOCK_LEVEL, POOL_CLASS_IDS, ppMaxPerTurn, ppLevelUpGain,
} from "@/lib/starwars/leveling";
import { damageLevelMultiplier } from "@/lib/starwars/damage";
import { Badge, Input, Panel, Select, Stat, Workspace } from "@/components/kit";
import "./ficha.css";

type Sec =
  | "guia" | "visao" | "atributos" | "pericias" | "criacao" | "planetas" | "especies" | "classes"
  | "habilidades" | "sabres" | "poderes" | "progressao" | "combate" | "itens";

const SECTIONS: { id: Sec; label: string }[] = [
  { id: "guia", label: "Como usar a ficha" },
  { id: "visao", label: "Visão geral" },
  { id: "atributos", label: "Atributos e dados" },
  { id: "pericias", label: "Perícias" },
  { id: "criacao", label: "Criação" },
  { id: "planetas", label: "Planetas" },
  { id: "especies", label: "Espécies" },
  { id: "classes", label: "Classes" },
  { id: "habilidades", label: "Habilidades de classe" },
  { id: "sabres", label: "Formas de sabre" },
  { id: "poderes", label: "Poderes gerais" },
  { id: "progressao", label: "Progressão" },
  { id: "combate", label: "Combate e dano" },
  { id: "itens", label: "Equipamentos" },
];

const mod = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
const gapStyle = (g: string) => ({ "--k-gap": g }) as React.CSSProperties;

function Sec({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <Panel title={title}>
      <div className="k-stack" style={gapStyle("var(--sp-5)")}>
        {note && <p className="k-text">{note}</p>}
        {children}
      </div>
    </Panel>
  );
}

function Card({ title, tag, gold, children }: { title: string; tag?: ReactNode; gold?: boolean; children?: ReactNode }) {
  return (
    <div className={gold ? "sws-card sws-card--gold" : "sws-card"}>
      <div className="sws-card__head">
        <strong className="sws-card__title">{title}</strong>
        {tag}
      </div>
      {children}
    </div>
  );
}

export function RulesManual() {
  const [sec, setSec] = useState<Sec>("guia");
  return (
    <Workspace<Sec> label="Capítulos do manual" items={SECTIONS} value={sec} onChange={setSec}>
      {sec === "guia" && <Guia />}
      {sec === "visao" && <VisaoGeral />}
      {sec === "atributos" && <Atributos />}
      {sec === "pericias" && <Pericias />}
      {sec === "criacao" && <Criacao />}
      {sec === "planetas" && <Planetas />}
      {sec === "especies" && <Especies />}
      {sec === "classes" && <ClassesSection />}
      {sec === "habilidades" && <HabilidadesClasse />}
      {sec === "sabres" && <Sabres />}
      {sec === "poderes" && <PoderesGerais />}
      {sec === "progressao" && <Progressao />}
      {sec === "combate" && <Combate />}
      {sec === "itens" && <Equipamentos />}
    </Workspace>
  );
}

function Guia() {
  return (
    <Sec title="Como usar a ficha">
      <div className="sws-prose">
        <p><strong>Ficha</strong>: o retrato do personagem, só para ler. Atributos, perícias treinadas, habilidades aprendidas, poderes gerais, mochila e história.</p>
        <p><strong>Jogar</strong>: a ficha na mesa. Ajuste Vida, Energia e Poder (com pontos temporários), toque num atributo ou perícia para rolar pela regra do sistema, ou use os dados livres. Em Habilidades, usar uma habilidade rola o efeito e já desconta a Energia; em Dano, o valor já vem escalado pelo nível; poderes gerais descontam Poder; a Mochila guarda o inventário.</p>
        <p><strong>Editar</strong>: para consertar erros à mão, como nome, retrato, atributos, recursos, nível, XP e história. Não concede nada automaticamente.</p>
        <p><strong>Evoluir</strong>: o botão no topo abre o assistente de nível. Você escolhe qual classe recebe o nível (ou abre uma nova) e a evolução do momento: habilidade, grau de perícia ou atributo. Níveis múltiplos de 5 e de 10 pedem escolhas extras.</p>
      </div>
    </Sec>
  );
}

function VisaoGeral() {
  return (
    <Sec title="Visão geral do sistema">
      <div className="sws-prose">
        <p><strong>Star Wars: Além da Fronteira</strong> é um sistema autoral d20 numa linha do tempo alternativa, centrado na exploração das Regiões Desconhecidas. Cada personagem tem 6 atributos, 25 perícias e três recursos: <strong>PV</strong> (Vida), <strong>PE</strong> (Energia, que paga habilidades de classe) e <strong>PP</strong> (Poder, que paga poderes gerais).</p>
        <p>Os testes não rolam um d20 fixo: o número de dados depende do valor do atributo (veja Atributos e dados) e o bônus de grau da perícia soma no fim.</p>
        <p>Todo personagem tem uma <strong>espécie</strong> (35 opções), um <strong>planeta de origem</strong> (28 opções, cada um com uma Habilidade Natal de +5 em perícia) e uma <strong>classe</strong> (3 arquétipos: Marcial, Especialista e Sensível à Força). O nível vai de 1 a {MAX_LEVEL.toLocaleString("pt-BR")}, com <strong>multiclasse</strong> livre a partir do nível {FREE_MULTICLASS_LEVEL} e teto de {CLASS_LEVEL_CAP} níveis por classe.</p>
        <p>As 3 classes-base ligadas à Força (Padawan Jedi, Acólito Sith, Andarilho da Força) aprendem <strong>Formas de Sabre de Luz</strong> e, a partir do nível {PATH_CLASS_UNLOCK_LEVEL}, liberam classes de Caminho ainda mais poderosas.</p>
      </div>
    </Sec>
  );
}

function Atributos() {
  const examples = [-2, -1, 0, 1, 2, 3, 4];
  return (
    <Sec title="Atributos e dados" note="Os 6 atributos vão de valores negativos (raros, penalidade de espécie) até tipicamente +4. Cada teste rola uma quantidade de d20 que depende do valor do atributo usado.">
      <div className="k-grid" style={{ "--k-min": "120px", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
        {ATTR_KEYS.map((k) => <Stat key={k} label={ATTR_ABBR[k]} value={ATTR_LABEL[k]} />)}
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="sws-table">
          <thead><tr><th>Valor</th><th>Rola</th><th>Fica com</th></tr></thead>
          <tbody>
            {examples.map((v) => {
              const p = attributeDicePool(v);
              return <tr key={v}><td>{mod(v)}</td><td>{p.dice}d20</td><td>{p.take === "highest" ? "o maior resultado" : "o menor resultado"}</td></tr>;
            })}
          </tbody>
        </table>
      </div>
      <p className="k-small">Valor 2 ou mais: N d20 (N = valor), fica com o maior. Valor 1: um d20 comum. Valor 0: 2d20, fica com o menor. Valor negativo: (2 + |valor|) d20, fica com o menor; quanto mais negativo, pior.</p>
    </Sec>
  );
}

function Pericias() {
  return (
    <Sec title="Perícias" note="25 perícias, cada uma ligada a 1 a 3 atributos (você usa o que fizer sentido na hora). O grau de treinamento soma ao resultado do dado.">
      <div className="k-grid" style={{ "--k-min": "100px", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
        {SKILL_GRADE_ORDER.map((g) => <Stat key={g} label={SKILL_GRADE_LABEL[g]} value={`+${SKILL_GRADE_BONUS[g]}`} />)}
      </div>
      <div className="sws-cards">
        {SKILLS.map((s) => <Card key={s.id} title={s.name} tag={<Badge tone="accent">{s.attrs.map((a) => ATTR_ABBR[a]).join("/")}</Badge>} />)}
      </div>
    </Sec>
  );
}

function Criacao() {
  const steps = [
    { title: "Distribua atributos", text: `${ATTR_CREATION_POINTS} pontos livres entre os 6 atributos, partindo de 0. No máximo +${ATTR_CREATION_MAX_PER_ATTR} num atributo só na criação.` },
    { title: "Escolha uma espécie", text: "Aplica o ajuste de atributo da espécie (o Humano distribui +2/+2/+1/+1/+1/−1 como quiser), define o perfil de Vida e Energia e dá 2 perícias iniciais de graça." },
    { title: "Escolha um planeta", text: "Dá a Habilidade Natal: +5 fixo numa perícia específica (ou a escolher, quando o planeta lista duas), por cima do grau normal." },
    { title: "Escolha uma classe", text: "Define o arquétipo (Marcial, Especialista ou Sensível à Força), que fixa as fórmulas de Vida e Energia e o multiplicador de perícias." },
    { title: "Treine perícias", text: "Quantidade = INT final × multiplicador do arquétipo, arredondada para cima. Especialista e Sensível multiplicam por 2; Marcial por 1,5." },
    { title: "Recursos iniciais", text: "Vida e Energia seguem a fórmula do arquétipo mais o bônus de perfil da espécie. Poder = 2 + Presença + modificador de PP da classe." },
  ];
  return (
    <Sec title="Criação de personagem">
      <ol className="sws-steps">
        {steps.map((s) => (
          <li key={s.title}><div><strong style={{ color: "var(--text)" }}>{s.title}</strong><p className="k-text">{s.text}</p></div></li>
        ))}
      </ol>
      <span className="k-eyebrow">Fórmulas por arquétipo (nível 1)</span>
      <div className="sws-cards">
        {(Object.keys(ARCHETYPE_FORMULA) as Archetype[]).map((a) => {
          const f = ARCHETYPE_FORMULA[a];
          return (
            <Card key={a} title={ARCHETYPE_LABEL[a]}>
              <p className="k-small">{ARCHETYPE_DESCRIPTION[a]}</p>
              <p className="k-small">PV 1: {f.pv1Base} + VIG×{f.pv1VigMult}</p>
              <p className="k-small">PE 1: {f.pe1Base} + SEN×{f.pe1SenMult}</p>
              <p className="k-small">Por nível: +{f.pvPerLevelBase}+VIG×{f.pvPerLevelVigMult} PV, +{f.pePerLevelBase}+SEN×{f.pePerLevelSenMult} PE</p>
              <p className="k-small">Perícias treinadas: INT × {f.skillMultiplier}</p>
            </Card>
          );
        })}
      </div>
    </Sec>
  );
}

function Planetas() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? PLANETS.filter((p) => p.name.toLowerCase().includes(term) || p.naturalAbility.name.toLowerCase().includes(term)) : PLANETS;
  }, [q]);
  return (
    <Sec title="Planetas de origem" note="28 planetas jogáveis. Cada um dá a Habilidade Natal: +5 numa perícia (ou à escolha entre duas).">
      <Input type="search" aria-label="Buscar planeta" placeholder="Buscar planeta…" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="k-small">{filtered.length} de {PLANETS.length}</p>
      <div className="sws-cards">
        {filtered.map((p) => (
          <Card key={p.id} title={p.name}>
            <p className="k-small">{p.description}</p>
            <strong className="k-small" style={{ color: "var(--accent-light)" }}>{p.naturalAbility.name}</strong>
            <p className="k-small">{p.naturalAbility.description}</p>
          </Card>
        ))}
      </div>
    </Sec>
  );
}

const TIER_BONUS: Record<PvPeTier, { pv: number; pe: number }> = {
  robusto: { pv: 4, pe: 2 }, robusto_extremo: { pv: 5, pe: 1 }, equilibrado: { pv: 3, pe: 3 },
  sensivel: { pv: 2, pe: 4 }, sensivel_extremo: { pv: 1, pe: 5 },
};

function Especies() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? SPECIES.filter((s) => s.name.toLowerCase().includes(term)) : SPECIES;
  }, [q]);
  return (
    <Sec title="Espécies" note="35 espécies jogáveis. Cada uma tem ajustes fixos de atributo (menos o Humano, que escolhe), 2 perícias iniciais e um perfil de Vida e Energia.">
      <div className="k-grid" style={{ "--k-min": "170px", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
        {(Object.keys(TIER_LABEL) as PvPeTier[]).map((t) => (
          <Stat key={t} label={TIER_LABEL[t]} value={`+${TIER_BONUS[t].pv}/+${TIER_BONUS[t].pe}`} sub="PV / PE" title={TIER_DESCRIPTION[t]} />
        ))}
      </div>
      <Input type="search" aria-label="Buscar espécie" placeholder="Buscar espécie…" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="k-small">{filtered.length} de {SPECIES.length}</p>
      <div className="sws-cards">
        {filtered.map((s) => (
          <Card key={s.id} title={s.name} tag={<Badge tone="accent">{TIER_LABEL[s.tier]}</Badge>}>
            <p className="k-small">{s.description}</p>
            <p className="k-small"><em>{s.appearance}</em></p>
            <p className="k-small" style={{ color: "var(--gold)" }}>
              {s.attrFreeChoice
                ? `Escolha livre: +2 em ${s.attrFreeChoice.plus2}, +1 em ${s.attrFreeChoice.plus1}, −1 em ${s.attrFreeChoice.minus1} atributo(s)`
                : ATTR_KEYS.filter((k) => s.attrBonus[k]).map((k) => `${ATTR_ABBR[k]} ${mod(s.attrBonus[k]!)}`).join(", ")}
            </p>
            <p className="k-small">Perícias iniciais: {s.initialSkills.map((id) => SKILLS.find((sk) => sk.id === id)?.name ?? id).join(", ")}</p>
          </Card>
        ))}
      </div>
    </Sec>
  );
}

function classTag(c: StarWarsClass): string | null {
  if (c.isForceBase) return "Base da Força";
  if (c.isPathClass) return "Caminho";
  if (c.isPropheticClass) return "Profecia";
  return null;
}

function ClassesSection() {
  return (
    <Sec title="Classes e arquétipos" note={`18 classes: 13 comuns (3 ligadas à Força), 3 de Caminho (abrem no nível ${PATH_CLASS_UNLOCK_LEVEL} de uma classe-base da Força) e 2 de Profecia (abrem ao descobrir a profecia). As 5 especiais só aparecem na subida de nível, nunca na criação.`}>
      <div className="sws-cards">
        {CLASSES.map((c) => {
          const tag = classTag(c);
          return (
            <Card key={c.id} title={c.name} tag={<Badge tone="accent">{ARCHETYPE_LABEL[c.archetype]}</Badge>}>
              <p className="k-small">{c.description}</p>
              <p className="k-small">Modificador de PP: {mod(c.ppModifier)}{tag && <span style={{ color: "var(--gold)" }}> · {tag}</span>}</p>
            </Card>
          );
        })}
      </div>
    </Sec>
  );
}

function HabilidadesClasse() {
  const [classId, setClassId] = useState(CLASSES[0].id);
  const isPool = POOL_CLASS_IDS.has(classId);
  const groups = getAbilitiesGroupedByLevel(classId, 40);
  const milestones = getClassMilestones(classId);
  const tags = (a: { peCost: number; damageDice?: string; weaponDamage?: string; dt?: number; heal?: boolean; healOrDamage?: boolean }) =>
    [`${a.peCost} PE`, a.damageDice, a.weaponDamage === "sabre" && "6d6×atributo + Sabres de Luz", a.dt !== undefined && `DT ${a.dt}`, a.heal && "Cura", a.healOrDamage && "Cura ou dano"].filter(Boolean).join(" · ");

  return (
    <Sec title="Habilidades de classe">
      <div className="sws-prose">
        <p><strong>Sistema de conjuntos</strong> (13 classes): as habilidades abrem em blocos nos níveis 1, 6, 11 e 16. Um bloco nunca fecha: a cada nível na classe você escolhe 1 habilidade entre todas as já abertas que ainda não pegou.</p>
        <p><strong>Sistema linear</strong> (5 classes especiais): uma habilidade cadastrada por nível exato, sem escolha.</p>
        <p>Todas as classes revelam <strong>Marcos</strong> nos níveis 25, 30, 35 e 40, depois de completar o nível 20 na classe.</p>
      </div>
      <Select aria-label="Classe" value={classId} onChange={(e) => setClassId(e.target.value)} style={{ maxWidth: 340 }}>
        {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
      {groups.length === 0 && <p className="k-text">Sem habilidades cadastradas até o nível 40 para esta classe.</p>}
      {groups.map(({ level, abilities }) => (
        <div key={level} className="k-stack" style={gapStyle("var(--sp-2)")}>
          <span className="k-eyebrow">{isPool ? `Conjunto que abre no nível ${level}` : `Nível ${level}`}</span>
          <div className="sws-cards">
            {abilities.map((a) => (
              <Card key={a.name} title={a.name}>
                <p className="k-small">{a.description}</p>
                <p className="k-small" style={{ color: "var(--accent-light)" }}>{tags(a)}</p>
              </Card>
            ))}
          </div>
        </div>
      ))}
      {milestones.length > 0 && (
        <div className="k-stack" style={gapStyle("var(--sp-2)")}>
          <span className="k-eyebrow">Marcos (25, 30, 35, 40)</span>
          <div className="sws-cards">
            {milestones.map((m) => (
              <Card key={m.name} gold title={`Nível ${m.level}: ${m.name}`}>
                <p className="k-small">{m.description}</p>
                <p className="k-small" style={{ color: "var(--accent-light)" }}>{tags(m)}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </Sec>
  );
}

function Sabres() {
  return (
    <Sec title="Formas de sabre de luz" note="Só Padawan Jedi, Acólito Sith e Andarilho da Força aprendem Formas. São 7, numa roda de vantagem: cada forma vence 3 e perde para 3.">
      <div className="sws-cards">
        {SABRE_FORMS.map((f) => (
          <Card key={f.id} title={`Forma ${f.numeral}: ${f.name}`}>
            <p className="k-small">{f.style}</p>
            <p className="k-small" style={{ color: "var(--green)" }}>Vence: {f.beats.map((id) => SABRE_FORM_BY_ID[id]?.name).join(", ")}</p>
            <p className="k-small" style={{ color: "var(--danger)" }}>Perde para: {f.losesTo.map((id) => SABRE_FORM_BY_ID[id]?.name).join(", ")}</p>
          </Card>
        ))}
      </div>
    </Sec>
  );
}

function PoderesGerais() {
  const [q, setQ] = useState("");
  const match = (p: { name: string; description: string }) => {
    const term = q.trim().toLowerCase();
    return !term || p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term);
  };
  const basic = GENERAL_POWERS_BASIC.filter(match);
  const advanced = GENERAL_POWERS_ADVANCED.filter(match);
  const card = (p: (typeof GENERAL_POWERS_BASIC)[number]) => (
    <Card key={p.id} title={p.name} tag={<Badge tone="gold">{p.cost} PP</Badge>}>
      <p className="k-small">{p.description}</p>
      <p className="k-small">{p.sustain === "sustentado" ? "Sustentado" : "Instantâneo"}{p.prerequisite && ` · Requer: ${p.prerequisite}`}</p>
    </Card>
  );
  return (
    <Sec title="Poderes gerais" note="50 poderes que qualquer classe ou espécie pode usar, pagos em Poder (PP). Os sustentados continuam ativos enquanto você mantiver o custo.">
      <Input type="search" aria-label="Buscar poder" placeholder="Buscar poder…" value={q} onChange={(e) => setQ(e.target.value)} />
      <span className="k-eyebrow">Básicos ({basic.length})</span>
      <div className="sws-cards">{basic.map(card)}</div>
      <span className="k-eyebrow">Avançados ({advanced.length})</span>
      <div className="sws-cards">{advanced.map(card)}</div>
    </Sec>
  );
}

function Progressao() {
  return (
    <Sec title="Progressão e nível">
      <div className="sws-prose">
        <p>O nível total vai de 1 a <strong>{MAX_LEVEL.toLocaleString("pt-BR")}</strong>. Cada classe tem teto de <strong>{CLASS_LEVEL_CAP}</strong> níveis; o excedente vira nível bônus (sem classe) ou multiclasse.</p>
        <p>Todo nível soma Vida e Energia (pela fórmula da classe que recebe o nível) e Poder (+{ppLevelUpGain(0)} + Presença). Além disso, cada nível pede <strong>1 escolha obrigatória</strong>, nesta ordem de prioridade:</p>
      </div>
      <ol className="sws-steps">
        <li><p className="k-text">Habilidade de classe, se a classe tiver uma disponível agora.</p></li>
        <li><p className="k-text">Perícia: treina uma nova ou sobe o grau de uma que você já tem.</p></li>
        <li><p className="k-text">+1 atributo, só se todas as perícias já estiverem no grau máximo.</p></li>
      </ol>
      <div className="sws-cards">
        <Card gold title="Múltiplo de 5"><p className="k-small">Bônus extra: +1 perícia (nova ou grau acima) e +1 poder geral.</p></Card>
        <Card gold title="Múltiplo de 10"><p className="k-small">Acumula o bônus do 5, mais +1 atributo.</p></Card>
      </div>
      <span className="k-eyebrow">Multiclasse</span>
      <div className="sws-prose">
        <p>Janela livre: ao chegar ao nível {FREE_MULTICLASS_LEVEL} pela primeira vez, com uma só classe, você abre a segunda sem custo.</p>
        <p>Depois disso, cada nova classe exige perícias no grau Expert ou acima: {EXPERT_SKILLS_PER_MULTICLASS} para a 2ª paga, {EXPERT_SKILLS_PER_MULTICLASS * 2} para a 3ª, {EXPERT_SKILLS_PER_MULTICLASS * 3} para a 4ª, e assim por diante.</p>
        <p>As 3 classes-base da Força não convivem entre si, nem duas classes de Caminho. Classes de Caminho só abrem com nível {PATH_CLASS_UNLOCK_LEVEL}+ em Padawan Jedi, Acólito Sith ou Andarilho da Força.</p>
      </div>
    </Sec>
  );
}

function Combate() {
  const levels = [1, 5, 10, 20, 40, 100];
  return (
    <Sec title="Combate e escala de dano" note="Dano final = dano base × (1 + nível ÷ 5). A base é o valor cadastrado na habilidade ou item no nível 1; a fórmula escala sem teto.">
      <div style={{ overflowX: "auto" }}>
        <table className="sws-table">
          <thead><tr><th>Nível</th><th>Multiplicador</th><th>Base 10 vira</th></tr></thead>
          <tbody>
            {levels.map((lvl) => (
              <tr key={lvl}><td>{lvl}</td><td>×{damageLevelMultiplier(lvl).toFixed(2)}</td><td>{Math.round(10 * damageLevelMultiplier(lvl))}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sws-prose">
        <p><strong>Exceção, o sabre de luz:</strong> o golpe de sabre (cru ou numa Forma) não segue essa escala. É sempre <strong>6d6 × o maior entre AGI, FOR e SEN</strong>, mais o total da perícia Sabres de Luz somado por fora (essa parte não escala com o nível).</p>
        <p><strong>Limite de Poder por turno:</strong> 3 + metade do nível, arredondada para cima. No nível 40, por exemplo, até {ppMaxPerTurn(40)} PP num único turno, mesmo com mais na reserva.</p>
      </div>
    </Sec>
  );
}

function Equipamentos() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<ItemCategory | "">("");
  const filtered = useMemo(() => {
    let list = ITEMS;
    if (cat) list = list.filter((i) => i.category === cat);
    const term = q.trim().toLowerCase();
    if (term) list = list.filter((i) => i.name.toLowerCase().includes(term) || i.description.toLowerCase().includes(term));
    return list;
  }, [q, cat]);
  return (
    <Sec title="Equipamentos" note="Catálogo de armas, armaduras, escudos, explosivos, equipamento médico, gadgets, drones e itens raros. O dano listado é a base (nível 1) e escala junto com quem o equipa.">
      <div className="k-row">
        <Input type="search" aria-label="Buscar item" placeholder="Buscar item…" value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: "1 1 200px" }} />
        <Select aria-label="Categoria" value={cat} onChange={(e) => setCat(e.target.value as ItemCategory | "")} style={{ flex: "0 1 220px" }}>
          <option value="">Todas as categorias</option>
          {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </Select>
      </div>
      <p className="k-small">{filtered.length} de {ITEMS.length} itens</p>
      <div className="sws-cards">
        {filtered.map((i) => (
          <Card key={i.id} title={i.name} tag={<Badge tone="accent">{i.rarity}</Badge>}>
            <p className="k-small">{CATEGORY_LABEL[i.category]} · {i.price.toLocaleString("pt-BR")} créd. · {i.weight}kg</p>
            <p className="k-small">{i.description}</p>
            {(i.damage || i.defenseBonus || i.range) && (
              <p className="k-small" style={{ color: "var(--accent-light)" }}>
                {i.damage && `Dano ${i.damage}${i.damageType ? ` (${i.damageType})` : ""}`}
                {i.defenseBonus && `Defesa +${i.defenseBonus}`}
                {i.range && ` · ${i.range}`}
              </p>
            )}
            {i.special && <p className="k-small" style={{ color: "var(--gold)" }}>{i.special}</p>}
          </Card>
        ))}
      </div>
    </Sec>
  );
}
