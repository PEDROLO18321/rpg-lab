"use client";

// Nome da conta no topo do início: abre um menu curto com o perfil, as
// amizades e a saída da conta.
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ChevronDown, LogOut, UserRound, Users } from "lucide-react";
import { useT } from "@/lib/i18n/client";

export function UserMenu({ userId, name }: { userId: string; name: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={box} className="um">
      <button type="button" className="um__name" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)}>
        <span>{name}</span><ChevronDown aria-hidden />
      </button>
      {open && (
        <div id={menuId} className="um__menu">
          <Link href={`/dashboard/perfil/${userId}`} className="um__item"><UserRound aria-hidden />{t({ pt: "Ver perfil", en: "View profile", es: "Ver perfil", zh: "查看资料" })}</Link>
          <Link href="/dashboard/amigos" className="um__item"><Users aria-hidden />{t({ pt: "Amizades", en: "Friends", es: "Amistades", zh: "好友" })}</Link>
          <button type="button" className="um__item um__item--out" onClick={() => signOut({ callbackUrl: "/" })}>
            <LogOut aria-hidden />{t({ pt: "Sair da conta", en: "Sign out", es: "Cerrar sesión", zh: "退出登录" })}
          </button>
        </div>
      )}
    </div>
  );
}
