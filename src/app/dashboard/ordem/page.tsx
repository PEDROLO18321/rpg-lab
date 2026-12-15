import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemBase } from "@/components/dashboard/SystemPages";

export default async function OrdemBasePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemBase system="ordem" userId={session.user.id} />;
}
