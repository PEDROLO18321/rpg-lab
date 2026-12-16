import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemBase } from "@/components/dashboard/SystemPages";

export default async function Dnd5BasePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemBase system="dnd5" userId={session.user.id} />;
}
