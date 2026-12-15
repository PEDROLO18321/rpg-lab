import Image from "next/image";
import Link from "next/link";
import { BookOpen, Crown, Map as MapIcon, Plus, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, ButtonLink, Empty, Page, PageHead, Panel } from "@/components/kit";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import type { PlaySystem } from "@/components/play/theme";
import { CharacterTile } from "./CharacterTile";
import { Roster } from "./Roster";
import { loadCharacterSummaries } from "./characterSummaries";
import { SYSTEM_COPY } from "./systemCopy";
import "./dash.css";

// As duas telas por sistema que antes eram "Jogador ou Mestre" e uma lista:
//  - SystemBase  (/dashboard/<sistema>): seus personagens e suas Mesas num lugar só;
//  - SystemRoster (/dashboard/<sistema>/jogador): a lista completa, com busca.
// Server Components: a página só confere a sessão e passa o userId.

const SESSION_FORMAT = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

// Fora do componente: a regra de pureza do React barra Date.now() no render.
const isFuture = (d: Date) => d.getTime() > Date.now();

export async function SystemBase({ system, userId }: { system: PlaySystem; userId: string }) {
  const copy = SYSTEM_COPY[system];
  const [characters, mesas] = await Promise.all([
    loadCharacterSummaries(userId, { system }),
    prisma.campaign.findMany({
      where: { ownerId: userId, system: { slug: copy.slug } },
      select: { id: true, name: true, nextSessionAt: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);
  const createHref = `/dashboard/${system}/new`;
  const featured = characters.slice(0, 5);

  return (
    <Page>
      <section className="ds-hero">
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="(max-width: 1180px) 100vw, 1180px" className="ds-hero__img" />
        <div className="ds-hero__shade" aria-hidden />
        <div className="ds-hero__body">
          <PageHead
            eyebrow={copy.edition}
            title={SYSTEM_NAME[system]}
            lead={copy.pitch}
            actions={
              <>
                <ButtonLink href={createHref} size="lg" icon={<Plus />}>{copy.create}</ButtonLink>
                <ButtonLink href={`/system/${system}`} variant="secondary" size="lg" icon={<BookOpen />}>Guia do sistema</ButtonLink>
              </>
            }
          />
        </div>
      </section>

      <div className="k-split ds-aside-360">
        <Panel
          eyebrow="Personagens"
          title={`Seus ${copy.nounPlural}`}
          actions={characters.length > featured.length ? (
            <ButtonLink href={`/dashboard/${system}/jogador`} variant="ghost" size="sm">Ver todos ({characters.length})</ButtonLink>
          ) : characters.length > 0 ? (
            <ButtonLink href={`/dashboard/${system}/jogador`} variant="ghost" size="sm">Abrir lista</ButtonLink>
          ) : undefined}
        >
          {characters.length === 0 ? (
            <Empty
              icon={<Sparkles />}
              title={`Seu primeiro ${copy.noun} começa aqui`}
              action={<ButtonLink href={createHref} size="lg" icon={<Plus />}>{copy.create}</ButtonLink>}
            >
              A Forja guia você passo a passo, gera um {copy.noun} pronto ou importa uma ficha exportada.
            </Empty>
          ) : (
            <div className="k-grid k-stagger ds-min-250">
              {featured.map((c, i) => (
                <div key={c.id} style={{ ["--i" as string]: i }}><CharacterTile c={c} /></div>
              ))}
              <Link href={createHref} className="ds-newtile" style={{ ["--i" as string]: featured.length }}>
                <span className="ds-newtile__plus"><Plus aria-hidden /></span>
                {copy.create}
              </Link>
            </div>
          )}
        </Panel>

        <div className="k-stack">
          <Panel tone="glow" eyebrow={`Como ${copy.master}`} title="Mesas">
            <div className="k-stack">
              {mesas.length === 0 ? (
                <p className="k-text">Você ainda não conduz nenhuma Mesa. Abra uma para guardar NPCs, pistas, combates e a agenda das sessões.</p>
              ) : (
                <div className="k-list">
                  {mesas.map((m) => (
                    <Link key={m.id} href={copy.mesaHref(m.id)} className="k-list__item ds-mesa">
                      <span className="ds-mesa__name">{m.name}</span>
                      {m.nextSessionAt && isFuture(m.nextSessionAt) && (
                        <Badge tone="gold">{SESSION_FORMAT.format(m.nextSessionAt)}</Badge>
                      )}
                    </Link>
                  ))}
                </div>
              )}
              <ButtonLink href={`/dashboard/${system}/mestre`} variant={mesas.length ? "secondary" : "primary"} block icon={<Crown />}>
                {mesas.length ? "Todas as Mesas" : "Abrir uma Mesa"}
              </ButtonLink>
            </div>
          </Panel>

          <Panel title="Fora da ficha" eyebrow="Ferramentas">
            <div className="k-stack">
              <ButtonLink href="/dashboard/mapa" variant="ghost" block icon={<MapIcon />}>Mapa tático</ButtonLink>
              <ButtonLink href="/dashboard/ia" variant="ghost" block icon={<Sparkles />}>Oráculo</ButtonLink>
            </div>
          </Panel>
        </div>
      </div>
    </Page>
  );
}

export async function SystemRoster({ system, userId }: { system: PlaySystem; userId: string }) {
  const copy = SYSTEM_COPY[system];
  const characters = await loadCharacterSummaries(userId, { system });
  const createHref = `/dashboard/${system}/new`;

  return (
    <Page>
      <PageHead
        eyebrow={SYSTEM_NAME[system]}
        title={`Seus ${copy.nounPlural}`}
        lead={characters.length > 0
          ? `Toque numa ficha para jogar. Duplique para testar uma variação ou exclua o que não usa mais.`
          : `Aqui ficam todos os seus ${copy.nounPlural} de ${SYSTEM_NAME[system]}.`}
        actions={characters.length > 0 ? <ButtonLink href={createHref} icon={<Plus />}>{copy.create}</ButtonLink> : undefined}
      />
      <Roster items={characters} createHref={createHref} createLabel={copy.create} noun={copy.noun} nounPlural={copy.nounPlural} />
    </Page>
  );
}
