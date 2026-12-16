import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/access/viewer";
import { AppShell } from "@/components/shell/AppShell";

// Toda a área logada mora dentro da casca (barra lateral + trilha). As páginas
// não desenham navegação própria: só o conteúdo.
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return <AppShell userName={viewer.name ?? viewer.email} allowed={viewer.allowed} isMaster={viewer.isMaster}>{children}</AppShell>;
}
