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
    who: t({ pt: "Para quem joga", en: "For players", es: "Para quienes juegan", zh: "给玩家" }),
    items: [
      { icon: WandSparkles, title: t({ pt: "Criação guiada", en: "Guided creation", es: "Creación guiada", zh: "引导式创建" }), text: t({ pt: "Passo a passo, ou uma ficha pronta no nível que você escolher.", en: "Step by step, or a ready-made sheet at whatever level you choose.", es: "Paso a paso, o una ficha lista en el nivel que elijas.", zh: "一步步来，或者直接生成你所选等级的现成角色卡。" }) },
      { icon: Calculator, title: t({ pt: "Ficha que calcula", en: "A sheet that does the maths", es: "Una ficha que hace las cuentas", zh: "自动计算的角色卡" }), text: t({ pt: "Mude um valor e bônus, totais e modificadores se ajustam sozinhos.", en: "Change one value and bonuses, totals and modifiers update on their own.", es: "Cambia un valor y los bonos, totales y modificadores se ajustan solos.", zh: "改一个数值，加值、总计和调整值都会自动更新。" }) },
      { icon: Dices, title: t({ pt: "Rolagem na ficha", en: "Roll from the sheet", es: "Tiradas desde la ficha", zh: "在角色卡上直接掷骰" }), text: t({ pt: "Toque numa perícia e o dado rola com o bônus certo já somado.", en: "Tap a skill and the die rolls with the right bonus already added.", es: "Toca una habilidad y el dado se tira con el bono correcto ya sumado.", zh: "点一下技能，骰子就会带着正确的加值掷出。" }) },
      { icon: TrendingUp, title: t({ pt: "Evolução pelas regras", en: "Level up by the rules", es: "Progresión según las reglas", zh: "按规则升级" }), text: t({ pt: "Suba de nível com as escolhas que o seu sistema prevê.", en: "Level up with the choices your system allows.", es: "Sube de nivel con las opciones que prevé tu sistema.", zh: "按照你的系统提供的选项升级。" }) },
    ],
  },
  {
    who: t({ pt: "Para quem mestra", en: "For Game Masters", es: "Para quienes dirigen", zh: "给主持人（GM）" }),
    items: [
      { icon: BookOpen, title: t({ pt: "Campanhas", en: "Campaigns", es: "Campañas", zh: "战役" }), text: t({ pt: "NPCs, bestiário, iniciativa, pistas e notas de sessão juntos.", en: "NPCs, bestiary, initiative, clues and session notes in one place.", es: "PNJ, bestiario, iniciativa, pistas y notas de sesión en un solo lugar.", zh: "NPC、怪物图鉴、先攻、线索和跑团笔记，全都在一处。" }) },
      { icon: Users, title: t({ pt: "Fichas do grupo", en: "Party sheets", es: "Fichas del grupo", zh: "队伍角色卡" }), text: t({ pt: "Os personagens dos jogadores ligados à sua mesa, sempre à mão.", en: "Your players' characters linked to your campaign, always to hand.", es: "Los personajes de tus jugadores vinculados a tu campaña, siempre a mano.", zh: "玩家的角色与你的战役相连，随时可查。" }) },
      { icon: MapIcon, title: t({ pt: "Mapa tático", en: "Tactical map", es: "Mapa táctico", zh: "战术地图" }), text: t({ pt: "Monte a cena de combate num tabuleiro, direto no navegador.", en: "Set up the combat scene on a board, right in your browser.", es: "Arma la escena de combate en un tablero, directo en el navegador.", zh: "直接在浏览器里的棋盘上布置战斗场景。" }) },
      { icon: Sparkles, title: t({ pt: "Oráculo", en: "Oracle", es: "Oráculo", zh: "神谕" }), text: t({ pt: "Ideias de campanha e aventura com a sua própria chave de IA.", en: "Campaign and adventure ideas using your own AI key.", es: "Ideas de campaña y aventura con tu propia clave de IA.", zh: "用你自己的 AI 密钥获取战役和冒险灵感。" }) },
    ],
  },
];

const steps = (t: T) => [
  { title: t({ pt: "Crie a conta", en: "Create your account", es: "Crea tu cuenta", zh: "注册账户" }), text: t({ pt: "Grátis e sem cartão. Você confirma o e-mail com um código.", en: "Free, no card needed. You confirm your email with a code.", es: "Gratis y sin tarjeta. Confirmas tu correo con un código.", zh: "免费，无需绑卡。用验证码确认邮箱即可。" }) },
  { title: t({ pt: "Escolha o sistema", en: "Pick a system", es: "Elige el sistema", zh: "选择系统" }), text: t({ pt: "Cada sistema guarda os seus personagens e mesas, separados.", en: "Each system keeps its own characters and campaigns, separately.", es: "Cada sistema guarda sus propios personajes y campañas, por separado.", zh: "每个系统分别保存自己的角色和战役。" }) },
  { title: t({ pt: "Monte a ficha e jogue", en: "Build your sheet and play", es: "Arma la ficha y juega", zh: "做好角色卡，开团" }), text: t({ pt: "Abra a ficha na sessão, role os dados e chame o grupo.", en: "Open the sheet at the session, roll the dice and bring in the group.", es: "Abre la ficha en la sesión, tira los dados y llama al grupo.", zh: "团里打开角色卡，掷骰，叫上队友。" }) },
];

