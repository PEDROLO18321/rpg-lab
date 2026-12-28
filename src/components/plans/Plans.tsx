import { Check } from "lucide-react";
import { Badge, ButtonLink, Button, Note, Panel } from "@/components/kit";
import { getT } from "@/lib/i18n/server";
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

type T = Awaited<ReturnType<typeof getT>>;

const plans = (t: T) => [
  { id: "free", name: t({ pt: "Aventureiro", en: "Adventurer" }), die: D4, pitch: t({ pt: "Para criar e jogar.", en: "To create and play." }), price: "0", slots: "1", unit: t({ pt: "personagem em cada sistema", en: "character in every system" }) },
  { id: "silver", name: t({ pt: "Prata", en: "Silver" }), die: D8, pitch: t({ pt: "Para quem joga em várias mesas.", en: "For players in several campaigns." }), price: t({ pt: "14,90", en: "14.90" }), slots: "+10", unit: t({ pt: "espaços para usar no sistema que quiser", en: "slots to use in any system you like" }) },
  { id: "gold", name: t({ pt: "Ouro", en: "Gold" }), die: D20, pitch: t({ pt: "Para quem coleciona personagens.", en: "For character collectors." }), price: t({ pt: "29,90", en: "29.90" }), slots: t({ pt: "Sem limite", en: "Unlimited" }), unit: t({ pt: "de personagens", en: "characters" }) },
];

const included = (t: T) => [
  t({ pt: "Contas automáticas", en: "Automatic calculations" }), t({ pt: "Dados 3D", en: "3D dice" }), t({ pt: "Mesas do mestre, sem limite", en: "Unlimited GM campaigns" }),
  t({ pt: "Fichas em PDF e JSON", en: "Sheets as PDF and JSON" }), t({ pt: "Oráculo com a sua chave de IA", en: "Oracle with your own AI key" }),
];

function PlanDie({ faces }: { faces: Face[] }) {
  return (
    <svg className="pl-die" viewBox="0 0 64 64" aria-hidden>
      {faces.map(([points, opacity]) => <polygon key={points} points={points} fillOpacity={opacity} />)}
    </svg>
  );
}

export async function Plans({ isAuthed }: { isAuthed: boolean }) {
  const t = await getT();
  return (
    <div className="pl">
      <div className="pl-grid">
        {plans(t).map((p) => {
          const featured = p.id === "silver";
          return (
            <Panel key={p.id} as="article" className={`pl-card${featured ? " pl-card--featured" : ""}`}>
              <div className="pl-card__head">
                <PlanDie faces={p.die} />
                <div>
                  {featured && <Badge tone="accent">{t({ pt: "Mais escolhido", en: "Most popular" })}</Badge>}
                  <h3 className="k-h2">{p.name}</h3>
                  <p className="k-small">{p.pitch}</p>
                </div>
              </div>
              <p className="pl-price">
                <span>R$</span><b className="k-num">{p.price}</b><span>{t({ pt: "/mês", en: "/month" })}</span>
              </p>
              <p className="pl-quota">
                <b className="k-num">{p.slots}</b>
                <span>{p.unit}</span>
              </p>
              {p.price === "0"
                ? <ButtonLink href={isAuthed ? "/dashboard" : "/register"} variant="primary" size="lg" block>{isAuthed ? t({ pt: "Abrir o Salão", en: "Open the Hall" }) : t({ pt: "Começar de graça", en: "Start for free" })}</ButtonLink>
                : <Button variant="secondary" size="lg" block disabled>{t({ pt: "Em breve", en: "Coming soon" })}</Button>}
            </Panel>
          );
        })}
      </div>

      <Panel title={t({ pt: "Em todos os planos", en: "In every plan" })} pad="normal">
        <ul className="pl-incl">
          {included(t).map((item) => <li key={item}><Check aria-hidden />{item}</li>)}
        </ul>
      </Panel>

      <Note>
        {t({
          pt: "O plano pago vende espaço para mais personagens, não o conteúdo dos jogos. Call of Cthulhu e Cyberpunk RED são conteúdo de fã: ficam gratuitos e sem limite para todo mundo, com ou sem plano. As assinaturas ainda não abriram, então por enquanto o uso é livre em tudo.",
          en: "Paid plans sell room for more characters, not the game content. Call of Cthulhu and Cyberpunk RED are fan content: they stay free and unlimited for everyone, with or without a plan. Subscriptions haven't opened yet, so for now everything is free to use.",
        })}
      </Note>
    </div>
  );
}
