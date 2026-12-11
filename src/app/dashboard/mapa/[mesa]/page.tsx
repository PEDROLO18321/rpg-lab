import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { TableClient } from "@/components/map/TableClient";
import { FanFooterFor } from "@/components/ui/FanNotices";
import { PLAY_THEME } from "@/components/play/theme";
import { getTable } from "@/lib/map/service";

export const metadata = { title: "Mapa · RPG Lab" };

export default async function MesaPage({ params }: { params: Promise<{ mesa: string }> }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const table = await getTable((await params).mesa, session.user.id);
  if (!table) notFound();

  return (
    <div className="mapa-page">
      <DashboardNav
        userName={session.user.name ?? session.user.email ?? "Usuário"}
        systemName={table.name} systemHref="/dashboard/mapa" backLabel="Mapas"
        accentColor={table.system ? PLAY_THEME[table.system].accent : undefined}
      />
      <TableClient key={table.id} table={table} />
      <FanFooterFor system={table.system} compact />
    </div>
  );
}
