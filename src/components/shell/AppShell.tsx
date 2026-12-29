"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ArrowLeft, ChevronDown, ChevronRight, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { SYSTEM_COPY } from "@/components/dashboard/systemCopy";
import { Button, ButtonLink, IconButton } from "@/components/kit";
import { ChatDock } from "@/components/chat/ChatDock";
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";
import { BrandLink } from "@/components/ui/BrandMark";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { useScrolled } from "@/components/ui/useScrolled";
import type { Feature } from "@/lib/access/features";
import "./shell.css";

// Casca de toda a área logada (/dashboard/**):
//  - barra do topo igual à do início: marca, seções, menu dos sistemas e conta, só
//    com o que a conta pode usar ("Permissões" aparece para a conta principal);
//  - gaveta no celular com os mesmos destinos;
//  - trilha (de onde vim / onde estou) logo abaixo, derivada da URL;
//  - modo foco nos assistentes de criação (/new): sem navegação, só a saída.
// Dentro de /dashboard/<sistema>/**, a subárvore inteira ganha a cor do sistema.

const SYSTEMS = new Set<string>(ALL_SYSTEMS);

const SEGMENT_LABEL: Record<string, string> = {
  jogador: "Personagens",
  mestre: "Mesas",
  new: "Forja",
  campanha: "Mesa",
  operacao: "Mesa",
  cenario: "Mesa",
  link: "Mesa compartilhada",
  mapa: "Mapa tático",
  ia: "Oráculo",
  permissoes: "Permissões",
  conta: "Minha conta",
  amigos: "Meu perfil",
  perfil: "Perfil",
};

const SECTIONS = [
  { href: "/", label: "Início" },
  { href: "/dashboard", label: "Salão" },
];
const TOOLS: { href: string; label: string; feature?: Feature }[] = [
  { href: "/dashboard/mapa", label: "Mapa tático", feature: "mapa" },
  { href: "/dashboard/ia", label: "Oráculo", feature: "oraculo" },
  { href: "/planos", label: "Planos" },
];

interface Crumb { label: string; href: string }

function crumbsFor(pathname: string, allowed: Feature[]): Crumb[] {
  const parts = pathname.split("/").filter(Boolean); // ["dashboard", ...]
  const out: Crumb[] = [{ label: "Salão", href: "/dashboard" }];
  let href = "/dashboard";
  for (let i = 1; i < parts.length; i++) {
    const p = parts[i];
    href += `/${p}`;
    // Sistema fechado para a conta: nem o nome aparece.
    if (SYSTEMS.has(p) && !allowed.includes(p as PlaySystem)) return out;
    if (SYSTEMS.has(p)) out.push({ label: SYSTEM_NAME[p as PlaySystem], href });
    else if (SEGMENT_LABEL[p]) {
      // "campanha" sozinho não é página; o id seguinte é.
      if (p === "campanha" || p === "operacao" || p === "cenario" || p === "link" || p === "perfil") continue;
      out.push({ label: SEGMENT_LABEL[p], href });
    } else {
      const prev = parts[i - 1];
      const isSheet = SYSTEMS.has(prev);
      const label = isSheet ? "Ficha"
        : prev === "perfil" ? SEGMENT_LABEL.perfil
        : prev === "link" ? (parts[i - 2] === "amigos" ? "Convite de amizade" : SEGMENT_LABEL.link)
        : "Mesa";
      out.push({ label, href });
    }
  }
  return out;
}

