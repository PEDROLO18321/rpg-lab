import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t({ pt: "Esqueci minha senha · Ficha Forge", en: "Forgot your password? · Ficha Forge", es: "¿Olvidaste tu contraseña? · Ficha Forge", zh: "忘记密码？ · Ficha Forge" }) };
}

// Quem já entrou não vê a tela de entrada de novo: vai direto ao início.
export default async function Layout({ children }: { children: ReactNode }) {
  if ((await auth())?.user?.id) redirect("/");
  return children;
}
