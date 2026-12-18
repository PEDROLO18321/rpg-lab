import Image from "next/image";
import Link from "next/link";
import { BookOpen, Crown, Plus, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireFeature } from "@/lib/access/viewer";
import { ButtonLink, Empty, Page, PageHead } from "@/components/kit";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import type { PlaySystem } from "@/components/play/theme";
import { OrdemSeal } from "@/components/ui/FanNotices";
import { CharacterTile } from "./CharacterTile";
import { Roster } from "./Roster";
import { Section } from "./Section";
import { loadCharacterSummaries } from "./characterSummaries";
import { SYSTEM_COPY } from "./systemCopy";
import { ToolLinks } from "./ToolLinks";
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
  const viewer = await requireFeature(system);
  const [characters, mesas] = await Promise.all([
    loadCharacterSummaries(userId, [system]),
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
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="(max-width: 1180px) 100vw, 1180px" className="ds-hero__img" style={system === "ordem" ? { objectPosition: "center 62%" } : undefined} />
        {system === "ordem" && <OrdemSeal />}
        <div className="ds-hero__body">
          <small>{copy.edition}</small>
          <h1>{SYSTEM_NAME[system]}</h1>
          <p>{copy.pitch}</p>
          <div className="k-row">
            <ButtonLink href={createHref} variant="primary" size="lg" icon={<Plus />}>{copy.create}</ButtonLink>
            <ButtonLink href={copy.guideHref} variant="secondary" size="lg" icon={<BookOpen />}>Guia do sistema</ButtonLink>
          </div>
        </div>
      </section>

      <div className="ds-cols">
        <Section
          title={`Seus ${copy.nounPlural}`}
          action={characters.length > 0 && (
            <ButtonLink href={`/dashboard/${system}/jogador`} variant="ghost" size="sm">
              {characters.length > featured.length ? `Ver todos (${characters.length})` : "Abrir lista"}
            </ButtonLink>
          )}
        >
          {characters.length === 0 ? (
            <Empty
              icon={<Sparkles />}
              title={`Seu primeiro ${copy.noun} começa aqui`}
              action={<ButtonLink href={createHref} variant="primary" size="lg" icon={<Plus />}>{copy.create}</ButtonLink>}
            >
              A Forja guia você passo a passo, gera um {copy.noun} pronto ou importa uma ficha exportada.
            </Empty>
          ) : (
            <div className="k-grid ds-min-250">
              {featured.map((c) => <CharacterTile key={c.id} c={c} />)}
              <Link href={createHref} className="ds-newtile">
                <span className="ds-newtile__plus"><Plus aria-hidden /></span>
                {copy.create}
              </Link>
            </div>
          )}
        </Section>

        <div className="ds-side">
          <Section title={`Mesas como ${copy.master}`}>
            {mesas.length === 0 ? (
              <p className="k-text">Você ainda não conduz nenhuma Mesa. Abra uma para guardar NPCs, pistas, combates e a agenda das sessões.</p>
            ) : (
              <ul className="ds-lines">
                {mesas.map((m) => (
                  <li key={m.id}>
                    <Link href={copy.mesaHref(m.id)}>
                      <span><b>{m.name}</b><small>{m.nextSessionAt && isFuture(m.nextSessionAt) ? SESSION_FORMAT.format(m.nextSessionAt) : "Sem sessão marcada"}</small></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <ButtonLink href={`/dashboard/${system}/mestre`} variant="secondary" block icon={<Crown />}>
              {mesas.length ? "Todas as Mesas" : "Abrir uma Mesa"}
            </ButtonLink>
          </Section>

          <ToolLinks allowed={viewer.allowed} />
        </div>
      </div>
    </Page>
  );
}

export async function SystemRoster({ system, userId }: { system: PlaySystem; userId: string }) {
  const copy = SYSTEM_COPY[system];
  await requireFeature(system);
  const characters = await loadCharacterSummaries(userId, [system]);
  const createHref = `/dashboard/${system}/new`;

  return (
    <Page>
      <PageHead
        title={`Seus ${copy.nounPlural}`}
        lead={characters.length > 0
          ? `Toque numa ficha para jogar. Duplique para testar uma variação ou exclua o que não usa mais.`
          : `Aqui ficam todos os seus ${copy.nounPlural} de ${SYSTEM_NAME[system]}.`}
        actions={characters.length > 0 ? <ButtonLink href={createHref} variant="primary" size="lg" icon={<Plus />}>{copy.create}</ButtonLink> : undefined}
      />
      <Roster items={characters} create={{ href: createHref, label: copy.create }} noun={copy.noun} nounPlural={copy.nounPlural} />
    </Page>
  );
}
