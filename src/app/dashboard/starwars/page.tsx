import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SystemBase } from "@/components/dashboard/SystemPages";

export default async function StarWarsBasePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <SystemBase system="starwars" userId={session.user.id} />;
}
