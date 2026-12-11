"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { BrandLink } from "@/components/ui/BrandMark";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { Plans, PlansBanner } from "@/components/plans/Plans";
import { SYSTEM_ART, SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import "@/components/ui/page-header.css";
import { HeroRoller } from "./HeroRoller";
import type { HeroSheet } from "./heroSheets";
import "./home.css";

// Fora do componente: a aleatoriedade roda em handlers de evento, não no
// render — mantém o componente puro para o React Compiler.
/** Inteiro em [0, max). */
function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}


// ── Data pools ────────────────────────────────────────────────────────────────

const CHARACTERS = [
  { name: "Thorin Ferreiro",    subtitle: "Guerreiro · Nível 8 · Anão",    ac: 18, hp: 72, hpMax: 86,  stats: [{ abbr:"FOR", score:20, mod:"+5" },{ abbr:"DES", score:14, mod:"+2" },{ abbr:"CON", score:18, mod:"+4" }], skills:[{ name:"Atletismo",     mod:"+9", prof:true  },{ name:"Percepção",  mod:"+4", prof:false },{ name:"Intimidação", mod:"+7", prof:true  }], badge:"Campeão",            hpColor:"#22c55e" },
  { name: "Lyraniel Starblade", subtitle: "Mago · Nível 5 · Elfo",         ac: 13, hp: 28, hpMax: 28,  stats: [{ abbr:"INT", score:20, mod:"+5" },{ abbr:"DES", score:16, mod:"+3" },{ abbr:"SAB", score:14, mod:"+2" }], skills:[{ name:"Arcanismo",     mod:"+8", prof:true  },{ name:"História",    mod:"+8", prof:true  },{ name:"Percepção",   mod:"+4", prof:false }], badge:"Escola da Evocação",  hpColor:"#22c55e" },
  { name: "Katara da Luz",      subtitle: "Clérigo · Nível 3 · Humana",    ac: 16, hp: 21, hpMax: 24,  stats: [{ abbr:"SAB", score:18, mod:"+4" },{ abbr:"CON", score:14, mod:"+2" },{ abbr:"CAR", score:13, mod:"+1" }], skills:[{ name:"Medicina",      mod:"+6", prof:true  },{ name:"Religião",    mod:"+4", prof:true  },{ name:"Persuasão",   mod:"+3", prof:false }], badge:"Domínio da Vida",     hpColor:"#22c55e" },
  { name: "Vex Sombrático",     subtitle: "Ladino · Nível 6 · Meio-Elfo",  ac: 15, hp: 18, hpMax: 39,  stats: [{ abbr:"DES", score:20, mod:"+5" },{ abbr:"INT", score:15, mod:"+2" },{ abbr:"CAR", score:16, mod:"+3" }], skills:[{ name:"Furtividade",   mod:"+8", prof:true  },{ name:"Enganação",   mod:"+6", prof:true  },{ name:"Percepção",   mod:"+5", prof:true  }], badge:"Arquétipo Ladrão",    hpColor:"#f59e0b" },
  { name: "Zara Sombrachama",   subtitle: "Bruxo · Nível 4 · Tiefling",    ac: 13, hp:  9, hpMax: 26,  stats: [{ abbr:"CAR", score:18, mod:"+4" },{ abbr:"CON", score:14, mod:"+2" },{ abbr:"DES", score:14, mod:"+2" }], skills:[{ name:"Arcanismo",     mod:"+6", prof:true  },{ name:"Enganação",   mod:"+6", prof:true  },{ name:"Intimidação", mod:"+6", prof:true  }], badge:"O Corruptor",         hpColor:"#ef4444" },
  { name: "Bram Alegrote",      subtitle: "Bardo · Nível 7 · Humano",      ac: 15, hp: 50, hpMax: 52,  stats: [{ abbr:"CAR", score:20, mod:"+5" },{ abbr:"DES", score:16, mod:"+3" },{ abbr:"SAB", score:12, mod:"+1" }], skills:[{ name:"Atuação",       mod:"+8", prof:true  },{ name:"Persuasão",   mod:"+8", prof:true  },{ name:"Percepção",   mod:"+4", prof:true  }], badge:"Colégio do Saber",    hpColor:"#22c55e" },
  { name: "Hrunk Trovão",       subtitle: "Bárbaro · Nível 2 · Meio-Orc",  ac: 14, hp: 30, hpMax: 30,  stats: [{ abbr:"FOR", score:20, mod:"+5" },{ abbr:"CON", score:18, mod:"+4" },{ abbr:"DES", score:12, mod:"+1" }], skills:[{ name:"Atletismo",     mod:"+7", prof:true  },{ name:"Intimidação", mod:"+4", prof:true  },{ name:"Sobrevivência",mod:"+2",prof:false }], badge:"Caminho Berserker",   hpColor:"#22c55e" },
  { name: "Sylva Verdeflor",    subtitle: "Druida · Nível 4 · Halfling",   ac: 14, hp: 15, hpMax: 28,  stats: [{ abbr:"SAB", score:18, mod:"+4" },{ abbr:"CON", score:14, mod:"+2" },{ abbr:"INT", score:13, mod:"+1" }], skills:[{ name:"Natureza",      mod:"+5", prof:true  },{ name:"Medicina",    mod:"+6", prof:true  },{ name:"Percepção",   mod:"+6", prof:true  }], badge:"Círculo da Terra",    hpColor:"#f59e0b" },
];

const CLASS_CYCLE = ["Guerreiro","Mago","Ladino","Bardo","Druida","Paladino","Clérigo","Bárbaro","Bruxo","Monge"];

