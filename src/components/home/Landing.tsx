import { ArrowRight, BookOpen, Calculator, Dices, Map as MapIcon, Sparkles, TrendingUp, Users, WandSparkles } from "lucide-react";
import { ScrollOrnaments } from "@/components/backdrop/ScrollOrnaments";
import { ButtonLink } from "@/components/kit";
import { Plans } from "@/components/plans/Plans";
import { SYSTEM_ORDER } from "@/components/ui/systemArt";
import { LiveDemo } from "./LiveDemo";
import { SystemShelf } from "./SystemShelf";
import "./home.css";

// Apresentação para quem não entrou (com sessão, "/" mostra MemberHome): topo
// centralizado, sistemas, números, recursos, demonstração, passos, planos e convite.

const FEATURES = [
  {
    who: "Para quem joga",
    items: [
      { icon: WandSparkles, title: "Criação guiada", text: "Passo a passo, ou uma ficha pronta no nível que você escolher." },
      { icon: Calculator, title: "Ficha que calcula", text: "Mude um valor e bônus, totais e modificadores se ajustam sozinhos." },
      { icon: Dices, title: "Rolagem na ficha", text: "Toque numa perícia e o dado rola com o bônus certo já somado." },
      { icon: TrendingUp, title: "Evolução pelas regras", text: "Suba de nível com as escolhas que o seu sistema prevê." },
    ],
  },
  {
    who: "Para quem mestra",
    items: [
      { icon: BookOpen, title: "Campanhas", text: "NPCs, bestiário, iniciativa, pistas e notas de sessão juntos." },
      { icon: Users, title: "Fichas do grupo", text: "Os personagens dos jogadores ligados à sua mesa, sempre à mão." },
      { icon: MapIcon, title: "Mapa tático", text: "Monte a cena de combate num tabuleiro, direto no navegador." },
      { icon: Sparkles, title: "Oráculo", text: "Ideias de campanha e aventura com a sua própria chave de IA." },
    ],
  },
];

const STEPS = [
  { title: "Crie a conta", text: "Grátis e sem cartão. Você confirma o e-mail com um código." },
  { title: "Escolha o sistema", text: "Cada sistema guarda os seus personagens e mesas, separados." },
  { title: "Monte a ficha e jogue", text: "Abra a ficha na sessão, role os dados e chame o grupo." },
];

const FACTS = [
  { value: String(SYSTEM_ORDER.length), label: "sistemas abertos" },
  { value: "1 toque", label: "para rolar um dado" },
  { value: "3D", label: "dados na tela" },
  { value: "R$ 0", label: "para começar" },
];

function Head({ eyebrow, title, lead, center }: { eyebrow: string; title: string; lead?: string; center?: boolean }) {
  return (
    <header className="lp-head" data-center={center || undefined}>
      <p className="k-eyebrow">{eyebrow}</p>
      <h2 className="lp-h2">{title}</h2>
      {lead && <p className="lp-lead">{lead}</p>}
    </header>
  );
}

export function Landing() {
  return (
    <main id="conteudo" className="lp">
      <ScrollOrnaments />
      <section className="lp-wrap lp-hero">
        <p className="lp-pill"><span aria-hidden />Fichas, mesas e dados no navegador</p>
        <h1 className="lp-h1">Suas fichas e mesas de RPG, <em>em um só lugar</em></h1>
        <p className="lp-lead">Crie personagens, role os dados e conduza campanhas em vários sistemas. O Ficha Forge faz as contas e guarda tudo.</p>
        <div className="lp-hero__cta">
          <ButtonLink href="/register" variant="primary" size="lg" iconEnd={<ArrowRight />}>Criar conta grátis</ButtonLink>
          <ButtonLink href="#demo" variant="secondary" size="lg">Testar sem conta</ButtonLink>
        </div>
        <p className="lp-hero__note">Sem cartão · Um personagem grátis em cada sistema</p>
      </section>

      <SystemShelf />

      <section className="lp-wrap">
        <dl className="lp-facts">
          {FACTS.map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
        </dl>
      </section>

      <section id="recursos" className="lp-wrap lp-sec">
        <Head eyebrow="Recursos" title="Tudo o que a mesa precisa" lead="Do primeiro personagem à campanha inteira, cada parte faz o trabalho chato por você." />
        {FEATURES.map((g) => (
          <div key={g.who} className="lp-feats">
            <h3 className="lp-feats__who">{g.who}</h3>
            <ul>
              {g.items.map(({ icon: Icon, title, text }) => (
                <li key={title} className="lp-card lp-feat">
                  <span className="lp-feat__icon"><Icon aria-hidden /></span>
                  <b>{title}</b>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section id="demo" className="lp-wrap lp-sec">
        <Head eyebrow="Demonstração" title="Experimente uma rolagem" lead="Escolha um personagem e toque numa perícia. Na sessão funciona do mesmo jeito." />
        <div className="lp-frame"><LiveDemo /></div>
      </section>

      <section id="como" className="lp-wrap lp-sec">
        <Head eyebrow="Como começar" title="Três passos até a primeira sessão" />
        <ol className="lp-steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="lp-card">
              <span className="lp-steps__n" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="planos" className="lp-wrap lp-sec">
        <Head eyebrow="Planos" title="Comece de graça" lead="Um personagem em cada sistema, com todos os recursos, sem pagar nada. Quem quer mais leva espaços extras." />
        <Plans isAuthed={false} />
      </section>

      <section className="lp-wrap lp-sec">
        <div className="lp-end">
          <h2 className="lp-h2">Leve a ficha pronta para a próxima sessão</h2>
          <p className="lp-lead">Em menos de um minuto a conta está pronta.</p>
          <ButtonLink href="/register" variant="primary" size="lg" iconEnd={<ArrowRight />}>Criar conta grátis</ButtonLink>
        </div>
      </section>
    </main>
  );
}
