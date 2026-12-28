"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/kit";
import { useT } from "@/lib/i18n/client";

export function SignOutButton() {
  const t = useT();
  return <Button variant="ghost" size="sm" icon={<LogOut />} onClick={() => signOut({ callbackUrl: "/" })}>{t({ pt: "Sair", en: "Sign out", es: "Cerrar sesión", zh: "退出登录" })}</Button>;
}
