import Link from "next/link";
import type { CSSProperties } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { ArrowRight } from "lucide-react";
import { Badge, ButtonLink, Empty, Panel, Stat } from "@/components/kit";
import { Telescope } from "lucide-react";
import { PublicActions } from "@/components/ui/PublicActions";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import "./guide.css";
import { FanFooterFor, OrdemSeal } from "@/components/ui/FanNotices";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { LOCKED } from "@/lib/access/features";
import { getViewer } from "@/lib/access/viewer";
import { systemVars } from "@/components/ui/systemTheme";
import { getT } from "@/lib/i18n/server";
import { SYSTEMS_EN, SYSTEMS_ES, SYSTEMS_PT, SYSTEMS_ZH, type SystemData } from "./guides";

type T = Awaited<ReturnType<typeof getT>>;

/* ─── Page ───────────────────────────────────────────────── */

export default async function SystemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getT();
  const sys = t({ pt: SYSTEMS_PT, en: SYSTEMS_EN, es: SYSTEMS_ES, zh: SYSTEMS_ZH })[id];
  if (!sys) notFound();
  // O guia de um sistema fechado só existe para quem tem a liberação.
  const viewer = await getViewer();
  if (LOCKED.has(id as PlaySystem) && !viewer?.can(id as PlaySystem)) notFound();

  return sys.wiki ? <WikiPage id={id as PlaySystem} sys={sys} isAuthed={!!viewer} t={t} /> : <PlaceholderPage sys={sys} isAuthed={!!viewer} t={t} />;
}

