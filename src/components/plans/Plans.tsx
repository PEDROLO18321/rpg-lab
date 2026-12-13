import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import "./plans.css";

// Só vitrine: nenhum limite é aplicado e nada é cobrado ainda.
// Ao aplicar limites, NÃO contar fichas/campanhas de Call of Cthulhu nem de
// Cyberpunk RED: são conteúdo de fã (Fan Material Policy da Chaosium, Homebrew
// Content Policy da R. Talsorian) e não podem ser cobradas.

type Face = [points: string, opacity: number];

/** Um dado por plano, com mais faces a cada degrau: d4, d8 e d20. */
const D4: Face[] = [["32,5 5,47 37,59", 0.34], ["32,5 37,59 59,43", 0.14]];
const D8: Face[] = [
  ["32,3 6,29 27,38", 0.38], ["32,3 27,38 58,30", 0.22],
  ["32,61 6,29 27,38", 0.16], ["32,61 27,38 58,30", 0.08],
];
const D20: Face[] = [
  ["32,16 46.5,41 17.5,41", 0.42],
  ["32,3 32,16 57,17.5", 0.2], ["32,3 32,16 7,17.5", 0.3],
  ["32,16 46.5,41 57,17.5", 0.24], ["32,16 17.5,41 7,17.5", 0.34],
  ["46.5,41 57,17.5 57,46.5", 0.12], ["17.5,41 7,17.5 7,46.5", 0.2],
  ["46.5,41 17.5,41 32,61", 0.16], ["46.5,41 57,46.5 32,61", 0.06], ["17.5,41 7,46.5 32,61", 0.1],
];

const PLANS = [
  { name: "Aventureiro", die: D4, pitch: "Para conhecer o laboratório.", price: "0", characters: 1, campaigns: 1, joiner: "ou" },
  { name: "Prata", die: D8, pitch: "Para quem joga em várias mesas.", price: "14,90", characters: 10, campaigns: 3, joiner: "e" },
  { name: "Ouro", die: D20, pitch: "Para quem joga e mestra sempre.", price: "29,90", characters: Infinity, campaigns: Infinity, joiner: "e" },
];

const INCLUDED = [
  "Os seis sistemas", "Contas automáticas", "Dados 3D", "Área do Mestre",
  "Fichas em PDF e JSON", "Mestre IA com a sua chave",
];

function Quota({ n, one, many }: { n: number; one: string; many: string }) {
  return (
    <span className="plan__quota-cell">
      {n === Infinity
        ? <><b aria-hidden>∞</b><span className="sr-only">Sem limite de</span></>
        : <b>{n}</b>}
      {" "}<span>{n === 1 ? one : many}</span>
    </span>
  );
}

function PlanDie({ faces }: { faces: Face[] }) {
  return (
    <svg className="plan__die" viewBox="0 0 64 64" aria-hidden>
      {faces.map(([points, opacity]) => <polygon key={points} points={points} fillOpacity={opacity} />)}
    </svg>
  );
}

/** Chamada para /planos na página inicial de quem já entrou. */
export function PlansBanner() {
  return (
    <Card variant="highlight" padding="none" className="plans-cta">
      <div className="plans-cta__text">
        <h2 className="plans-cta__title">Conheça nossos planos</h2>
        <p className="plans-cta__sub">Mais personagens e mais campanhas na mesma conta, para quem joga uma mesa ou mestra várias.</p>
        <Button href="/planos" size="lg" className="home-cta" iconRight="arrowRight">Ver os planos</Button>
      </div>
      <ul className="plans-cta__dice">
        {PLANS.map((p) => (
          <li key={p.name}>
            <PlanDie faces={p.die} />
            <b>{p.name}</b>
            <span>R$ {p.price}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function Plans({ isAuthed, heading: Heading }: { isAuthed: boolean; heading: "h2" | "h3" }) {
  return (
    <>
      <div className="plans">
        {PLANS.map((p) => (
          <Card key={p.name} variant={p.name === "Prata" ? "highlight" : "default"} padding="lg" className={p.name === "Prata" ? "plan plan--featured grad-ring" : "plan"}>
            <PlanDie faces={p.die} />
            <div>
              <Heading className="plan__name">{p.name}</Heading>
              <p className="plan__pitch">{p.pitch}</p>
            </div>
            <p className="plan__price">
              <span>R$</span> <b>{p.price}</b> <span>por mês</span>
            </p>
            <p className="plan__quota">
              <Quota n={p.characters} one="personagem" many="personagens" />
              {" "}<i>{p.joiner}</i>{" "}
              <Quota n={p.campaigns} one="campanha" many="campanhas" />
            </p>
            {p.price === "0"
              ? <Button href={isAuthed ? "/dashboard" : "/register"} size="lg" block>{isAuthed ? "Ir para o laboratório" : "Criar conta grátis"}</Button>
              : <Button variant="secondary" size="lg" block disabled>Em breve</Button>}
          </Card>
        ))}
      </div>

      <div className="plans-all">
        <p className="plans-all__title">Todos os planos têm</p>
        <ul>{INCLUDED.map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>
      </div>
      <p className="plans-note">
        As quantidades valem para a conta toda, somando os sistemas. Call of Cthulhu e Cyberpunk RED ficam de fora: são conteúdo de fã, gratuitos e sem limite em qualquer plano. As assinaturas ainda não abriram: por enquanto, o uso é livre e sem limites.
      </p>
    </>
  );
}