const facts = (t: T) => [
  { value: String(SYSTEM_ORDER.length), label: t({ pt: "sistemas abertos", en: "open systems", es: "sistemas abiertos", zh: "个开放系统" }) },
  { value: t({ pt: "1 toque", en: "1 tap", es: "1 toque", zh: "点 1 下" }), label: t({ pt: "para rolar um dado", en: "to roll a die", es: "para tirar un dado", zh: "即可掷骰" }) },
  { value: "3D", label: t({ pt: "dados na tela", en: "dice on screen", es: "dados en pantalla", zh: "屏幕上的骰子" }) },
  { value: "R$ 0", label: t({ pt: "para começar", en: "to get started", es: "para empezar", zh: "即可开始" }) },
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
        <p className="lp-pill"><span aria-hidden />{t({ pt: "Fichas, mesas e dados no navegador", en: "Sheets, campaigns and dice in your browser", es: "Fichas, campañas y dados en el navegador", zh: "角色卡、战役和骰子，尽在浏览器" })}</p>
        <h1 className="lp-h1">{t({ pt: "Suas fichas e mesas de RPG, ", en: "Your RPG sheets and campaigns, ", es: "Tus fichas y campañas de rol, ", zh: "你的跑团角色卡与战役，" })}<em>{t({ pt: "em um só lugar", en: "all in one place", es: "en un solo lugar", zh: "尽在一处" })}</em></h1>
        <p className="lp-lead">{t({ pt: "Crie personagens, role os dados e conduza campanhas em vários sistemas. O Ficha Forge faz as contas e guarda tudo.", en: "Create characters, roll the dice and run campaigns across several systems. Ficha Forge does the maths and keeps everything safe.", es: "Crea personajes, tira los dados y dirige campañas en varios sistemas. Ficha Forge hace las cuentas y lo guarda todo.", zh: "在多个系统中创建角色、掷骰、主持战役。Ficha Forge 帮你计算，并保存一切。" })}</p>
        <div className="lp-hero__cta">
          <ButtonLink href="/register" variant="primary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Criar conta grátis", en: "Create a free account", es: "Crear cuenta gratis", zh: "免费注册" })}</ButtonLink>
          <ButtonLink href="#demo" variant="secondary" size="lg">{t({ pt: "Testar sem conta", en: "Try it without an account", es: "Probar sin cuenta", zh: "免注册试用" })}</ButtonLink>
        </div>
        <p className="lp-hero__note">{t({ pt: "Sem cartão · Um personagem grátis em cada sistema", en: "No card needed · One free character in every system", es: "Sin tarjeta · Un personaje gratis en cada sistema", zh: "无需绑卡 · 每个系统免费一个角色" })}</p>
      </section>

      <SystemShelf />

      <section className="lp-wrap">
        <dl className="lp-facts">
          {facts(t).map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
        </dl>
      </section>

      <section id="recursos" className="lp-wrap lp-sec">
        <Head eyebrow={t({ pt: "Recursos", en: "Features", es: "Funciones", zh: "功能" })} title={t({ pt: "Tudo o que a mesa precisa", en: "Everything your table needs", es: "Todo lo que tu mesa necesita", zh: "团里需要的一切" })} lead={t({ pt: "Do primeiro personagem à campanha inteira, cada parte faz o trabalho chato por você.", en: "From your first character to a full campaign, every part does the tedious work for you.", es: "Del primer personaje a la campaña completa, cada parte hace el trabajo pesado por ti.", zh: "从第一个角色到完整战役，每个部分都替你做繁琐的工作。" })} />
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
        <Head eyebrow={t({ pt: "Demonstração", en: "Demo", es: "Demostración", zh: "演示" })} title={t({ pt: "Experimente uma rolagem", en: "Try a roll", es: "Prueba una tirada", zh: "试掷一次" })} lead={t({ pt: "Escolha um personagem e toque numa perícia. Na sessão funciona do mesmo jeito.", en: "Pick a character and tap a skill. It works the same way at the table.", es: "Elige un personaje y toca una habilidad. En la sesión funciona igual.", zh: "选一个角色，点一个技能。跑团时也是这样用。" })} />
        <div className="lp-frame"><LiveDemo /></div>
      </section>

      <section id="como" className="lp-wrap lp-sec">
        <Head eyebrow={t({ pt: "Como começar", en: "Getting started", es: "Cómo empezar", zh: "如何开始" })} title={t({ pt: "Três passos até a primeira sessão", en: "Three steps to your first session", es: "Tres pasos hasta tu primera sesión", zh: "三步开始第一次跑团" })} />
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
        <Head eyebrow={t({ pt: "Planos", en: "Plans", es: "Planes", zh: "套餐" })} title={t({ pt: "Comece de graça", en: "Start for free", es: "Empieza gratis", zh: "免费开始" })} lead={t({ pt: "Um personagem em cada sistema, com todos os recursos, sem pagar nada. Quem quer mais leva espaços extras.", en: "One character in every system, with every feature, at no cost. Want more? Get extra slots.", es: "Un personaje en cada sistema, con todas las funciones, sin pagar nada. ¿Quieres más? Suma espacios extra.", zh: "每个系统一个角色，全部功能，完全免费。想要更多？加购额外名额。" })} />
        <Plans isAuthed={false} />
      </section>

      <section className="lp-wrap lp-sec">
        <div className="lp-end">
          <h2 className="lp-h2">{t({ pt: "Leve a ficha pronta para a próxima sessão", en: "Bring a finished sheet to your next session", es: "Lleva la ficha lista a tu próxima sesión", zh: "下次跑团，带上做好的角色卡" })}</h2>
          <p className="lp-lead">{t({ pt: "Em menos de um minuto a conta está pronta.", en: "Your account is ready in under a minute.", es: "Tu cuenta queda lista en menos de un minuto.", zh: "不到一分钟就能注册好。" })}</p>
          <ButtonLink href="/register" variant="primary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Criar conta grátis", en: "Create a free account", es: "Crear cuenta gratis", zh: "免费注册" })}</ButtonLink>
        </div>
      </section>
    </main>
  );
}
