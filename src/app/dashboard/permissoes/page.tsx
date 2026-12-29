import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Page, PageHead, Panel } from "@/components/kit";
import { allowedFeatures, MASTER_LOGIN } from "@/lib/access/features";
import { getViewer } from "@/lib/access/viewer";
import { hasNoLimit } from "@/lib/access/quota";
import { openReports } from "@/lib/friends/report";
import { UserList } from "./UserList";
import { ReportList } from "./ReportList";

export const metadata = { title: "Permissões · Ficha Forge" };

const WHEN = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

/** Usuários por busca; acima disso, a tela pede uma busca mais específica. */
const MAX = 50;

export default async function PermissoesPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.isMaster) notFound();

  const { q } = await searchParams;
  const query = (typeof q === "string" ? q : "").trim().slice(0, 100);
  const match = { contains: query, mode: "insensitive" as const };
  const where = { email: { not: MASTER_LOGIN }, ...(query && { OR: [{ name: match }, { email: match }] }) };
  const [total, users, errors, reports] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, select: { id: true, name: true, email: true, permissions: true, extraSlots: true }, orderBy: [{ name: "asc" }, { email: "asc" }], take: MAX }),
    prisma.errorLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    openReports(),
  ]);

  return (
    <Page width="narrow">
      <PageHead title="Permissões" lead="Escolha o que cada pessoa pode usar e quantos personagens ela pode ter. A mudança vale na hora, sem a pessoa precisar sair e entrar." />
      <UserList
        query={query}
        total={total}
        users={users.map((u) => ({ id: u.id, name: u.name?.trim() || u.email, email: u.email, allowed: allowedFeatures(u), extraSlots: u.extraSlots, unlimited: hasNoLimit(u) }))}
      />
      <Panel title="Denúncias" eyebrow={reports.length ? `${reports.length} abertas` : "Amigos e chat"}>
        <ReportList reports={reports} />
      </Panel>
      <Panel title="Erros do site" eyebrow="Últimos 30">
        {errors.length === 0 ? (
          <p className="k-text">Nenhum erro registrado.</p>
        ) : (
          <ul className="pm-errors">
            {errors.map((e) => (
              <li key={e.id} className="pm-error">
                <b>{e.message}</b>
                {WHEN.format(e.createdAt)} · {[e.method, e.path, e.kind].filter(Boolean).join(" · ")}{e.digest && ` · ${e.digest}`}
                {e.stack && <details><summary>Detalhes</summary><pre>{e.stack}</pre></details>}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </Page>
  );
}
