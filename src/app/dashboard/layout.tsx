import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AppShell } from "@/components/shell/AppShell";

// Toda a área logada mora dentro da casca (barra lateral + trilha). As páginas
// não desenham navegação própria: só o conteúdo.
export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userName = session.user.name ?? session.user.email ?? "Aventureiro";
  return <AppShell userName={userName}>{children}</AppShell>;
}