const FLAVOR_TEXTS = [
  "Os dados são lançados. O destino aguarda.",
  "A dungeon não vai explorar a si mesma.",
  "Cada rolo de dados escreve uma nova lenda.",
  "O mundo precisa de heróis. Você está pronto?",
  "A masmorra chama. Os monstros tremem.",
  "Forje lendas. Um personagem de cada vez.",
  "Que os dados te sejam sempre favoráveis.",
  "A taverna está cheia. Sua próxima aventura, não.",
  "Heróis não nascem. São criados rolo a rolo.",
  "O Mestre sorri. Tema-o.",
];

const STATUS_POOL = [
  { label:"Inspirado",    color:"#4fc3f7", bg:"rgba(79,195,247,0.12)"  },
  { label:"Em Combate",   color:"#ef4444", bg:"rgba(239,68,68,0.12)"   },
  { label:"Aura Arcana",  color:"#a855f7", bg:"rgba(168,85,247,0.12)"  },
  { label:"Em Guarda",    color:"#22c55e", bg:"rgba(34,197,94,0.12)"   },
  { label:"Concentrado",  color:"#e8b84b", bg:"rgba(232,184,75,0.12)"  },
  { label:"Ardente",      color:"#f97316", bg:"rgba(249,115,22,0.12)"  },
  { label:"Amaldiçoado",  color:"#c084fc", bg:"rgba(192,132,252,0.12)" },
  { label:"Resistente",   color:"#94a3b8", bg:"rgba(148,163,184,0.12)" },
  { label:"Proficiente",  color:"#fbbf24", bg:"rgba(251,191,36,0.12)"  },
  { label:"Estudando",    color:"#38bdf8", bg:"rgba(56,189,248,0.12)"  },
  { label:"Com Vantagem", color:"#34d399", bg:"rgba(52,211,153,0.12)"  },
  { label:"Alerta",       color:"#fb923c", bg:"rgba(251,146,60,0.12)"  },
];

const QUEST = { type:"Missão principal", title:"Escolher Campanha", desc:"Selecione o sistema de RPG, escolha seu papel e inicie sua aventura criando um novo personagem.", reward:"A jornada começa aqui", href:"/dashboard" };

const FEATURES: { icon: IconName; title: string; desc: string }[] = [
  { icon:"calculator", title:"Mecânicas Automáticas",  desc:"Modificadores, proficiências e bônus calculados em tempo real. Zero cálculo manual — para qualquer sistema."  },
  { icon:"scroll",     title:"Fichas Completas",       desc:"5ª Edição (SRD), Call of Cthulhu e mais. Cada sistema com suas mecânicas, atributos e regras próprias, fielmente implementadas." },
  { icon:"share",      title:"Compartilhamento",       desc:"Gere um link único para sua ficha e compartilhe com o mestre ou grupo na hora."                               },
  { icon:"cloud",      title:"Salvo na Nuvem",         desc:"Seus dados sincronizados e seguros. Acesse de qualquer dispositivo sem perder nada."                          },
  { icon:"dice",       title:"Modo de Jogo",           desc:"Fichas interativas com rolagem de dados, controle de recursos e rastreamento de status em tempo real."         },
  { icon:"layers",     title:"Multi-sistema",          desc:"5ª Edição (SRD), Call of Cthulhu, Ordem Paranormal, Tormenta 20, Cyberpunk RED e Star Wars: Além da Fronteira — todos disponíveis agora."                     },
  { icon:"sparkles",   title:"Crie Para Mim",          desc:"Escolha o nível e o gerador monta uma ficha completa e válida, já progredida, aplicando as regras do sistema etapa por etapa." },
  { icon:"users",      title:"Área do Mestre",         desc:"Campanhas, NPCs, bestiário, iniciativa, pistas e relógios de cada sistema, com as fichas dos jogadores vinculadas." },
  { icon:"download",   title:"Importar e Exportar",    desc:"Baixe a ficha em JSON para levar a outra conta ou imprima em PDF. Nada fica preso aqui." },
];

const IA_PROVIDER_NAMES = ["Claude", "ChatGPT", "Gemini"];
const IA_USES = ["Ideia de campanha", "História de personagem", "Aventura rápida"];

const SYSTEM_TAG: Record<(typeof SYSTEM_ORDER)[number], string> = {
  dnd: "Compatível com a 5ª edição",
  cthulhu: "7ª Edição",
  ordem: "Versão 1.3",
  tormenta: "Edição 2020",
  cyberpunk: "Night City, 2045",
  starwars: "Sistema autoral",
};

const HOW_IT_WORKS: { icon: IconName; title: string; desc: string }[] = [
  { icon:"userPlus", title:"Crie sua conta",     desc:"Cadastro gratuito em segundos. Sem cartão de crédito." },
  { icon:"book",     title:"Escolha o sistema",  desc:"6 sistemas disponíveis — 5ª Edição, Cthulhu, Ordem, Tormenta, Cyberpunk ou Star Wars." },
  { icon:"scroll",   title:"Monte sua ficha",    desc:"Preencha os dados do personagem. As mecânicas são calculadas sozinhas." },
  { icon:"share",    title:"Jogue e compartilhe", desc:"Role dados, acompanhe recursos e compartilhe a ficha com seu grupo." },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

type Char = typeof CHARACTERS[number];

function getTimeData(): { greeting: string; period: string } {
  const h = new Date().getHours();
  if (h >= 5  && h < 12) return { greeting:"O amanhecer traz novos desafios",          period:"Manhã"     };
  if (h >= 12 && h < 17) return { greeting:"O sol do meio-dia brilha em sua armadura", period:"Tarde"     };
  if (h >= 17 && h < 21) return { greeting:"O crepúsculo convida à taverna",           period:"Anoitecer" };
  return                         { greeting:"A noite é perigosa para os despreparados", period:"Noite"     };
}

function pickRandom<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

// ── Typewriter hook ───────────────────────────────────────────────────────────

function useTypewriter(text: string, speed = 32, delay = 400) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone]           = useState(false);
  // Reset durante o render quando o texto muda, em vez de dentro do efeito.
  const [typedText, setTypedText] = useState(text);
  if (typedText !== text) {
    setTypedText(text);
    setDisplayed("");
    setDone(false);
  }
  useEffect(() => {
    let i = 0;
    const start = setTimeout(() => {
      const timer = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) { clearInterval(timer); setDone(true); }
      }, speed);
      return () => clearInterval(timer);
    }, delay);
    return () => clearTimeout(start);
  }, [text, speed, delay]);
  return { displayed, done };
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props { session: Session | null }

