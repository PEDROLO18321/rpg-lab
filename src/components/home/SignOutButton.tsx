"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/kit";

export function SignOutButton() {
  return <Button variant="ghost" size="sm" icon={<LogOut />} onClick={() => signOut({ callbackUrl: "/" })}>Sair</Button>;
}
