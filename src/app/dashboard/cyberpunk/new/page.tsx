import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NewCharacterEntry } from "./NewCharacterEntry";
import { QuotaGate } from "@/components/dashboard/QuotaGate";

export default async function NewEdgerunnerPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const system = await prisma.system.findUnique({ where: { slug: "cyberpunk" } });
  if (!system) redirect("/dashboard/cyberpunk");

  return <QuotaGate system="cyberpunk"><NewCharacterEntry /></QuotaGate>;
}