// ── Main ──────────────────────────────────────────────────────────────────────

export function HomeClient({ session }: Props) {
  const isAuthed = !!session?.user;
  const userName = session?.user?.name ?? session?.user?.email ?? "Aventureiro";

  // Começa em um personagem fixo: o visual do herói precisa existir já no HTML
  // do servidor, senão a metade direita nasce vazia e "pula" depois da
  // hidratação. O sorteio só vale para quem está logado.
  const [char,         setChar]         = useState<Char>(CHARACTERS[0]);
  const [classIdx,     setClassIdx]     = useState(0);
  const [classVisible, setClassVisible] = useState(true);
  const [statuses,     setStatuses]     = useState<typeof STATUS_POOL>([]);
  const [flavor,       setFlavor]       = useState("");
  const [timeData,     setTimeData]     = useState(getTimeData());

  // Sorteio e hora local só podem ser decididos no cliente: se fossem
  // calculados no render, o HTML do servidor divergiria do da hidratação.
  // Este é o caso em que o setState dentro do efeito é a solução correta.
  useEffect(() => {
    if (isAuthed) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setChar(CHARACTERS[randomInt(CHARACTERS.length)]);
      setStatuses(pickRandom(STATUS_POOL, 3));
      setFlavor(FLAVOR_TEXTS[randomInt(FLAVOR_TEXTS.length)]);
      setTimeData(getTimeData());
    }
  }, [isAuthed]);

  useEffect(() => {
    if (!isAuthed) return;
    const cycle = setInterval(() => {
      setClassVisible(false);
      setTimeout(() => { setClassIdx((i) => (i + 1) % CLASS_CYCLE.length); setClassVisible(true); }, 280);
    }, 2400);
    return () => clearInterval(cycle);
  }, [isAuthed]);

  return (
    <div style={{ minHeight:"100vh", background:"transparent", overflowX:"hidden" }}>
      <TopNav isAuthed={isAuthed} userName={userName} />

      <main id="conteudo">
        <section className="home-hero">
          <Background isAuthed={isAuthed} />

          <div className="home-wrap home-hero__grid" style={{ width:"100%", position:"relative" }}>
            <div className="home-hero__text">
              {isAuthed ? (
                <AuthedHero
                  name={userName}
                  classText={CLASS_CYCLE[classIdx]}
                  classVisible={classVisible}
                  statuses={statuses}
                  flavor={flavor}
                  timeData={timeData}
                />
              ) : (
                <PublicContent />
              )}
            </div>

            <HeroRoller key={char.name} initial={toHeroSheet(char)} />
          </div>
        </section>

        {isAuthed ? (
          <>
            <QuestBoard />
            <section className="home-sec home-sec--tight" style={{ paddingBottom: 0 }}>
              <div className="home-wrap"><PlansBanner /></div>
            </section>
            <SystemsSection />
          </>
        ) : (
          <>
            <DemoSection />
            <SystemsSection />
            <FeaturesSection />
            <HowSection />
            <PlansSection />
            <CtaSection />
          </>
        )}
      </main>

      <SiteFooter isAuthed={isAuthed} />
    </div>
  );
}

// ── Background ────────────────────────────────────────────────────────────────

function Background({ isAuthed }: { isAuthed?: boolean }) {
  return (
    <>
      <div aria-hidden style={{ position:"absolute", inset:0, pointerEvents:"none", overflow:"hidden" }}>
        <div style={{ position:"absolute", width:"70%", height:"70%", top:"10%", left:"-10%", borderRadius:"50%", background:`radial-gradient(ellipse, ${isAuthed ? "rgba(168,85,247,0.07)" : "rgba(201,148,31,0.07)"} 0%, transparent 70%)`, animation:"orb-a 22s ease-in-out infinite" }} />
        <div style={{ position:"absolute", width:"60%", height:"60%", top:"20%", right:"-15%", borderRadius:"50%", background:`radial-gradient(ellipse, ${isAuthed ? "rgba(201,148,31,0.06)" : "rgba(59,130,246,0.045)"} 0%, transparent 65%)`, animation:"orb-b 28s ease-in-out infinite" }} />
        <div style={{ position:"absolute", width:"50%", height:"50%", bottom:"5%", left:"30%", borderRadius:"50%", background:`radial-gradient(ellipse, ${isAuthed ? "rgba(59,130,246,0.05)" : "rgba(139,92,246,0.035)"} 0%, transparent 60%)`, animation:"orb-c 19s ease-in-out infinite" }} />
      </div>
      <div aria-hidden style={{ position:"absolute", inset:0, pointerEvents:"none", opacity:0.016, backgroundImage:"linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)", backgroundSize:"72px 72px" }} />
    </>
  );
}

// ── Authed hero ───────────────────────────────────────────────────────────────

