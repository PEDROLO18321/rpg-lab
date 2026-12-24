import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const metadata = { title: "Esqueci minha senha · RPG Lab" };

// Quem já entrou não vê a tela de entrada de novo: vai direto ao início.
export default async function Layout({ children }: { children: ReactNode }) {
  if ((await auth())?.user?.id) redirect("/");
  return children;
}
