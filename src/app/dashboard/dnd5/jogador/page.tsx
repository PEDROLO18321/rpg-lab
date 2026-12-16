import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemRoster } from "@/components/dashboard/SystemPages";

export default async function Dnd5JogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemRoster system="dnd5" userId={session.user.id} />;
}
