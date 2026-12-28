import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Page, PageHead } from "@/components/kit";
import { allowedFeatures, MASTER_LOGIN } from "@/lib/access/features";
import { getViewer } from "@/lib/access/viewer";
import { UserList } from "./UserList";

export const metadata = { title: "Permissões · Ficha Forge" };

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
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, select: { id: true, name: true, email: true, permissions: true }, orderBy: [{ name: "asc" }, { email: "asc" }], take: MAX }),
  ]);

  return (
    <Page width="narrow">
      <PageHead title="Permissões" lead="Escolha o que cada pessoa pode usar. A mudança vale na hora, sem a pessoa precisar sair e entrar." />
      <UserList
        query={query}
        total={total}
        users={users.map((u) => ({ id: u.id, name: u.name?.trim() || u.email, email: u.email, allowed: allowedFeatures(u) }))}
      />
    </Page>
  );
}
