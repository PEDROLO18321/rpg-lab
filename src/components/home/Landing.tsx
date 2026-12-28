import { ArrowRight, BookOpen, Calculator, Dices, Map as MapIcon, Sparkles, TrendingUp, Users, WandSparkles } from "lucide-react";
import { ScrollOrnaments } from "@/components/backdrop/ScrollOrnaments";
import { ButtonLink } from "@/components/kit";
import { Plans } from "@/components/plans/Plans";
import { SYSTEM_ORDER } from "@/components/ui/systemArt";
import { LiveDemo } from "./LiveDemo";
import { getT } from "@/lib/i18n/server";
import { SystemShelf } from "./SystemShelf";
import "./home.css";

// Apresentação para quem não entrou (com sessão, "/" mostra MemberHome): topo
// centralizado, sistemas, números, recursos, demonstração, passos, planos e convite.

type T = Awaited<ReturnType<typeof getT>>;

const features = (t: T) => [
  {
    who: t({ pt: "Para quem joga", en: "For players" }),
    items: [
      { icon: WandSparkles, title: t({ pt: "Criação guiada", en: "Guided creation" }), text: t({ pt: "Passo a passo, ou uma ficha pronta no nível que você escolher.", en: "Step by step, or a ready-made sheet at whatever level you choose." }) },
      { icon: Calculator, title: t({ pt: "Ficha que calcula", en: "A sheet that does the maths" }), text: t({ pt: "Mude um valor e bônus, totais e modificadores se ajustam sozinhos.", en: "Change one value and bonuses, totals and modifiers update on their own." }) },
      { icon: Dices, title: t({ pt: "Rolagem na ficha", en: "Roll from the sheet" }), text: t({ pt: "Toque numa perícia e o dado rola com o bônus certo já somado.", en: "Tap a skill and the die rolls with the right bonus already added." }) },
      { icon: TrendingUp, title: t({ pt: "Evolução pelas regras", en: "Level up by the rules" }), text: t({ pt: "Suba de nível com as escolhas que o seu sistema prevê.", en: "Level up with the choices your system allows." }) },
    ],
  },
  {
    who: t({ pt: "Para quem mestra", en: "For Game Masters" }),
    items: [
      { icon: BookOpen, title: t({ pt: "Campanhas", en: "Campaigns" }), text: t({ pt: "NPCs, bestiário, iniciativa, pistas e notas de sessão juntos.", en: "NPCs, bestiary, initiative, clues and session notes in one place." }) },
      { icon: Users, title: t({ pt: "Fichas do grupo", en: "Party sheets" }), text: t({ pt: "Os personagens dos jogadores ligados à sua mesa, sempre à mão.", en: "Your players' characters linked to your campaign, always to hand." }) },
      { icon: MapIcon, title: t({ pt: "Mapa tático", en: "Tactical map" }), text: t({ pt: "Monte a cena de combate num tabuleiro, direto no navegador.", en: "Set up the combat scene on a board, right in your browser." }) },
      { icon: Sparkles, title: t({ pt: "Oráculo", en: "Oracle" }), text: t({ pt: "Ideias de campanha e aventura com a sua própria chave de IA.", en: "Campaign and adventure ideas using your own AI key." }) },
    ],
  },
];

const steps = (t: T) => [
  { title: t({ pt: "Crie a conta", en: "Create your account" }), text: t({ pt: "Grátis e sem cartão. Você confirma o e-mail com um código.", en: "Free, no card needed. You confirm your email with a code." }) },
  { title: t({ pt: "Escolha o sistema", en: "Pick a system" }), text: t({ pt: "Cada sistema guarda os seus personagens e mesas, separados.", en: "Each system keeps its own characters and campaigns, separately." }) },
  { title: t({ pt: "Monte a ficha e jogue", en: "Build your sheet and play" }), text: t({ pt: "Abra a ficha na sessão, role os dados e chame o grupo.", en: "Open the sheet at the session, roll the dice and bring in the group." }) },
];

