import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemBase } from "@/components/dashboard/SystemPages";

export default async function DndBasePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemBase system="dnd" userId={session.user.id} />;
}
