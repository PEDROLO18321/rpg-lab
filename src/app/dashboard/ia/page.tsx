import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { IaClient } from "./IaClient";

export const metadata = { title: "Oráculo · RPG Lab" };

export default async function IaPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <IaClient />;
}