export function AppShell({ userName, allowed, isMaster, children }: { userName: string; allowed: Feature[]; isMaster: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [systemsOpen, setSystemsOpen] = useState(false);
  const systemsRef = useRef<HTMLDivElement>(null);
  const scrolled = useScrolled(8);

  const sys = pathname.split("/")[2];
  const system = SYSTEMS.has(sys) && allowed.includes(sys as PlaySystem) ? (sys as PlaySystem) : null;
  const focus = /\/new(\/|$)/.test(pathname);
  const crumbs = crumbsFor(pathname, allowed);

  // Fecha a gaveta e o menu ao navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false); setSystemsOpen(false); }

  useEffect(() => {
    if (!open && !systemsOpen) return;
    const close = () => { setOpen(false); setSystemsOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onDown = (e: PointerEvent) => { if (!systemsRef.current?.contains(e.target as Node)) setSystemsOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open, systemsOpen]);

  const themed = (system ? systemVars(system) : {}) as CSSProperties;

  if (focus) {
    const back = crumbs[crumbs.length - 2] ?? crumbs[0];
    return (
      <div className="sh sh--focus" style={themed}>
        <header className="sh-top sh-top--focus" data-scrolled={scrolled || undefined}>
          <Link href={back.href} className="sh-exit"><ArrowLeft aria-hidden />Sair da forja</Link>
          <span className="sh-focus-title">{system ? SYSTEM_NAME[system] : "Forja"}</span>
          <span className="sh-focus-spacer" />
        </header>
        <main id="conteudo" className="sh-main">{children}</main>
      </div>
    );
  }

  const isHere = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href) && href !== "/");
  const link = ({ href, label }: { href: string; label: string }) => (
    <Link key={href} href={href} className="sh-link" aria-current={isHere(href) ? "page" : undefined}>{label}</Link>
  );
  const tools = TOOLS.filter((t) => !t.feature || allowed.includes(t.feature));
  const systemLinks = ALL_SYSTEMS.filter((s) => allowed.includes(s)).map((s) => (
    <Link key={s} href={`/dashboard/${s}`} className="sh-sys" aria-current={s === system ? "page" : undefined} style={systemVars(s)}>
      <Image src={SYSTEM_ART[s]} alt="" width={80} height={80} />
      <span><b>{SYSTEM_NAME[s]}</b><small>{SYSTEM_COPY[s].edition}</small></span>
    </Link>
  ));
  const leave = () => signOut({ callbackUrl: "/" });

  return (
    <div className="sh" style={themed}>
      <header className="sh-top" data-scrolled={scrolled || undefined}>
        <div className="sh-top__in">
          <BrandLink size={30} />
          <nav className="sh-nav" aria-label="Navegação principal">
            {SECTIONS.map(link)}
            {systemLinks.length > 0 && (
              <div ref={systemsRef} className="sh-systems">
                <button type="button" className="sh-link" aria-expanded={systemsOpen} aria-current={system ? "page" : undefined} onClick={() => setSystemsOpen((o) => !o)}>
                  Sistemas<ChevronDown aria-hidden />
                </button>
                {systemsOpen && <div className="sh-systems__panel">{systemLinks}</div>}
              </div>
            )}
            {tools.map(link)}
          </nav>
          <div className="sh-user">
            <Link href="/dashboard/amigos" className="sh-user__name" title="Meu perfil e amigos" aria-current={pathname === "/dashboard/amigos" ? "page" : undefined}>{userName}</Link>
            {isMaster && <ButtonLink href="/dashboard/permissoes" variant="ghost" size="sm" className="sh-user__out" icon={<ShieldCheck />}>Permissões</ButtonLink>}
            <Button variant="ghost" size="sm" className="sh-user__out" icon={<LogOut />} onClick={leave}>Sair</Button>
            <IconButton label="Abrir menu" className="sh-burger" aria-expanded={open} onClick={() => setOpen(true)}><Menu /></IconButton>
          </div>
        </div>
      </header>

      <div className={`sh-drawer${open ? " is-open" : ""}`} aria-hidden={!open}>
        <div className="sh-drawer__veil" role="presentation" onClick={() => setOpen(false)} />
        <div className="sh-drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
          <IconButton label="Fechar menu" className="sh-drawer__close" onClick={() => setOpen(false)}><X /></IconButton>
          {open && (
            <>
              {SECTIONS.map(link)}
              {tools.map(link)}
              {link({ href: "/dashboard/amigos", label: "Meu perfil e amigos" })}
              {link({ href: "/dashboard/conta", label: "Minha conta" })}
              {isMaster && link({ href: "/dashboard/permissoes", label: "Permissões" })}
              {systemLinks.length > 0 && <span className="sh-drawer__label">Sistemas</span>}
              {systemLinks}
              <div className="sh-drawer__out"><Button variant="secondary" block icon={<LogOut />} onClick={leave}>Sair da conta</Button></div>
            </>
          )}
        </div>
      </div>

      {crumbs.length > 1 && (
        <ol className="sh-crumbs" aria-label="Você está em">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={c.href} className={last ? "is-current" : undefined}>
                {i > 0 && <ChevronRight aria-hidden className="sh-crumbs__sep" />}
                {last ? <span aria-current="page">{c.label}</span> : <Link href={c.href}>{c.label}</Link>}
              </li>
            );
          })}
        </ol>
      )}
      <main id="conteudo" className="sh-main">{children}</main>
      <ChatDock />
    </div>
  );
}