function AuthedHero({ name, classText, classVisible, statuses, flavor, timeData }: {
  name: string; classText: string; classVisible: boolean;
  statuses: typeof STATUS_POOL; flavor: string;
  timeData: { greeting: string; period: string };
}) {
  const firstName = name.split(" ")[0];
  const title = `${firstName}, é hora de aventurar.`;
  const { displayed, done } = useTypewriter(title, 36, 300);

  return (
    <>
      <div className="anim-fade-up" style={{ animationDelay:"0s", display:"inline-flex", alignItems:"center", gap:8, padding:"6px 14px", background:"rgba(168,85,247,0.1)", border:"1px solid rgba(168,85,247,0.28)", borderRadius:"var(--radius-full)", alignSelf:"flex-start", marginBottom:22 }}>
        <span style={{ fontSize:"var(--fs-12)", fontWeight:700, color:"#c084fc", letterSpacing:"0.06em" }}>{timeData.period} · {timeData.greeting}</span>
      </div>

      <h1 style={{ fontFamily:"var(--font-cinzel), serif", fontSize:"clamp(2rem,4vw,3.4rem)", fontWeight:700, lineHeight:1.1, letterSpacing:"-0.01em", color:"var(--text)", marginBottom:6, minHeight:"3.8rem" }}>
        {displayed}
        {!done && (
          <span style={{ display:"inline-block", width:3, height:"1em", background:"var(--accent)", marginLeft:2, verticalAlign:"text-bottom", animation:"cursor-blink 0.8s step-end infinite" }} />
        )}
      </h1>

      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:20, height:34, overflow:"hidden" }}>
        <span style={{ fontSize:"var(--fs-16)", color:"var(--text-muted)" }}>Hoje você é um</span>
        <span style={{ fontFamily:"var(--font-cinzel), serif", fontSize:"var(--fs-18)", fontWeight:700, color:"var(--accent-light)", transition:"opacity 0.26s, transform 0.26s", opacity:classVisible?1:0, transform:classVisible?"translateY(0)":"translateY(-8px)", display:"inline-block" }}>
          {classText}
        </span>
      </div>

      {flavor && (
        <p className="anim-fade-up" style={{ animationDelay:"0.6s", fontSize:"var(--fs-14)", color:"var(--text-muted)", fontStyle:"italic", marginBottom:24, borderLeft:"2px solid var(--accent)", paddingLeft:12, lineHeight:1.6, maxWidth:400 }}>
          &ldquo;{flavor}&rdquo;
        </p>
      )}

      <div className="anim-fade-up" style={{ animationDelay:"0.8s", display:"flex", flexWrap:"wrap", gap:7, marginBottom:28 }}>
        {statuses.map((s) => (
          <span key={s.label} style={{ display:"inline-flex", alignItems:"center", padding:"4px 12px", borderRadius:"var(--radius-full)", background:s.bg, border:`1px solid ${s.color}44`, fontSize:"var(--fs-12)", fontWeight:700, color:s.color, letterSpacing:"0.04em" }}>
            {s.label}
          </span>
        ))}
      </div>

      <div className="anim-fade-up" style={{ animationDelay:"1s", display:"flex", flexWrap:"wrap", gap:12 }}>
        <Button href="/dashboard" size="lg" className="home-cta" iconRight="arrowRight">Laboratório</Button>
        <Button href="#systems" variant="secondary" size="lg">Ver sistemas</Button>
      </div>
    </>
  );
}

// ── Public hero ───────────────────────────────────────────────────────────────

function PublicContent() {
  return (
    <>
      <span className="ui-badge ui-badge--accent anim-fade-up" style={{ animationDelay:"0.05s", marginBottom:24 }}>
        <Icon name="sparkles" size={16} />Fichas de RPG para vários sistemas
      </span>

      <h1 className="anim-fade-up" style={{ animationDelay:"0.12s", fontFamily:"var(--font-cinzel), serif", fontSize:"clamp(2.4rem,4.8vw,4rem)", fontWeight:700, lineHeight:1.08, letterSpacing:"-0.01em", color:"var(--text)", marginBottom:20 }}>
        Forje o seu<br />
        <span className="text-shimmer">Personagem.</span>
      </h1>

      <p className="anim-fade-up" style={{ animationDelay:"0.2s", fontSize:"var(--fs-18)", color:"var(--text-muted)", lineHeight:1.7, maxWidth:500, marginBottom:32 }}>
        Crie e gerencie fichas de personagem para os principais sistemas de RPG.
        Mecânicas calculadas automaticamente, modo interativo de jogo e tudo salvo na nuvem.
      </p>

      <div className="anim-fade-up" style={{ animationDelay:"0.28s", display:"flex", flexWrap:"wrap", gap:12 }}>
        <Button href="/register" size="lg" className="home-cta" iconRight="arrowRight">Começar gratuitamente</Button>
        <Button href="#demo" variant="secondary" size="lg">Experimentar agora</Button>
      </div>

      <div className="home-hero__stats anim-fade-up" style={{ animationDelay:"0.36s" }}>
        <div className="home-hero__stat"><strong>6</strong><span>sistemas de RPG</span></div>
        <div className="home-hero__stat"><strong>Grátis</strong><span>sem cartão de crédito</span></div>
        <div className="home-hero__stat"><strong>Nuvem</strong><span>qualquer dispositivo</span></div>
      </div>
    </>
  );
}

// ── Visual do produto (herói) ─────────────────────────────────────────────────

