import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemRoster } from "@/components/dashboard/SystemPages";

export default async function OrdemJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemRoster system="ordem" userId={session.user.id} />;
}
