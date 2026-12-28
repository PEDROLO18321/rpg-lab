import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { safeRedirect } from "@/lib/safeRedirect";
import { LoginClient } from "./LoginClient";

// Quem já entrou não vê a tela de entrada de novo: vai para onde ia
// (callbackUrl, só caminhos do próprio site) ou para o início.
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string | string[] }> }) {
  if ((await auth())?.user?.id) redirect(safeRedirect((await searchParams).callbackUrl));
  return <LoginClient />;
}