/** Ficha fixa do servidor no formato da vitrine com dado (HeroRoller). */
function toHeroSheet(c: Char): HeroSheet {
  return {
    system: "dnd", sysLabel: "5ª Edição (SRD)", die: "d20",
    name: c.name, subtitle: c.subtitle, defLabel: "CA", def: String(c.ac),
    bars: [{ label: "Pontos de vida", value: c.hp, max: c.hpMax, color: c.hpColor }],
    stats: c.stats.map((st) => ({ abbr: st.abbr, score: String(st.score), mod: st.mod })),
    skills: c.skills,
    badge: c.badge,
  };
}

// ── Quest board (authed) ──────────────────────────────────────────────────────

function QuestBoard() {
  return (
    <section className="home-sec home-sec--tight">
      <div className="home-wrap">
        <Link href={QUEST.href} className="ui-card ui-card--interactive home-quest">
          <span className="ui-eyebrow" style={{ marginBottom:0 }}>{QUEST.type}</span>
          <h2 className="home-quest__title">{QUEST.title}</h2>
          <p className="home-quest__desc">{QUEST.desc}</p>
          <span className="home-quest__go">{QUEST.reward}<Icon name="arrowRight" size={16} /></span>
        </Link>
      </div>
    </section>
  );
}

// ── Systems ───────────────────────────────────────────────────────────────────

