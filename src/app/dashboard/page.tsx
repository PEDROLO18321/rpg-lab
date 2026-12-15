import Image from "next/image";
import { redirect } from "next/navigation";
import { CalendarClock, Map as MapIcon, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge, ButtonLink, Empty, Page, PageHead, Panel, PanelLink } from "@/components/kit";
import { PLAY_THEME } from "@/components/play/theme";
import { SYSTEM_ART, SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { CharacterTile } from "@/components/dashboard/CharacterTile";
import { DiceTrayLazy } from "@/components/dashboard/DiceTrayLazy";
import { loadCharacterSummaries } from "@/components/dashboard/characterSummaries";
import { SYSTEM_COPY, systemFromSlug } from "@/components/dashboard/systemCopy";
import "@/components/dashboard/dash.css";

const SESSION_FORMAT = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()));
  return hour < 5 ? "Madrugada boa" : hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
}

export default async function SalaoPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;
  const firstName = (session.user.name ?? session.user.email ?? "aventureiro").split(/[\s@]/)[0];

  const [recent, owned, sessions] = await Promise.all([
    loadCharacterSummaries(userId, { take: 4 }),
    // Só o slug: a contagem por sistema não precisa da ficha.
    prisma.character.findMany({ where: { userId }, select: { system: { select: { slug: true } } } }),
    prisma.campaign.findMany({
      where: { ownerId: userId, nextSessionAt: { gte: new Date() } },
      select: { id: true, name: true, nextSessionAt: true, system: { select: { slug: true } } },
      orderBy: { nextSessionAt: "asc" },
      take: 3,
    }),
  ]);

  const counts: Partial<Record<string, number>> = {};
  for (const c of owned) {
    const s = systemFromSlug(c.system.slug);
    if (s) counts[s] = (counts[s] ?? 0) + 1;
  }
  const total = owned.length;

  return (
    <Page width="wide">
      <PageHead
        eyebrow="Salão"
        title={<>{greeting()}, <span className="k-hl">{firstName}</span></>}
        lead={total > 0
          ? "Retome uma ficha, prepare a próxima sessão ou comece uma aventura em outro sistema."
          : "Sua mesa está pronta. Escolha um sistema, monte seu primeiro personagem e role o primeiro dado."}
      />

      <div className="k-split ds-aside-340">
        <div className="k-stack ds-gap-lg">
          <Panel eyebrow="Retomar" title="Continue de onde parou">
            {recent.length === 0 ? (
              <Empty icon={<Sparkles />} title="Nenhuma ficha ainda">
                Escolha um dos sistemas abaixo e abra a Forja. Em poucos minutos você tem um personagem pronto para jogar.
              </Empty>
            ) : (
              <div className="k-grid k-stagger ds-min-250">
                {recent.map((c, i) => (
                  <div key={c.id} style={{ ["--i" as string]: i }}><CharacterTile c={c} showSystem /></div>
                ))}
              </div>
            )}
          </Panel>

          <section className="k-stack" aria-labelledby="salao-sistemas">
            <div className="k-stack ds-gap-xs">
              <span className="k-eyebrow">Sistemas</span>
              <h2 id="salao-sistemas" className="k-h2">Seis mundos para entrar</h2>
            </div>
            <div className="k-grid k-stagger ds-min-260">
              {SYSTEM_ORDER.map((id, i) => {
                const n = counts[id] ?? 0;
                return (
                  <div key={id} style={{ ...systemVars(id), ["--i" as string]: i }}>
                    <PanelLink href={`/dashboard/${id}`} prefetch className="ds-portal" aria-label={`${SYSTEM_NAME[id]}: ${n} ${n === 1 ? "ficha" : "fichas"}`}>
                      <span className="ds-portal__art" aria-hidden>
                        <Image src={SYSTEM_ART[id]} alt="" fill sizes="(max-width: 640px) 100vw, 320px" className="ds-portal__img" />
                      </span>
                      <span className="ds-portal__body">
                        <span className="ds-portal__meta">
                          <span className="ds-dot" style={{ background: PLAY_THEME[id].accent }} aria-hidden />
                          <span className="k-small">{SYSTEM_COPY[id].edition}</span>
                        </span>
                        <span className="k-h3">{SYSTEM_NAME[id]}</span>
                        <span className="k-small">{SYSTEM_COPY[id].pitch}</span>
                        <Badge tone={n > 0 ? "accent" : "neutral"}>{n === 0 ? "Sem fichas" : `${n} ${n === 1 ? "ficha" : "fichas"}`}</Badge>
                      </span>
                    </PanelLink>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="k-stack">
          <Panel tone="glow" eyebrow="Forja" title="Criar agora">
            <div className="k-stack ds-gap-sm">
              {SYSTEM_ORDER.map((id) => (
                <Link key={id} href={`/dashboard/${id}/new`} className="ds-quick" style={systemVars(id)}>
                  <span className="ds-dot" style={{ background: PLAY_THEME[id].accent }} aria-hidden />
                  <span className="ds-quick__text">
                    <strong>{SYSTEM_COPY[id].create}</strong>
                    <small>{SYSTEM_NAME[id]}</small>
                  </span>
                  <Plus aria-hidden />
                </Link>
              ))}
            </div>
          </Panel>

          {sessions.length > 0 && (
            <Panel eyebrow="Agenda" title="Próximas sessões">
              <div className="k-list">
                {sessions.map((s) => {
                  const sys = systemFromSlug(s.system.slug);
                  if (!sys || !s.nextSessionAt) return null;
                  return (
                    <Link key={s.id} href={SYSTEM_COPY[sys].mesaHref(s.id)} className="k-list__item ds-mesa" style={systemVars(sys)}>
                      <span className="ds-mesa__name">{s.name}</span>
                      <Badge tone="gold" icon={<CalendarClock />}>{SESSION_FORMAT.format(s.nextSessionAt)}</Badge>
                    </Link>
                  );
                })}
              </div>
            </Panel>
          )}

          <Panel eyebrow="Ferramentas" title="Para qualquer mesa">
            <div className="k-stack ds-gap-sm">
              <ButtonLink href="/dashboard/mapa" variant="secondary" block icon={<MapIcon />}>Mapa tático</ButtonLink>
              <ButtonLink href="/dashboard/ia" variant="secondary" block icon={<Sparkles />}>Oráculo: ideias e aventuras com IA</ButtonLink>
            </div>
          </Panel>
        </div>
      </div>

      <DiceTrayLazy />
    </Page>
  );
}
