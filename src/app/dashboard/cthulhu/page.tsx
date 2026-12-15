import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemBase } from "@/components/dashboard/SystemPages";

export default async function CthulhuBasePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemBase system="cthulhu" userId={session.user.id} />;
}
