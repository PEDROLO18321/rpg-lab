import { notFound } from "next/navigation";
import { requireFeature } from "@/lib/access/viewer";
import { Page, PageHead } from "@/components/kit";
import { TableClient } from "@/components/map/TableClient";
import { FanFooterFor } from "@/components/ui/FanNotices";
import { getTable } from "@/lib/map/service";
import "@/components/map/map.css";

export const metadata = { title: "Mapa tático · Ficha Forge" };

export default async function MesaPage({ params }: { params: Promise<{ mesa: string }> }) {
  const viewer = await requireFeature("mapa");
  const table = await getTable((await params).mesa, viewer.id, viewer.allowed);
  if (!table) notFound();

  return (
    <Page width="wide">
      <PageHead eyebrow="Mapa tático" title={table.name} />
      <TableClient key={table.id} table={table} />
      <FanFooterFor system={table.system} compact />
    </Page>
  );
}
