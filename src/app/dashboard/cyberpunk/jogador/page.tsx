import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemRoster } from "@/components/dashboard/SystemPages";

export default async function CyberpunkJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemRoster system="cyberpunk" userId={session.user.id} />;
}
