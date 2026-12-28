import Image from "next/image";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getViewer } from "@/lib/access/viewer";
import { prisma } from "@/lib/prisma";
import { Page, PageHead } from "@/components/kit";
import { ALL_SYSTEMS } from "@/components/play/theme";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import { DiceTrayLazy } from "@/components/dashboard/DiceTrayLazy";
import { Roster } from "@/components/dashboard/Roster";
import { Section } from "@/components/dashboard/Section";
import { loadCharacterSummaries } from "@/components/dashboard/characterSummaries";
import { SYSTEM_COPY, systemFromSlug } from "@/components/dashboard/systemCopy";
import { ToolLinks } from "@/components/dashboard/ToolLinks";
import "@/components/dashboard/dash.css";

// Salão: o painel completo da conta. Os sistemas liberados no alto, todos os
// personagens com busca e filtro, e as mesas ao lado.

const SESSION_FORMAT = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

export default async function SalaoPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const systems = ALL_SYSTEMS.filter(viewer.can);

  const [characters, campaigns] = await Promise.all([
    loadCharacterSummaries(viewer.id, systems),
    prisma.campaign.findMany({
      where: { ownerId: viewer.id },
      select: { id: true, name: true, nextSessionAt: true, system: { select: { slug: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const now = new Date();
  const mesas = campaigns.flatMap((c) => {
    const system = systemFromSlug(c.system.slug);
    return system && viewer.can(system) ? [{ id: c.id, name: c.name, system, next: c.nextSessionAt && c.nextSessionAt >= now ? c.nextSessionAt : null }] : [];
  });
  // Primeiro as mesas com sessão marcada, da mais próxima para a mais distante.
  mesas.sort((a, b) => (a.next?.getTime() ?? Infinity) - (b.next?.getTime() ?? Infinity) || 0);

  const countOf = (id: string) => {
    const n = characters.filter((c) => c.system === id).length;
    const m = mesas.filter((x) => x.system === id).length;
    return [n > 0 && `${n} ${n === 1 ? "ficha" : "fichas"}`, m > 0 && `${m} ${m === 1 ? "mesa" : "mesas"}`].filter(Boolean).join(", ") || "Começar";
  };

  return (
    <Page>
      <PageHead title="Salão" lead="Todas as suas fichas e mesas num lugar só." actions={<DiceTrayLazy />} />

      <nav className="ds-shelf" aria-label="Sistemas">
        {systems.map((id) => (
          <Link key={id} href={`/dashboard/${id}`} className={id === "dnd5" ? "ds-book ds-book--full" : "ds-book"}>
            <Image src={SYSTEM_ART[id]} alt="" fill sizes="(max-width: 960px) 33vw, 360px" />
            {id === "dnd5" && <em>Completo</em>}
            <span><b>{SYSTEM_NAME[id]}</b><small>{countOf(id)}</small></span>
          </Link>
        ))}
      </nav>

      <div className="ds-cols">
        <Section title="Personagens">
          {characters.length === 0
            ? <p className="k-text">{systems.length > 0 ? "Nenhuma ficha ainda. Escolha um sistema acima para montar o primeiro personagem." : "Nenhum sistema está liberado para a sua conta."}</p>
            : <Roster items={characters} noun="personagem" nounPlural="personagens" />}
        </Section>

        <div className="ds-side">
          <Section title="Mesas">
            {mesas.length === 0 ? (
              <p className="k-text">Você ainda não conduz nenhuma mesa. Elas são abertas dentro de cada sistema.</p>
            ) : (
              <ul className="ds-lines">
                {mesas.map((m) => (
                  <li key={m.id}>
                    <Link href={SYSTEM_COPY[m.system].mesaHref(m.id)}>
                      <span><b>{m.name}</b><small>{SYSTEM_NAME[m.system]}{m.next && `, ${SESSION_FORMAT.format(m.next)}`}</small></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <ToolLinks allowed={viewer.allowed} />
        </div>
      </div>
    </Page>
  );
}
