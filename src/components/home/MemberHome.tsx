import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarClock, Check, Map as MapIcon, Sparkles } from "lucide-react";
import { ScrollOrnaments } from "@/components/backdrop/ScrollOrnaments";
import { ButtonLink, Monogram } from "@/components/kit";
import { loadCharacterSummaries, timeAgo } from "@/components/dashboard/characterSummaries";
import { SYSTEM_COPY, systemFromSlug } from "@/components/dashboard/systemCopy";
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import type { Feature } from "@/lib/access/features";
import { prisma } from "@/lib/prisma";
import { QuickRoll } from "./QuickRoll";
import { SystemHub, type HubSystem } from "./SystemHub";
import "./home.css";
import "./member.css";

// Início de quem já entrou: a mesma "/" da apresentação, agora com o que a conta
// tem e o que dá para fazer a seguir. O Salão continua a um clique, sem obrigar.

const SESSION_FORMAT = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

const SHORT_DATE = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
const TODAY_FORMAT = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export async function MemberHome({ userId, firstName, allowed }: { userId: string; firstName: string; allowed: Feature[] }) {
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
    characters.length > 0 && count(characters.length, "personagem", "personagens"),
    mesas.length > 0 && count(mesas.length, "mesa", "mesas"),
  ].filter(Boolean);
  const steps = [
    { done: true, title: "Criar a conta", text: "Pronto, você já está dentro." },
    { done: characters.length > 0, title: "Montar um personagem", text: "Escolha o sistema logo abaixo e siga a criação guiada." },
    { done: mesas.length > 0, title: "Abrir uma mesa", text: "Se você mestra, junte o grupo e prepare a sessão." },
  ];

  return (
    <main id="conteudo" className="lp mh">
      <ScrollOrnaments />
      <section className="lp-wrap mh-top">
        <div className="mh-hello">
          <p className="lp-eyebrow">{TODAY_FORMAT.format(now)}</p>
          <h1 className="lp-h1">Olá, <span className="lp-grad">{firstName}</span></h1>
          <p className="lp-lead">
            {owned.length === 0
              ? "Sua conta está pronta. Escolha por onde começar."
              : `Você tem ${owned.join(" e ")}. O que vai ser hoje?`}
          </p>
          <div className="k-row">
            {systems.length > 0 && <ButtonLink href="#sistemas" variant="primary" size="lg">Escolher um sistema</ButtonLink>}
            <ButtonLink href="/dashboard" variant="secondary" size="lg" iconEnd={<ArrowRight />}>Ir para o Salão</ButtonLink>
          </div>
          {next?.next && (
            <Link href={SYSTEM_COPY[next.system].mesaHref(next.id)} className="mh-next">
              <CalendarClock aria-hidden />
              <span><b>Próxima sessão: {next.name}</b><small>{SESSION_FORMAT.format(next.next)}</small></span>
            </Link>
          )}
        </div>

        {last ? (
          <Link href={`/dashboard/${last.system}/${last.id}`} className="mh-resume" style={systemVars(last.system)}>
            <Image src={SYSTEM_ART[last.system]} alt="" fill priority sizes="(max-width: 860px) 100vw, 560px" />
            <span className="mh-resume__body">
              <small>Continuar com</small>
              <strong>{last.name}</strong>
              <span>{[last.line, last.tag, SYSTEM_NAME[last.system]].filter(Boolean).join(", ")}</span>
              <em>Abrir ficha<ArrowRight aria-hidden /></em>
            </span>
          </Link>
        ) : (
          <div className="mh-steps">
            <h2>Primeiros passos</h2>
            <ol>
              {steps.map((s) => (
                <li key={s.title} data-done={s.done || undefined}>
                  <span className="mh-steps__mark" aria-hidden>{s.done && <Check />}</span>
                  <span><b>{s.title}{s.done && <span className="sr-only"> (feito)</span>}</b><small>{s.text}</small></span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <section className="lp-wrap">
        <dl className="lp-facts mh-facts">
          <div><dt>{characters.length}</dt><dd>{characters.length === 1 ? "personagem" : "personagens"}</dd></div>
          <div><dt>{mesas.length}</dt><dd>{mesas.length === 1 ? "mesa como mestre" : "mesas como mestre"}</dd></div>
          <div><dt>{systems.length}</dt><dd>{systems.length === 1 ? "sistema liberado" : "sistemas liberados"}</dd></div>
          <div><dt>{next?.next ? SHORT_DATE.format(next.next) : "—"}</dt><dd>próxima sessão</dd></div>
        </dl>
      </section>

      {systems.length > 0 && (
        <section id="sistemas" className="lp-wrap lp-sec">
          <header className="lp-head">
            <p className="lp-eyebrow">Sistemas</p>
            <h2 className="lp-h2">O que você quer jogar?</h2>
            <p className="lp-lead">Escolha um sistema para ver tudo o que dá para fazer nele.</p>
          </header>
          <SystemHub order={systems} systems={hub} initial={last?.system ?? systems[0]} />
        </section>
      )}

      <section id="seus" className="lp-wrap lp-sec mh-cols">
        <div className="lp-card mh-panel">
          <h2 className="mh-h">Personagens recentes</h2>
          {recent.length === 0 ? (
            <p className="mh-none">Nenhum personagem ainda. O primeiro que você criar aparece aqui.</p>
          ) : (
            <ul className="mh-list">
              {recent.map((c) => (
                <li key={c.id}>
                  <Link href={`/dashboard/${c.system}/${c.id}`} style={systemVars(c.system)}>
                    <Monogram name={c.name} src={c.portraitUrl} size={44} />
                    <span className="mh-list__main"><b>{c.name}</b><small>{[c.line ?? SYSTEM_NAME[c.system], c.tag].filter(Boolean).join(", ")}</small></span>
                    <small className="mh-list__end">{timeAgo(c.updatedAt)}</small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="lp-card mh-panel">
          <h2 className="mh-h">Suas mesas</h2>
          {mesas.length === 0 ? (
            <p className="mh-none">Você ainda não conduz nenhuma mesa. Escolha um sistema acima e toque em Mesas para abrir a primeira.</p>
          ) : (
            <ul className="mh-list">
              {mesas.slice(0, 5).map((m) => (
                <li key={m.id}>
                  <Link href={SYSTEM_COPY[m.system].mesaHref(m.id)} style={systemVars(m.system)}>
                    <Monogram name={m.name} size={44} />
                    <span className="mh-list__main"><b>{m.name}</b><small>{SYSTEM_NAME[m.system]}, {count(m.players, "jogador", "jogadores")}</small></span>
                    <small className="mh-list__end">{m.next ? SESSION_FORMAT.format(m.next) : "Sem data"}</small>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section id="ferramentas" className="lp-wrap lp-sec">
        <header className="lp-head">
          <p className="lp-eyebrow">Ferramentas</p>
          <h2 className="lp-h2">Para usar durante a sessão</h2>
        </header>
        <div className="mh-tools">
          <QuickRoll />
          {allowed.includes("mapa") && (
            <Link href="/dashboard/mapa" className="mh-tool">
              <MapIcon aria-hidden />
              <b>Mapa tático</b>
              <small>Monte a cena de combate e mova as peças num tabuleiro.</small>
              <em>Abrir mapa<ArrowRight aria-hidden /></em>
            </Link>
          )}
          {allowed.includes("oraculo") && (
            <Link href="/dashboard/ia" className="mh-tool">
              <Sparkles aria-hidden />
              <b>Oráculo</b>
              <small>Gere ideias de campanha e aventuras com a sua chave de IA.</small>
              <em>Consultar o Oráculo<ArrowRight aria-hidden /></em>
            </Link>
          )}
        </div>
      </section>

      <section className="lp-wrap lp-sec">
        <div className="lp-end">
          <h2 className="lp-h2">Prefere ver tudo de uma vez?</h2>
          <p className="lp-lead">O Salão reúne suas fichas, mesas e sistemas num painel só.</p>
          <ButtonLink href="/dashboard" variant="primary" size="lg" iconEnd={<ArrowRight />}>Ir para o Salão</ButtonLink>
        </div>
      </section>
    </main>
  );
}