const facts = (t: T) => [
  { value: String(SYSTEM_ORDER.length), label: t({ pt: "sistemas abertos", en: "open systems" }) },
  { value: t({ pt: "1 toque", en: "1 tap" }), label: t({ pt: "para rolar um dado", en: "to roll a die" }) },
  { value: "3D", label: t({ pt: "dados na tela", en: "dice on screen" }) },
  { value: "R$ 0", label: t({ pt: "para começar", en: "to get started" }) },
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

export async function Landing() {
  const t = await getT();
  return (
    <main id="conteudo" className="lp">
      <ScrollOrnaments />
      <section className="lp-wrap lp-hero">
        <p className="lp-pill"><span aria-hidden />{t({ pt: "Fichas, mesas e dados no navegador", en: "Sheets, campaigns and dice in your browser" })}</p>
        <h1 className="lp-h1">{t({ pt: "Suas fichas e mesas de RPG, ", en: "Your RPG sheets and campaigns, " })}<em>{t({ pt: "em um só lugar", en: "all in one place" })}</em></h1>
        <p className="lp-lead">{t({ pt: "Crie personagens, role os dados e conduza campanhas em vários sistemas. O Ficha Forge faz as contas e guarda tudo.", en: "Create characters, roll the dice and run campaigns across several systems. Ficha Forge does the maths and keeps everything safe." })}</p>
        <div className="lp-hero__cta">
          <ButtonLink href="/register" variant="primary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Criar conta grátis", en: "Create a free account" })}</ButtonLink>
          <ButtonLink href="#demo" variant="secondary" size="lg">{t({ pt: "Testar sem conta", en: "Try it without an account" })}</ButtonLink>
        </div>
        <p className="lp-hero__note">{t({ pt: "Sem cartão · Um personagem grátis em cada sistema", en: "No card needed · One free character in every system" })}</p>
      </section>

      <SystemShelf />

      <section className="lp-wrap">
        <dl className="lp-facts">
          {facts(t).map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
        </dl>
      </section>

      <section id="recursos" className="lp-wrap lp-sec">
        <Head eyebrow={t({ pt: "Recursos", en: "Features" })} title={t({ pt: "Tudo o que a mesa precisa", en: "Everything your table needs" })} lead={t({ pt: "Do primeiro personagem à campanha inteira, cada parte faz o trabalho chato por você.", en: "From your first character to a full campaign, every part does the tedious work for you." })} />
        {features(t).map((g) => (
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
        <Head eyebrow={t({ pt: "Demonstração", en: "Demo" })} title={t({ pt: "Experimente uma rolagem", en: "Try a roll" })} lead={t({ pt: "Escolha um personagem e toque numa perícia. Na sessão funciona do mesmo jeito.", en: "Pick a character and tap a skill. It works the same way at the table." })} />
        <div className="lp-frame"><LiveDemo /></div>
      </section>

      <section id="como" className="lp-wrap lp-sec">
        <Head eyebrow={t({ pt: "Como começar", en: "Getting started" })} title={t({ pt: "Três passos até a primeira sessão", en: "Three steps to your first session" })} />
        <ol className="lp-steps">
          {steps(t).map((s, i) => (
            <li key={s.title} className="lp-card">
              <span className="lp-steps__n" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="planos" className="lp-wrap lp-sec">
        <Head eyebrow={t({ pt: "Planos", en: "Plans" })} title={t({ pt: "Comece de graça", en: "Start for free" })} lead={t({ pt: "Um personagem em cada sistema, com todos os recursos, sem pagar nada. Quem quer mais leva espaços extras.", en: "One character in every system, with every feature, at no cost. Want more? Get extra slots." })} />
        <Plans isAuthed={false} />
      </section>

      <section className="lp-wrap lp-sec">
        <div className="lp-end">
          <h2 className="lp-h2">{t({ pt: "Leve a ficha pronta para a próxima sessão", en: "Bring a finished sheet to your next session" })}</h2>
          <p className="lp-lead">{t({ pt: "Em menos de um minuto a conta está pronta.", en: "Your account is ready in under a minute." })}</p>
          <ButtonLink href="/register" variant="primary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Criar conta grátis", en: "Create a free account" })}</ButtonLink>
        </div>
      </section>
    </main>
  );
}
