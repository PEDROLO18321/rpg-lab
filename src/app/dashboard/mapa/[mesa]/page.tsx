import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Page, PageHead } from "@/components/kit";
import { TableClient } from "@/components/map/TableClient";
import { FanFooterFor } from "@/components/ui/FanNotices";
import { getTable } from "@/lib/map/service";
import "@/components/map/map.css";

export const metadata = { title: "Mapa tático · RPG Lab" };

export default async function MesaPage({ params }: { params: Promise<{ mesa: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const table = await getTable((await params).mesa, session.user.id);
  if (!table) notFound();

  return (
    <Page width="wide">
      <PageHead eyebrow="Mapa tático" title={table.name} />
      <TableClient key={table.id} table={table} />
      <FanFooterFor system={table.system} compact />
    </Page>
  );
}