function SystemsSection() {
  return (
    <section id="systems" className="home-sec">
      <div className="home-wrap">
        <div className="home-sec__head">
          <p className="ui-eyebrow">Sistemas</p>
          <h2 className="home-sec__title">Um laboratório, seis sistemas</h2>
          <p className="home-sec__sub">Cada sistema com suas próprias mecânicas e atributos. Abra o guia de qualquer um para conhecer o universo.</p>
        </div>

        <div className="home-systems">
          {SYSTEM_ORDER.map((id) => (
            // O wrapper só carrega as variáveis: hover e seta já usam o accent do sistema.
            <div key={id} style={systemVars(id)}>
              <Card variant="interactive" padding="none">
                <Link href={`/system/${id}`} className="home-sys">
                  <div className="home-sys__art">
                    <Image src={SYSTEM_ART[id]} alt="" fill style={{ objectFit:"cover", objectPosition:"center top" }} sizes="(max-width: 560px) 100vw, (max-width: 1023px) 50vw, 360px" />
                    <div className="home-sys__shade" aria-hidden />
                  </div>
                  <div className="home-sys__body">
                    <div>
                      <p className="home-sys__name">{SYSTEM_NAME[id]}</p>
                      <p className="home-sys__tag">{SYSTEM_TAG[id]}</p>
                    </div>
                    <span className="home-sys__go"><Icon name="arrowRight" /></span>
                  </div>
                </Link>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Features ──────────────────────────────────────────────────────────────────

function FeaturesSection() {
  return (
    <section id="features" className="home-sec home-sec--tight">
      <div className="home-wrap">
        <div className="home-sec__head">
          <h2 className="home-sec__title">Tudo que um aventureiro precisa</h2>
          <p className="home-sec__sub">Desenvolvido do zero para jogadores reais, com as regras que importam.</p>
        </div>
        <div className="home-feats">
          {FEATURES.map((f, i) => (
            <Card key={f.title} className={`home-feat${i === 0 ? " home-feat--lead" : ""}`}>
              <span className="home-feat__icon"><Icon name={f.icon} size={i === 0 ? 28 : 20} /></span>
              {i === 0 && (
                <div className="home-calc" aria-hidden>
                  <span className="home-calc__box"><small>FOR</small><b>20</b></span>
                  <Icon name="arrowRight" />
                  <span className="home-calc__box home-calc__box--out"><small>MOD</small><b>+5</b></span>
                  <span>+ proficiência = Atletismo <b style={{ color: "var(--accent-light)" }}>+9</b></span>
                </div>
              )}
              <h3 className="home-feat__title">{f.title}</h3>
              <p className="home-feat__desc">{f.desc}</p>
            </Card>
          ))}

          <Card className="home-feat home-ia">
            <div className="home-ia__text">
              <span className="home-feat__icon"><Icon name="brain" size={20} /></span>
              <span className="ui-badge ui-badge--accent" style={{ alignSelf:"flex-start" }}>Novo</span>
              <h3 className="home-feat__title">Mestre IA com a sua chave</h3>
              <p className="home-feat__desc">
                Cole a chave de API do seu provedor e gere conteúdo no tom do sistema escolhido.
                A chave fica só no seu navegador e vai direto ao provedor, sem passar pelo nosso servidor.
              </p>
              <ul className="home-ia__uses">
                {IA_USES.map((u) => <li key={u}><Icon name="check" size={16} />{u}</li>)}
              </ul>
            </div>
            <div className="home-ia__mock" aria-hidden>
              <span className="home-ia__label">Provedor</span>
              <div className="home-ia__pills">
                {IA_PROVIDER_NAMES.map((p, i) => <span key={p} className={`home-ia__pill${i === 0 ? " home-ia__pill--on" : ""}`}>{p}</span>)}
              </div>
              <span className="home-ia__label">Chave de API</span>
              <div className="home-ia__key"><Icon name="lock" size={16} /><span>sk-ant-••••••••••••••••3f9a</span><Icon name="eyeOff" size={16} /></div>
              <div className="home-ia__status"><span className="home-ia__dot" />Conectado · chave guardada só neste navegador</div>
              <div className="home-ia__out">
                <span className="home-ia__label">Aventura rápida · Tormenta 20</span>
                <p>Um mercador de Valkaria some no caminho para Nova Malpetrim. A carroça foi encontrada intacta, coberta de uma poeira vermelha que não deveria existir longe da Tormenta…</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

// ── Como funciona / O que é RPG ──────────────────────────────────────────────

function HowSection() {
  return (
    <section id="sobre" className="home-sec home-sec--tight">
      <div className="home-wrap">
        <div className="home-sec__head">
          <p className="ui-eyebrow">Sobre</p>
          <h2 className="home-sec__title">O que é RPG de mesa?</h2>
        </div>
      </div>
      <div className="home-wrap home-how">
        <div className="home-how__prose">
          <p>
            RPG (<em>Role-Playing Game</em>) de mesa é um jogo colaborativo de contar
            histórias. Um grupo de jogadores cria personagens — heróis, investigadores,
            agentes, o que o sistema pedir — e vive aventuras narradas por um Mestre
            (ou Guardião, ou Narrador, dependendo do sistema). Não existe tabuleiro
            fixo nem um jeito certo de &ldquo;vencer&rdquo;: o grupo decide o que os
            personagens fazem, e os dados determinam se dá certo. Cada mesa conta uma
            história única, que não se repete em lugar nenhum.
          </p>
          <p>
            Toda essa criatividade esbarra num problema chato: papelada. Cada sistema
            tem sua própria ficha, suas próprias contas, suas próprias regras de bônus
            e penalidade. O <strong>RPG Lab</strong> existe
            pra tirar esse peso das suas costas — a ficha calcula sozinha, guarda tudo
            na nuvem e libera o grupo inteiro pra focar no que importa: jogar. Quer
            conhecer um sistema específico?{" "}
            <a href="#systems" style={{ color:"var(--accent-light)" }}>Veja os 6 disponíveis</a>.
          </p>
        </div>

        <div>
          <p className="demo-label" style={{ marginBottom:"var(--sp-6)" }}>Como funciona o RPG Lab</p>
          <ol className="home-steps">
            {HOW_IT_WORKS.map((s) => (
              <li key={s.title} className="home-step">
                <span className="home-step__n"><Icon name={s.icon} /></span>
                <div>
                  <h3 className="home-step__title">{s.title}</h3>
                  <p className="home-step__desc">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

// ── Interactive demo (no login required) ────────────────────────────────────

interface DemoRoll { skillName: string; skillMod: number; dice: number; total: number; rolling: boolean }

function DemoSection() {
  const [charIdx, setCharIdx] = useState(0);
  const [roll, setRoll] = useState<DemoRoll | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const char = CHARACTERS[charIdx];

  function rollSkill(skillName: string, skillModStr: string) {
    if (timerRef.current) clearInterval(timerRef.current);
    const skillMod = parseInt(skillModStr, 10) || 0;
    let ticks = 0;
    const maxTicks = 10 + randomInt(6);
    setRoll({ skillName, skillMod, dice: 0, total: 0, rolling: true });
    timerRef.current = setInterval(() => {
      const dice = randomInt(20) + 1;
      ticks++;
      const done = ticks >= maxTicks;
      if (done && timerRef.current) clearInterval(timerRef.current);
      setRoll({ skillName, skillMod, dice, total: dice + skillMod, rolling: !done });
    }, 65);
  }

  function pickChar(i: number) {
    setCharIdx(i);
    setRoll(null);
  }

  const isCrit   = !!roll && !roll.rolling && roll.dice === 20;
  const isFumble = !!roll && !roll.rolling && roll.dice === 1;
  const resultColor = isCrit ? "var(--accent-light)" : isFumble ? "var(--danger)" : "var(--text)";

  return (
    <section id="demo" className="home-sec" style={{ paddingTop: "var(--sp-8)" }}>
      <div className="home-wrap" style={{ maxWidth: 960 }}>
        <div className="home-sec__head" style={{ marginBottom: "var(--sp-8)" }}>
          <p className="ui-eyebrow">Experimente agora</p>
          <h2 className="home-sec__title">Sem cadastro. Sem compromisso.</h2>
          <p className="home-sec__sub">
            Escolha um personagem pronto e clique numa perícia pra rolar o dado —
            é exatamente assim que uma ficha do RPG Lab funciona de verdade.
          </p>
        </div>

        <div className="demo-tabs" role="group" aria-label="Personagens de exemplo">
          {CHARACTERS.map((c, i) => (
            <button key={c.name} type="button" className="demo-tab" aria-pressed={i === charIdx} onClick={() => pickChar(i)}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="demo-grid">
          <Card variant="elevated" padding="lg">
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, marginBottom:20 }}>
              <div style={{ minWidth:0 }}>
                <p style={{ fontFamily:"var(--font-cinzel), serif", fontSize:"var(--fs-22)", fontWeight:700, color:"var(--text)" }}>{char.name}</p>
                <p style={{ fontSize:"var(--fs-14)", color:"var(--text-muted)", marginTop:2 }}>{char.subtitle}</p>
              </div>
              <span className="ui-badge ui-badge--accent">{char.badge}</span>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:12, marginBottom:24 }}>
              {char.stats.map((s) => (
                <div key={s.abbr} style={{ background:"var(--surface-2)", border:"1px solid var(--border)", borderRadius:"var(--r-md)", padding:"12px 0", textAlign:"center" }}>
                  <div style={{ fontSize:"var(--fs-12)", color:"var(--text-subtle)", letterSpacing:"0.08em", marginBottom:4 }}>{s.abbr}</div>
                  <div style={{ fontFamily:"var(--font-cinzel), serif", fontSize:"var(--fs-28)", fontWeight:700, color:"var(--text)", lineHeight:1 }}>{s.score}</div>
                  <div style={{ fontSize:"var(--fs-14)", color:"var(--accent-light)", fontWeight:600, marginTop:4 }}>{s.mod}</div>
                </div>
              ))}
            </div>

            <p className="demo-label" style={{ marginBottom:12 }}>Perícias — clique pra rolar</p>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {char.skills.map((sk) => {
                const active = roll?.skillName === sk.name;
                return (
                  <button key={sk.name} type="button" className="demo-skill" aria-pressed={active} onClick={() => rollSkill(sk.name, sk.mod)}>
                    <span style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <span style={{ width:8, height:8, borderRadius:"50%", background: sk.prof ? "var(--accent)" : "var(--surface-3)", border: sk.prof ? "none" : "1px solid var(--border)" }} />
                      <span style={{ fontSize:"var(--fs-14)", color:"var(--text-muted)" }}>{sk.name}</span>
                    </span>
                    <span style={{ fontSize:"var(--fs-14)", fontWeight:700, color: sk.prof ? "var(--accent-light)" : "var(--text-muted)" }}>{sk.mod}</span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card variant="elevated" padding="lg" aria-live="polite" style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", textAlign:"center", minHeight:240 }}>
            <p className="demo-label" style={{ marginBottom:16 }}>Resultado</p>
            {roll ? (
              <>
                <p style={{ fontSize:"var(--fs-14)", color:"var(--text-muted)", marginBottom:8 }}>{roll.skillName}</p>
                <p style={{ fontFamily:"var(--font-cinzel), serif", fontSize:"var(--fs-64)", fontWeight:700, color:resultColor, lineHeight:1, marginBottom:8 }}>
                  {roll.rolling ? roll.dice || "—" : roll.total}
                </p>
                <p style={{ fontSize:"var(--fs-13)", color:"var(--text-muted)" }}>
                  {roll.rolling ? "rolando..." : `d20 (${roll.dice}) ${roll.skillMod >= 0 ? "+" : ""}${roll.skillMod}`}
                </p>
                {isCrit && <p style={{ fontSize:"var(--fs-12)", fontWeight:700, color:"var(--accent-light)", marginTop:8, letterSpacing:"0.08em", textTransform:"uppercase" }}>Crítico!</p>}
                {isFumble && <p style={{ fontSize:"var(--fs-12)", fontWeight:700, color:"var(--danger)", marginTop:8, letterSpacing:"0.08em", textTransform:"uppercase" }}>Falha crítica</p>}
              </>
            ) : (
              <>
                <span style={{ color:"var(--accent-light)", marginBottom:12 }}><Icon name="dice" size={32} /></span>
                <p style={{ fontSize:"var(--fs-14)", color:"var(--text-muted)", maxWidth:200 }}>Clique numa perícia pra rolar o dado</p>
              </>
            )}
          </Card>
        </div>

        <p style={{ textAlign:"center", fontSize:"var(--fs-14)", color:"var(--text-muted)", marginTop:32 }}>
          Gostou? <Link href="/register" style={{ color:"var(--accent-light)", textDecoration:"none", fontWeight:700 }}>Crie sua conta grátis</Link> e monte a sua própria ficha.
        </p>
      </div>
    </section>
  );
}

// ── Planos ────────────────────────────────────────────────────────────────────

function PlansSection() {
  return (
    <section id="planos" className="home-sec home-sec--tight">
      <div className="home-wrap">
        <div className="home-sec__head">
          <h2 className="home-sec__title" style={{ textWrap:"balance" }}>Escolha o tamanho da sua aventura</h2>
          <p className="home-sec__sub">Todos os recursos vêm em todos os planos. O que muda é quantos personagens e campanhas você cria.</p>
        </div>
        <Plans isAuthed={false} heading="h3" />
      </div>
    </section>
  );
}

// ── Final CTA ─────────────────────────────────────────────────────────────────

function CtaSection() {
  return (
    <section className="home-sec home-sec--tight" style={{ paddingBottom: "var(--sp-18)" }}>
      <div className="home-wrap">
        <Card variant="highlight" padding="none" className="home-final">
          <h2 className="home-sec__title" style={{ lineHeight:1.15 }}>
            Sua próxima aventura<br />começa aqui.
          </h2>
          <p className="home-sec__sub" style={{ marginTop:0 }}>
            Crie sua primeira ficha em minutos, totalmente grátis.
          </p>
          <Button href="/register" size="lg" className="home-cta" iconRight="arrowRight">Criar conta gratuita</Button>
          <p style={{ fontSize:"var(--fs-14)", color:"var(--text-muted)" }}>
            Já tem conta?{" "}<Link href="/login" style={{ color:"var(--accent-light)", textDecoration:"none", fontWeight:600 }}>Entrar</Link>
          </p>
        </Card>
      </div>
    </section>
  );
}

// ── Top Navbar ────────────────────────────────────────────────────────────────

function TopNav({ isAuthed, userName }: { isAuthed: boolean; userName: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive:true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onClickOut(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClickOut);
    return () => document.removeEventListener("mousedown", onClickOut);
  }, []);

  const initial = userName.charAt(0).toUpperCase();

  return (
    <header style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, transition:"background 0.3s, backdrop-filter 0.3s, border-color 0.3s", background:scrolled?"rgba(7,9,15,0.9)":"transparent", backdropFilter:scrolled?"blur(20px)":"none", WebkitBackdropFilter:scrolled?"blur(20px)":"none", borderBottom:`1px solid ${scrolled?"var(--border)":"transparent"}` }}>
      <div className="home-nav-bar" style={{ maxWidth:1160, margin:"0 auto", padding:"0 28px", height:66, display:"flex", alignItems:"center", justifyContent:"space-between", gap:24 }}>
        <BrandLink />

        {!isAuthed && (
          <nav aria-label="Seções" className="hidden lg:flex" style={{ gap:2, flex:1, justifyContent:"center" }}>
            {[["Demonstração","#demo"],["Sistemas","#systems"],["Recursos","#features"],["Sobre","#sobre"],["Planos","#planos"]].map(([label, href]) => (
              <a key={label} href={href} style={{ display:"inline-flex", alignItems:"center", minHeight:36, padding:"0 15px", fontSize:"var(--fs-14)", color:"var(--text-muted)", textDecoration:"none", borderRadius:"var(--r-md)", transition:"color 0.15s, background 0.15s" }}
                onMouseEnter={(e) => { e.currentTarget.style.color="var(--text)"; e.currentTarget.style.background="rgba(255,255,255,0.05)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.color="var(--text-muted)"; e.currentTarget.style.background="transparent"; }}>
                {label}
              </a>
            ))}
          </nav>
        )}

        <div style={{ display:"flex", alignItems:"center", gap:8, flexShrink:0 }}>
          {isAuthed ? (
            <>
              <Link href="/dashboard" className="hidden sm:inline-flex ui-btn ui-btn--primary ui-btn--md home-cta">
                Laboratório
              </Link>
              <Link href="/dashboard/mapa" className="hidden sm:inline-flex ui-btn ui-btn--secondary ui-btn--md">
                <Icon name="map" size={16} />Mapa
              </Link>

              <div ref={ref} style={{ position:"relative" }}>
                <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Menu do usuário"
                  style={{ display:"flex", alignItems:"center", gap:8, minHeight:40, padding:"5px 12px 5px 6px", background:"rgba(255,255,255,0.04)", border:"1px solid var(--border)", borderRadius:"var(--radius-full)", cursor:"pointer" }}>
                  <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg, var(--accent-light) 0%, var(--accent) 100%)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"var(--fs-13)", fontWeight:700, color:"var(--on-accent)" }}>{initial}</div>
                  <span style={{ fontSize:"var(--fs-14)", fontWeight:600, color:"var(--text)" }}>{userName.split(" ")[0]}</span>
                  <span style={{ color:"var(--text-muted)", display:"inline-flex", transform:menuOpen?"rotate(180deg)":"none", transition:"transform 0.2s" }}><Icon name="chevronDown" size={16} /></span>
                </button>
                {menuOpen && (
                  <div role="menu" style={{ position:"absolute", top:"calc(100% + 8px)", right:0, minWidth:200, background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--r-lg)", boxShadow:"var(--elev-2)", overflow:"hidden", zIndex:200 }}>
                    <div style={{ padding:"12px 14px 10px", borderBottom:"1px solid var(--border)" }}>
                      <p style={{ fontSize:"var(--fs-12)", color:"var(--text-muted)", marginBottom:2 }}>Aventureiro</p>
                      <p style={{ fontSize:"var(--fs-14)", fontWeight:700, color:"var(--text)" }}>{userName}</p>
                    </div>
                    <Link role="menuitem" href="/dashboard" onClick={() => setMenuOpen(false)}
                      style={{ display:"block", padding:"12px 14px", fontSize:"var(--fs-14)", color:"var(--text-muted)", textDecoration:"none", borderBottom:"1px solid var(--border)", transition:"color 0.15s, background 0.15s" }}
                      onMouseEnter={(e) => { const el=e.currentTarget as HTMLAnchorElement; el.style.color="var(--text)"; el.style.background="rgba(255,255,255,0.04)"; }}
                      onMouseLeave={(e) => { const el=e.currentTarget as HTMLAnchorElement; el.style.color="var(--text-muted)"; el.style.background="transparent"; }}>
                      Dashboard
                    </Link>
                    <Link role="menuitem" href="/dashboard/mapa" onClick={() => setMenuOpen(false)}
                      style={{ display:"block", padding:"12px 14px", fontSize:"var(--fs-14)", color:"var(--text-muted)", textDecoration:"none", borderBottom:"1px solid var(--border)", transition:"color 0.15s, background 0.15s" }}
                      onMouseEnter={(e) => { const el=e.currentTarget as HTMLAnchorElement; el.style.color="var(--text)"; el.style.background="rgba(255,255,255,0.04)"; }}
                      onMouseLeave={(e) => { const el=e.currentTarget as HTMLAnchorElement; el.style.color="var(--text-muted)"; el.style.background="transparent"; }}>
                      Mapa
                    </Link>
                    <Link role="menuitem" href="/planos" onClick={() => setMenuOpen(false)}
                      style={{ display:"block", padding:"12px 14px", fontSize:"var(--fs-14)", color:"var(--text-muted)", textDecoration:"none", borderBottom:"1px solid var(--border)", transition:"color 0.15s, background 0.15s" }}
                      onMouseEnter={(e) => { const el=e.currentTarget as HTMLAnchorElement; el.style.color="var(--text)"; el.style.background="rgba(255,255,255,0.04)"; }}
                      onMouseLeave={(e) => { const el=e.currentTarget as HTMLAnchorElement; el.style.color="var(--text-muted)"; el.style.background="transparent"; }}>
                      Planos
                    </Link>
                    <button type="button" role="menuitem" onClick={() => signOut({ callbackUrl:"/" })}
                      style={{ width:"100%", padding:"12px 14px", background:"transparent", border:"none", textAlign:"left", fontSize:"var(--fs-14)", color:"var(--danger)", cursor:"pointer", transition:"background 0.15s" }}
                      onMouseEnter={(e) => e.currentTarget.style.background="var(--danger-dim)"}
                      onMouseLeave={(e) => e.currentTarget.style.background="transparent"}>
                      Sair da conta
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login" className="home-nav-cta ui-btn ui-btn--ghost ui-btn--md">
                Entrar
              </Link>
              <Link href="/register" className="home-nav-cta ui-btn ui-btn--primary ui-btn--md home-cta">
                <span className="home-nav-cta-full">Começar grátis</span>
                <span className="home-nav-cta-short">Começar</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
