import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarClock, Check, Map as MapIcon, Sparkles } from "lucide-react";
import { ScrollOrnaments } from "@/components/backdrop/ScrollOrnaments";
import { ButtonLink, Monogram } from "@/components/kit";
import { loadCharacterSummaries, timeAgo } from "@/components/dashboard/characterSummaries";
import { SYSTEM_COPY, systemFromSlug } from "@/components/dashboard/systemCopy";
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";
import { SYSTEM_ART, systemName } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import type { Feature } from "@/lib/access/features";
import { intlLocale } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";
import { prisma } from "@/lib/prisma";
import { QuickRoll } from "./QuickRoll";
import { SystemHub, type HubSystem } from "./SystemHub";
import "./home.css";
import "./member.css";

// Início de quem já entrou: a mesma "/" da apresentação, agora com o que a conta
// tem e o que dá para fazer a seguir. O Salão continua a um clique, sem obrigar.

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export async function MemberHome({ userId, firstName, allowed }: { userId: string; firstName: string; allowed: Feature[] }) {
  const t = await getT();
  const locale = intlLocale(t.lang);
  const SESSION_FORMAT = new Intl.DateTimeFormat(locale, { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  const SHORT_DATE = new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
  const TODAY_FORMAT = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });
  const sysName = (id: PlaySystem) => systemName(id, t.lang);
  const systems = ALL_SYSTEMS.filter((s) => allowed.includes(s));
  const slugs = systems.map((s) => SYSTEM_COPY[s].slug);
  const [recent, characters, campaigns] = await Promise.all([
    loadCharacterSummaries(userId, systems, 5),
    prisma.character.findMany({
      where: { userId, system: { slug: { in: slugs } } },
      select: { id: true, name: true, system: { select: { slug: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.campaign.findMany({
      where: { ownerId: userId, system: { slug: { in: slugs } } },
      select: { id: true, name: true, nextSessionAt: true, system: { select: { slug: true } }, _count: { select: { characters: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const hub = Object.fromEntries(systems.map((id) => [id, { characters: 0, mesas: 0, last: null }])) as unknown as Record<PlaySystem, HubSystem>;
  for (const c of characters) {
    const s = systemFromSlug(c.system.slug);
    if (!s) continue;
    hub[s].characters++;
    hub[s].last ??= { id: c.id, name: c.name };
  }
  const now = new Date();
  const mesas = campaigns.flatMap((c) => {
    const system = systemFromSlug(c.system.slug);
    if (!system) return [];
    hub[system].mesas++;
    return [{ id: c.id, name: c.name, system, players: c._count.characters, next: c.nextSessionAt && c.nextSessionAt >= now ? c.nextSessionAt : null }];
  });
  // Primeiro as mesas com sessão marcada, da mais próxima para a mais distante.
  mesas.sort((a, b) => (a.next?.getTime() ?? Infinity) - (b.next?.getTime() ?? Infinity) || 0);

  const last = recent[0];
  const next = mesas[0]?.next ? mesas[0] : null;
  const owned = [
    characters.length > 0 && count(characters.length, t({ pt: "personagem", en: "character", es: "personaje", zh: "个角色" }), t({ pt: "personagens", en: "characters", es: "personajes", zh: "个角色" })),
    mesas.length > 0 && count(mesas.length, t({ pt: "mesa", en: "campaign", es: "campaña", zh: "个战役" }), t({ pt: "mesas", en: "campaigns", es: "campañas", zh: "个战役" })),
  ].filter(Boolean);
  const steps = [
    { done: true, title: t({ pt: "Criar a conta", en: "Create your account", es: "Crear la cuenta", zh: "注册账户" }), text: t({ pt: "Pronto, você já está dentro.", en: "Done, you're in.", es: "Listo, ya estás dentro.", zh: "完成，你已经登录了。" }) },
    { done: characters.length > 0, title: t({ pt: "Montar um personagem", en: "Build a character", es: "Crear un personaje", zh: "创建一个角色" }), text: t({ pt: "Escolha o sistema logo abaixo e siga a criação guiada.", en: "Pick a system below and follow the guided creation.", es: "Elige un sistema aquí abajo y sigue la creación guiada.", zh: "在下方选择系统，跟着引导完成创建。" }) },
    { done: mesas.length > 0, title: t({ pt: "Abrir uma mesa", en: "Start a campaign", es: "Abrir una campaña", zh: "开一个战役" }), text: t({ pt: "Se você mestra, junte o grupo e prepare a sessão.", en: "If you're the Game Master, gather the group and prep the session.", es: "Si diriges, reúne al grupo y prepara la sesión.", zh: "如果你当 GM，就召集队伍，准备跑团。" }) },
  ];

  return (
    <main id="conteudo" className="lp mh">
      <ScrollOrnaments />
      <section className="lp-wrap mh-top">
        <div className="mh-hello">
          <p className="k-eyebrow">{TODAY_FORMAT.format(now)}</p>
          <h1 className="lp-h1">{t({ pt: "Olá, ", en: "Hello, ", es: "Hola, ", zh: "你好，" })}<span className="lp-grad">{firstName}</span></h1>
          <p className="lp-lead">
            {owned.length === 0
              ? t({ pt: "Sua conta está pronta. Escolha por onde começar.", en: "Your account is ready. Choose where to start.", es: "Tu cuenta está lista. Elige por dónde empezar.", zh: "你的账户已准备好。选一个地方开始吧。" })
              : t({ pt: `Você tem ${owned.join(" e ")}. O que vai ser hoje?`, en: `You have ${owned.join(" and ")}. What will it be today?`, es: `Tienes ${owned.join(" y ")}. ¿Qué toca hoy?`, zh: `你有 ${owned.join("、")}。今天玩点什么？` })}
          </p>
          <div className="k-row">
            {systems.length > 0 && <ButtonLink href="#sistemas" variant="primary" size="lg">{t({ pt: "Escolher um sistema", en: "Choose a system", es: "Elegir un sistema", zh: "选择系统" })}</ButtonLink>}
            <ButtonLink href="/dashboard" variant="secondary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Ir para o Salão", en: "Go to the Hall", es: "Ir al Salón", zh: "前往大厅" })}</ButtonLink>
          </div>
          {next?.next && (
            <Link href={SYSTEM_COPY[next.system].mesaHref(next.id)} className="mh-next">
              <CalendarClock aria-hidden />
              <span><b>{t({ pt: "Próxima sessão", en: "Next session", es: "Próxima sesión", zh: "下次跑团" })}: {next.name}</b><small>{SESSION_FORMAT.format(next.next)}</small></span>
            </Link>
          )}
        </div>

        {last ? (
          <Link href={`/dashboard/${last.system}/${last.id}`} className="mh-resume" style={systemVars(last.system)}>
            <Image src={SYSTEM_ART[last.system]} alt="" fill priority sizes="(max-width: 860px) 100vw, 560px" />
            <span className="mh-resume__body">
              <small>{t({ pt: "Continuar com", en: "Continue with", es: "Continuar con", zh: "继续：" })}</small>
              <strong>{last.name}</strong>
              <span>{[last.line, last.tag, sysName(last.system)].filter(Boolean).join(", ")}</span>
              <em>{t({ pt: "Abrir ficha", en: "Open sheet", es: "Abrir ficha", zh: "打开角色卡" })}<ArrowRight aria-hidden /></em>
            </span>
          </Link>
        ) : (
          <div className="mh-steps">
            <h2>{t({ pt: "Primeiros passos", en: "First steps", es: "Primeros pasos", zh: "新手步骤" })}</h2>
            <ol>
              {steps.map((s) => (
                <li key={s.title} data-done={s.done || undefined}>
                  <span className="mh-steps__mark" aria-hidden>{s.done && <Check />}</span>
                  <span><b>{s.title}{s.done && <span className="sr-only"> {t({ pt: "(feito)", en: "(done)", es: "(hecho)", zh: "（已完成）" })}</span>}</b><small>{s.text}</small></span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <section className="lp-wrap">
        <dl className="lp-facts mh-facts">
          <div><dt>{characters.length}</dt><dd>{characters.length === 1 ? t({ pt: "personagem", en: "character", es: "personaje", zh: "个角色" }) : t({ pt: "personagens", en: "characters", es: "personajes", zh: "个角色" })}</dd></div>
          <div><dt>{mesas.length}</dt><dd>{mesas.length === 1 ? t({ pt: "mesa como mestre", en: "campaign as GM", es: "campaña como DJ", zh: "个由你主持的战役" }) : t({ pt: "mesas como mestre", en: "campaigns as GM", es: "campañas como DJ", zh: "个由你主持的战役" })}</dd></div>
          <div><dt>{systems.length}</dt><dd>{systems.length === 1 ? t({ pt: "sistema liberado", en: "system unlocked", es: "sistema habilitado", zh: "个已开放系统" }) : t({ pt: "sistemas liberados", en: "systems unlocked", es: "sistemas habilitados", zh: "个已开放系统" })}</dd></div>
          <div><dt>{next?.next ? SHORT_DATE.format(next.next) : "—"}</dt><dd>{t({ pt: "próxima sessão", en: "next session", es: "próxima sesión", zh: "下次跑团" })}</dd></div>
        </dl>
      </section>

      {systems.length > 0 && (
        <section id="sistemas" className="lp-wrap lp-sec">
          <header className="lp-head">
            <p className="k-eyebrow">{t({ pt: "Sistemas", en: "Systems", es: "Sistemas", zh: "系统" })}</p>
            <h2 className="lp-h2">{t({ pt: "O que você quer jogar?", en: "What do you want to play?", es: "¿Qué quieres jugar?", zh: "你想玩什么？" })}</h2>
            <p className="lp-lead">{t({ pt: "Escolha um sistema para ver tudo o que dá para fazer nele.", en: "Pick a system to see everything you can do with it.", es: "Elige un sistema para ver todo lo que puedes hacer en él.", zh: "选一个系统，看看在里面能做的一切。" })}</p>
          </header>
          <SystemHub order={systems} systems={hub} initial={last?.system ?? systems[0]} />
        </section>
      )}

      <section id="seus" className="lp-wrap lp-sec mh-cols">
        <div className="lp-card mh-panel">
          <h2 className="mh-h">{t({ pt: "Personagens recentes", en: "Recent characters", es: "Personajes recientes", zh: "最近的角色" })}</h2>
          {recent.length === 0 ? (
            <p className="mh-none">{t({ pt: "Nenhum personagem ainda. O primeiro que você criar aparece aqui.", en: "No characters yet. The first one you create will appear here.", es: "Todavía no hay personajes. El primero que crees aparecerá aquí.", zh: "还没有角色。你创建的第一个角色会显示在这里。" })}</p>
          ) : (
            <ul className="mh-list">
              {recent.map((c) => (
                <li key={c.id}>
                  <Link href={`/dashboard/${c.system}/${c.id}`} style={systemVars(c.system)}>
                    <Monogram name={c.name} src={c.portraitUrl} size={44} />
                    <span className="mh-list__main"><b>{c.name}</b><small>{[c.line ?? sysName(c.system), c.tag].filter(Boolean).join(", ")}</small></span>
                    <small className="mh-list__end">{timeAgo(c.updatedAt)}</small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="lp-card mh-panel">
          <h2 className="mh-h">{t({ pt: "Suas mesas", en: "Your campaigns", es: "Tus campañas", zh: "你的战役" })}</h2>
          {mesas.length === 0 ? (
            <p className="mh-none">{t({ pt: "Você ainda não conduz nenhuma mesa. Escolha um sistema acima e toque em Mesas para abrir a primeira.", en: "You aren't running any campaigns yet. Pick a system above and tap Campaigns to start your first.", es: "Todavía no diriges ninguna campaña. Elige un sistema arriba y toca Campañas para abrir la primera.", zh: "你还没有主持任何战役。在上方选一个系统，点「战役」开始第一个。" })}</p>
          ) : (
            <ul className="mh-list">
              {mesas.slice(0, 5).map((m) => (
                <li key={m.id}>
                  <Link href={SYSTEM_COPY[m.system].mesaHref(m.id)} style={systemVars(m.system)}>
                    <Monogram name={m.name} size={44} />
                    <span className="mh-list__main"><b>{m.name}</b><small>{sysName(m.system)}, {count(m.players, t({ pt: "jogador", en: "player", es: "jugador", zh: "名玩家" }), t({ pt: "jogadores", en: "players", es: "jugadores", zh: "名玩家" }))}</small></span>
                    <small className="mh-list__end">{m.next ? SESSION_FORMAT.format(m.next) : t({ pt: "Sem data", en: "No date", es: "Sin fecha", zh: "未定日期" })}</small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="ferramentas" className="lp-wrap lp-sec">
        <header className="lp-head">
          <p className="k-eyebrow">{t({ pt: "Ferramentas", en: "Tools", es: "Herramientas", zh: "工具" })}</p>
          <h2 className="lp-h2">{t({ pt: "Para usar durante a sessão", en: "For use during the session", es: "Para usar durante la sesión", zh: "跑团时使用" })}</h2>
        </header>
        <div className="mh-tools">
          <QuickRoll />
          {allowed.includes("mapa") && (
            <Link href="/dashboard/mapa" className="mh-tool">
              <MapIcon aria-hidden />
              <b>{t({ pt: "Mapa tático", en: "Tactical map", es: "Mapa táctico", zh: "战术地图" })}</b>
              <small>{t({ pt: "Monte a cena de combate e mova as peças num tabuleiro.", en: "Set up the combat scene and move the pieces on a board.", es: "Arma la escena de combate y mueve las piezas en un tablero.", zh: "布置战斗场景，在棋盘上移动棋子。" })}</small>
              <em>{t({ pt: "Abrir mapa", en: "Open map", es: "Abrir mapa", zh: "打开地图" })}<ArrowRight aria-hidden /></em>
            </Link>
          )}
          {allowed.includes("oraculo") && (
            <Link href="/dashboard/ia" className="mh-tool">
              <Sparkles aria-hidden />
              <b>{t({ pt: "Oráculo", en: "Oracle", es: "Oráculo", zh: "神谕" })}</b>
              <small>{t({ pt: "Gere ideias de campanha e aventuras com a sua chave de IA.", en: "Generate campaign and adventure ideas with your AI key.", es: "Genera ideas de campaña y aventuras con tu clave de IA.", zh: "用你的 AI 密钥生成战役和冒险灵感。" })}</small>
              <em>{t({ pt: "Consultar o Oráculo", en: "Ask the Oracle", es: "Consultar el Oráculo", zh: "询问神谕" })}<ArrowRight aria-hidden /></em>
            </Link>
          )}
        </div>
      </section>

      <section className="lp-wrap lp-sec">
        <div className="lp-end">
          <h2 className="lp-h2">{t({ pt: "Prefere ver tudo de uma vez?", en: "Rather see everything at once?", es: "¿Prefieres verlo todo de una vez?", zh: "想一次看到全部？" })}</h2>
          <p className="lp-lead">{t({ pt: "O Salão reúne suas fichas, mesas e sistemas num painel só.", en: "The Hall brings your sheets, campaigns and systems together in one dashboard.", es: "El Salón reúne tus fichas, campañas y sistemas en un solo panel.", zh: "大厅把你的角色卡、战役和系统集中在一个面板里。" })}</p>
          <ButtonLink href="/dashboard" variant="primary" size="lg" iconEnd={<ArrowRight />}>{t({ pt: "Ir para o Salão", en: "Go to the Hall", es: "Ir al Salón", zh: "前往大厅" })}</ButtonLink>
        </div>
      </section>
    </main>
  );
}
