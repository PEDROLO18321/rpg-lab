import Image from "next/image";
import type { CSSProperties } from "react";
import {
  ArrowRight, BookOpen, Calculator, Cloud, Dices, Map, Share2, Sparkles, Swords, UserPlus, Users, Wand2, ScrollText, Telescope,
} from "lucide-react";
import { Badge, ButtonLink, Panel, PanelLink } from "@/components/kit";
import { Plans } from "@/components/plans/Plans";
import { SYSTEM_ART, SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { FIRST_SHEET } from "./heroSheets";
import { HeroRoller } from "./HeroRoller";
import { LiveDemo } from "./LiveDemo";
import "./home.css";

// Landing em sete movimentos: o que é, para quem, os seis sistemas, como
// funciona, demonstração, planos e chamada final. Server Component: só o
// rolador do herói e a demonstração são ilhas de cliente.

const SYSTEM_TAG: Record<(typeof SYSTEM_ORDER)[number], { genre: string; tag: string }> = {
  dnd: { genre: "Fantasia heroica", tag: "Compatível com a 5ª edição" },
  cthulhu: { genre: "Horror investigativo", tag: "7ª edição" },
  ordem: { genre: "Investigação paranormal", tag: "Versão 1.3" },
  tormenta: { genre: "Fantasia épica", tag: "Edição 2020" },
  cyberpunk: { genre: "Futuro sombrio", tag: "Night City, 2045" },
  starwars: { genre: "Aventura espacial", tag: "Sistema autoral" },
};

const PILLARS = [
  { icon: Calculator, title: "Contas que se fazem sozinhas", text: "Mude um número e modificadores, bônus e totais acompanham. Nada de borracha na margem." },
  { icon: Dices, title: "Dados que rolam de verdade", text: "Toque numa perícia e o dado 3D resolve, com o bônus já somado e o histórico guardado." },
  { icon: Wand2, title: "Forja e Evoluir", text: "Monte o personagem passo a passo, ou peça uma ficha pronta no nível que quiser. Subir de nível segue as regras do sistema." },
  { icon: Users, title: "Mesas para o mestre", text: "Campanhas, NPCs, bestiário, iniciativa, pistas e relógios, com as fichas do grupo ligadas à mesa." },
  { icon: Map, title: "Mapa tático", text: "Um tabuleiro para armar a cena de combate sem sair do navegador." },
  { icon: Telescope, title: "Oráculo", text: "Ideias de campanha, histórias de personagem e aventuras rápidas, usando a sua própria chave de IA." },
  { icon: Share2, title: "Compartilhe e leve embora", text: "Mande o link da ficha para o mestre, baixe em JSON ou imprima em PDF. Nada fica preso aqui." },
  { icon: Cloud, title: "Salvo na nuvem", text: "Sua ficha fica na conta e abre em qualquer aparelho, no meio da sessão ou antes dela." },
];

const AUDIENCE = [
  { icon: Swords, who: "Você joga", lead: "Chegue na mesa com a ficha pronta.", items: ["Crie o personagem sem decorar tabela", "Role direto da ficha, com o bônus certo", "Acompanhe vida, recursos e condições na sessão"] },
  { icon: ScrollText, who: "Você mestra", lead: "Tenha a mesa inteira à mão.", items: ["Organize NPCs, bestiário e iniciativa", "Veja as fichas do grupo num lugar só", "Guarde pistas e relógios da trama"] },
  { icon: Sparkles, who: "Você está começando", lead: "Aprenda jogando, sem pressa.", items: ["O gerador monta uma ficha válida para você", "Os guias explicam cada sistema do zero", "A demonstração abaixo funciona sem conta"] },
];

const STEPS = [
  { icon: UserPlus, title: "Crie a conta", text: "Leva um minuto e não pede cartão. Você confirma o e-mail com um código de seis dígitos." },
  { icon: BookOpen, title: "Escolha o sistema", text: "Cada sistema tem a sua Base, com personagens e mesas separados dos outros." },
  { icon: Wand2, title: "Passe pela Forja", text: "Monte o personagem passo a passo ou use o Crie para mim e ajuste depois." },
  { icon: Dices, title: "Jogue", text: "Abra a ficha na sessão, role, anote, evolua e mande o link para o mestre." },
];

export function Landing({ isAuthed, firstName }: { isAuthed: boolean; firstName: string | null }) {
  return (
    <main id="conteudo" className="lp">
      {/* ── Herói ── */}
      <section className="lp-hero lp-wrap">
        <div className="lp-hero__text">
          <span className="k-eyebrow">{isAuthed && firstName ? `Que bom ver você, ${firstName}` : "Fichas, mesas e dados 3D"}</span>
          <h1 className="lp-h1">
            Jogue.<br />
            <span className="k-hl">A ficha faz as contas.</span>
          </h1>
          <p className="k-lead">
            O RPG Lab reúne fichas, mesas de mestre e dados que rolam de verdade para seis sistemas de RPG. Você cria, joga, evolui e compartilha, sem abrir planilha.
          </p>
          <div className="k-row">
            {isAuthed ? (
              <>
                <ButtonLink href="/dashboard" variant="brand" size="lg" iconEnd={<ArrowRight />}>Abrir o Salão</ButtonLink>
                <ButtonLink href="/planos" variant="secondary" size="lg">Ver os planos</ButtonLink>
              </>
            ) : (
              <>
                <ButtonLink href="/register" variant="brand" size="lg" iconEnd={<ArrowRight />}>Criar conta grátis</ButtonLink>
                <ButtonLink href="#demo" variant="secondary" size="lg">Testar sem conta</ButtonLink>
              </>
            )}
          </div>
          <ul className="lp-hero__facts">
            <li><b className="k-num">6</b> sistemas</li>
            <li><b className="k-num">R$ 0</b> para começar</li>
            <li>Nada para instalar</li>
          </ul>
        </div>
        <HeroRoller initial={FIRST_SHEET} />
      </section>

      {/* ── O que é ── */}
      <section id="o-que-e" className="lp-sec lp-wrap">
        <div className="lp-split">
          <div className="lp-split__head">
            <span className="k-eyebrow">O que é</span>
            <h2 className="lp-h2">Um laboratório para a mesa inteira</h2>
            <p className="k-lead">
              O RPG Lab guarda seus personagens, calcula o que dá para calcular e deixa o mestre com as ferramentas à mão. Funciona no computador e no celular, direto no navegador.
            </p>
          </div>
          <ul className="lp-pillars k-stagger">
            {PILLARS.map((p, i) => (
              <li key={p.title} className="lp-pillar" style={{ "--i": i } as CSSProperties}>
                <span className="lp-pillar__icon"><p.icon aria-hidden /></span>
                <div>
                  <h3 className="k-h3">{p.title}</h3>
                  <p className="k-text">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Para quem ── */}
      <section id="para-quem" className="lp-sec lp-wrap">
        <header className="lp-sec__head">
          <span className="k-eyebrow">Para quem</span>
          <h2 className="lp-h2">Um lugar para cada lado da mesa</h2>
        </header>
        <div className="k-grid k-stagger" style={{ "--k-min": "280px" } as CSSProperties}>
          {AUDIENCE.map((a, i) => (
            <Panel key={a.who} as="article" tone={i === 1 ? "glow" : "plain"} className="lp-aud" style={{ "--i": i } as CSSProperties}>
              <span className="lp-aud__icon"><a.icon aria-hidden /></span>
              <h3 className="k-h2">{a.who}</h3>
              <p className="k-text">{a.lead}</p>
              <ul className="lp-aud__list">
                {a.items.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </Panel>
          ))}
        </div>
      </section>

      {/* ── Sistemas ── */}
      <section id="sistemas" className="lp-sec lp-wrap">
        <header className="lp-sec__head">
          <span className="k-eyebrow">Os seis sistemas</span>
          <h2 className="lp-h2">Cada mesa com as suas regras</h2>
          <p className="k-lead">Fichas, atributos e rolagens próprios de cada sistema. Abra o guia para conhecer o universo antes de criar o personagem.</p>
        </header>
        <div className="lp-systems k-stagger">
          {SYSTEM_ORDER.map((id, i) => (
            <PanelLink key={id} href={`/system/${id}`} className="lp-sys" style={{ ...systemVars(id), "--i": i } as CSSProperties}>
              <span className="lp-sys__art">
                <Image src={SYSTEM_ART[id]} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 360px" />
              </span>
              <span className="lp-sys__body">
                <Badge tone="accent">{SYSTEM_TAG[id].genre}</Badge>
                <span className="k-h3">{SYSTEM_NAME[id]}</span>
                <span className="k-small">{SYSTEM_TAG[id].tag}</span>
                <span className="lp-sys__go">Ler o guia <ArrowRight aria-hidden /></span>
              </span>
            </PanelLink>
          ))}
        </div>
      </section>

      {/* ── Como funciona ── */}
      <section id="como" className="lp-sec lp-wrap">
        <header className="lp-sec__head">
          <span className="k-eyebrow">Como funciona</span>
          <h2 className="lp-h2">Da conta à primeira rolagem em quatro passos</h2>
        </header>
        <ol className="lp-steps k-stagger">
          {STEPS.map((s, i) => (
            <li key={s.title} className="lp-step" style={{ "--i": i } as CSSProperties}>
              <span className="lp-step__n k-num" aria-hidden>{i + 1}</span>
              <span className="lp-step__icon"><s.icon aria-hidden /></span>
              <h3 className="k-h3">{s.title}</h3>
              <p className="k-text">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Demonstração ── */}
      <section id="demo" className="lp-sec lp-wrap">
        <header className="lp-sec__head">
          <span className="k-eyebrow">Experimente</span>
          <h2 className="lp-h2">Role uma perícia agora</h2>
          <p className="k-lead">Sem conta e sem compromisso. Escolha uma ficha, decida se rola com vantagem e toque numa perícia. É assim que a ficha funciona na sessão.</p>
        </header>
        <LiveDemo />
      </section>

      {/* ── Planos ── */}
      <section id="planos" className="lp-sec lp-wrap">
        <header className="lp-sec__head">
          <span className="k-eyebrow">Planos</span>
          <h2 className="lp-h2">Escolha o tamanho da sua mesa</h2>
          <p className="k-lead">Todos os recursos vêm em todos os planos. O que muda é quantos personagens e campanhas cabem na conta.</p>
        </header>
        <Plans isAuthed={isAuthed} />
      </section>

      {/* ── Chamada final ── */}
      <section className="lp-sec lp-wrap">
        <Panel tone="ring" className="lp-final">
          <h2 className="lp-h2">Sua próxima sessão começa na Forja</h2>
          <p className="k-lead">Crie o personagem, role o primeiro dado e leve a ficha para a mesa.</p>
          <div className="k-row" style={{ justifyContent: "center" }}>
            {isAuthed ? (
              <ButtonLink href="/dashboard" variant="brand" size="lg" iconEnd={<ArrowRight />}>Abrir o Salão</ButtonLink>
            ) : (
              <>
                <ButtonLink href="/register" variant="brand" size="lg" iconEnd={<ArrowRight />}>Criar conta grátis</ButtonLink>
                <ButtonLink href="/login" variant="ghost" size="lg">Já tenho conta</ButtonLink>
              </>
            )}
          </div>
        </Panel>
      </section>
    </main>
  );
}
