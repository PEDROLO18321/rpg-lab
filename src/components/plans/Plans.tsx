import { Check } from "lucide-react";
import { Badge, ButtonLink, Button, Note, Panel } from "@/components/kit";
import "./plans.css";

// Só vitrine: nenhum limite é aplicado e nada é cobrado ainda.
// O que se vende é espaço para personagem, nunca conteúdo de jogo. Ao aplicar
// limites, NÃO contar nem bloquear nada (fichas, mesas, Oráculo) de Call of
// Cthulhu e de Cyberpunk RED: são conteúdo de fã e não podem ser cobrados.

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
  { name: "Aventureiro", die: D4, pitch: "Para criar e jogar.", price: "0", slots: "1", unit: "personagem em cada sistema" },
  { name: "Prata", die: D8, pitch: "Para quem joga em várias mesas.", price: "14,90", slots: "+10", unit: "espaços para usar no sistema que quiser" },
  { name: "Ouro", die: D20, pitch: "Para quem coleciona personagens.", price: "29,90", slots: "Sem limite", unit: "de personagens" },
];

const INCLUDED = [
  "Contas automáticas", "Dados 3D", "Mesas do mestre, sem limite",
  "Fichas em PDF e JSON", "Oráculo com a sua chave de IA",
];

function PlanDie({ faces }: { faces: Face[] }) {
  return (
    <svg className="pl-die" viewBox="0 0 64 64" aria-hidden>
      {faces.map(([points, opacity]) => <polygon key={points} points={points} fillOpacity={opacity} />)}
    </svg>
  );
}

export function Plans({ isAuthed }: { isAuthed: boolean }) {
  return (
    <div className="pl">
      <div className="pl-grid">
        {PLANS.map((p) => {
          const featured = p.name === "Prata";
          return (
            <Panel key={p.name} as="article" className={`pl-card${featured ? " pl-card--featured" : ""}`}>
              <div className="pl-card__head">
                <PlanDie faces={p.die} />
                <div>
                  {featured && <Badge tone="accent">Mais escolhido</Badge>}
                  <h3 className="k-h2">{p.name}</h3>
                  <p className="k-small">{p.pitch}</p>
                </div>
              </div>
              <p className="pl-price">
                <span>R$</span><b className="k-num">{p.price}</b><span>/mês</span>
              </p>
              <p className="pl-quota">
                <b className="k-num">{p.slots}</b>
                <span>{p.unit}</span>
              </p>
              {p.price === "0"
                ? <ButtonLink href={isAuthed ? "/dashboard" : "/register"} variant="primary" size="lg" block>{isAuthed ? "Abrir o Salão" : "Começar de graça"}</ButtonLink>
                : <Button variant="secondary" size="lg" block disabled>Em breve</Button>}
            </Panel>
          );
        })}
      </div>

      <Panel title="Em todos os planos" pad="normal">
        <ul className="pl-incl">
          {INCLUDED.map((t) => <li key={t}><Check aria-hidden />{t}</li>)}
        </ul>
      </Panel>

      <Note>
        O plano pago vende espaço para mais personagens, não o conteúdo dos jogos. Call of Cthulhu e Cyberpunk RED são conteúdo de fã: ficam gratuitos e sem limite para todo mundo, com ou sem plano. As assinaturas ainda não abriram, então por enquanto o uso é livre em tudo.
      </Note>
    </div>
  );
}
