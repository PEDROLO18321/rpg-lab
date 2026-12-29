// Destino do link do Mapa. O login é exigido antes de chegar aqui; daí a mesa
// abre com o acesso do link, sem nada da campanha do mestre além das peças.
import { redirect } from "next/navigation";
import { Link2Off } from "lucide-react";
import { requireFeature } from "@/lib/access/viewer";
import { Empty, Page, PageHead } from "@/components/kit";
import { TableClient } from "@/components/map/TableClient";
import { FanFooterFor } from "@/components/ui/FanNotices";
import { sharedTable } from "@/lib/map/share";
import "@/components/map/map.css";

export const metadata = { title: "Mesa compartilhada · Ficha Forge" };

export default async function SharedMapPage({ params }: { params: Promise<{ token: string }> }) {
  const viewer = await requireFeature("mapa");
  const { token } = await params;
  const table = await sharedTable(token, viewer.id, viewer.allowed);
  if (table?.ownerId === viewer.id) redirect(`/dashboard/mapa/${table.id}`);

  if (!table) {
    return (
      <Page>
        <PageHead eyebrow="Mapa tático" title="Este link não abre mais" />
        <Empty icon={<Link2Off />} title="Link desligado ou trocado">
          Quem compartilhou pode ter desligado ou trocado o link. Peça um novo ao mestre da mesa.
        </Empty>
      </Page>
    );
  }

  return (
    <Page width="wide">
      <PageHead eyebrow={`Mapa tático · mesa de ${table.ownerName}`} title={table.name} />
      <TableClient
        key={table.token} table={table}
        guest={{ role: table.role, token: table.token, scope: table.scope, ownerName: table.ownerName }}
      />
      <FanFooterFor system={table.system} compact />
    </Page>
  );
}