/** Guia em quatro blocos: capa, ficha rápida, leitura com sumário e convite final. */
function WikiPage({ id, sys, isAuthed, t }: { id: PlaySystem; sys: SystemData; isAuthed: boolean; t: T }) {
  const w = sys.wiki!;
  const theme = PLAY_THEME[id];
  // Guia só em português visto em inglês, espanhol ou chinês: o texto do guia leva lang="pt-BR".
  const textLang = sys.ptOnly && t.lang !== "pt" ? "pt-BR" : undefined;

  return (
    <div className="sg" style={systemVars(id)}>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>

      <main id="conteudo" className="sg__main">
        {/* Capa: arte em faixa larga com o título sobreposto */}
        <header className="sg-cover">
          <Image src={SYSTEM_ART[id]} alt={t({ pt: `Arte do sistema ${sys.name}`, en: `${sys.name} system artwork`, es: `Arte del sistema ${sys.name}`, zh: `${sys.name}系统插图` })} fill priority sizes="(max-width: 1180px) 100vw, 1180px" className="sg-cover__img" style={id === "ordem" ? { objectPosition: "center 62%" } : undefined} />
          <div className="sg-cover__shade" aria-hidden style={{ background: `radial-gradient(70% 90% at 0% 100%, ${theme.glow}, transparent 70%)` }} />
          {id === "ordem" && <OrdemSeal />}
          <div className="sg-cover__body">
            <Badge tone="accent">{t({ pt: "Guia do sistema", en: "System guide", es: "Guía del sistema", zh: "系统指南" })}</Badge>
            <h1 className="sg-cover__title">{sys.name}</h1>
            <p className="sg-cover__tag" lang={textLang}>{sys.tagline}</p>
            <div className="k-row">
              <ButtonLink href={sys.ctaHref} variant="primary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Criar personagem", en: "Create a character", es: "Crear un personaje", zh: "创建角色" })}</ButtonLink>
              <ButtonLink href="#leitura" variant="secondary" size="lg">{t({ pt: "Ler o guia", en: "Read the guide", es: "Leer la guía", zh: "阅读指南" })}</ButtonLink>
            </div>
          </div>
        </header>

        {textLang && (t.lang === "es"
          ? <p className="sg__intro" lang="es"><strong>Este sistema está disponible solo en portugués por ahora.</strong></p>
          : t.lang === "zh"
          ? <p className="sg__intro" lang="zh-CN"><strong>本系统目前仅提供葡萄牙语版本。</strong></p>
          : <p className="sg__intro" lang="en"><strong>This system is available in Portuguese only for now.</strong></p>)}
        <p className="sg__intro" lang={textLang}>{w.intro}</p>

        {/* Ficha rápida em fileira de números */}
        <section aria-label={t({ pt: "Ficha rápida", en: "Quick facts", es: "Datos rápidos", zh: "速览" })} lang={textLang} className="sg-facts k-stagger">
          {w.quickFacts.map((f, i) => (
            <div key={f.label} style={{ "--i": i } as CSSProperties}><Stat label={f.label} value={<span className="sg-facts__v">{f.value}</span>} /></div>
          ))}
        </section>

        {/* Leitura: sumário fixo à esquerda, seções numeradas à direita */}
        <div id="leitura" className="sg-read">
          <nav className="sg-toc" aria-label={t({ pt: "Neste guia", en: "In this guide", es: "En esta guía", zh: "本指南内容" })}>
            <span className="k-eyebrow">{t({ pt: "Neste guia", en: "In this guide", es: "En esta guía", zh: "本指南内容" })}</span>
            <ol lang={textLang}>
              {w.sections.map((sec, i) => <li key={sec.title}><a href={`#sec-${i}`}>{sec.title}</a></li>)}
            </ol>
          </nav>

          <div className="sg-sections" lang={textLang}>
            {w.sections.map((sec, i) => (
              <Panel key={sec.title} as="article" id={`sec-${i}`} className="sg-sec">
                <span className="sg-sec__n k-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <h2 className="k-h2">{sec.title}</h2>
                <div className="sg-sec__text">
                  {sec.body.split("\n\n").map((para, j) => {
                    // Marcador digitado vira lista de verdade: recuo certo e leitor de tela anuncia os itens.
                    const lines = para.split("\n");
                    if (!lines.every((l) => l.startsWith("• "))) return <p key={j}>{para}</p>;
                    return <ul key={j} className="sg-list">{lines.map((l) => <li key={l}>{l.slice(2)}</li>)}</ul>;
                  })}
                </div>
                {sec.highlight && <blockquote className="sg-sec__quote">{sec.highlight}</blockquote>}
                {sec.link && <Link href={sec.link.href} className="sg-sec__link">{sec.link.label} <ArrowRight aria-hidden /></Link>}
              </Panel>
            ))}
          </div>
        </div>

        <Panel tone="glow" className="sg-final">
          <h2 className="k-h2">{t({ pt: "Pronto para sentar à mesa?", en: "Ready to take your seat at the table?", es: "¿Listo para sentarte a la mesa?", zh: "准备好入座了吗？" })}</h2>
          <p className="k-text">{t({ pt: "A ficha cuida das contas. Você cuida da história.", en: "The sheet does the maths. You take care of the story.", es: "La ficha hace las cuentas. Tú te encargas de la historia.", zh: "角色卡负责计算，你负责故事。" })}</p>
          <ButtonLink href={sys.ctaHref} variant="primary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Criar personagem", en: "Create a character", es: "Crear un personaje", zh: "创建角色" })}</ButtonLink>
        </Panel>

        <FanFooterFor system={id} />
      </main>

      <SiteFooter isAuthed={isAuthed} />
    </div>
  );
}

/* ─── Sistemas sem guia completo ainda ───────────────────── */

function PlaceholderPage({ sys, isAuthed, t }: { sys: SystemData; isAuthed: boolean; t: T }) {
  return (
    <>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>
      <main id="conteudo" className="sg__main">
        <Empty icon={<Telescope />} title={sys.name} action={<ButtonLink href="/dashboard" variant="primary">{t({ pt: "Abrir o Salão", en: "Open the Hall", es: "Abrir el Salón", zh: "打开大厅" })}</ButtonLink>}>
          {sys.lore} {t({ pt: "O guia completo deste sistema ainda está em preparo.", en: "The full guide for this system is still being prepared.", es: "La guía completa de este sistema todavía está en preparación.", zh: "本系统的完整指南仍在准备中。" })}
        </Empty>
      </main>
      <SiteFooter isAuthed={isAuthed} />
    </>
  );
}
