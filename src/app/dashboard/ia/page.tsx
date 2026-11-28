import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { IaClient } from "./IaClient";

export const metadata = { title: "Mestre IA · RPG Lab" };

export default async function IaPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div style={{ minHeight: "100vh", background: "transparent" }}>
      <DashboardNav
        userName={session.user.name ?? session.user.email ?? "Usuário"}
        systemName="Mestre IA"
        systemHref="/dashboard"
        backLabel="Sistemas"
      />
      <IaClient />
    </div>
  );
}
