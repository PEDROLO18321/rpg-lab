"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Home, Map, Sparkles, LogOut, Menu, X, ChevronRight, Gem, ArrowLeft } from "lucide-react";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { BrandMark } from "@/components/ui/BrandMark";
import { systemVars } from "@/components/ui/systemTheme";
import "./shell.css";

// Casca de toda a área logada (/dashboard/**):
//  - barra lateral fixa no desktop ("Nexo"): Salão, os seis sistemas, ferramentas e conta;
//  - gaveta no celular, aberta pelo botão da barra superior;
//  - barra superior com trilha (de onde vim / onde estou), derivada da URL;
//  - modo foco nos assistentes de criação (/new): sem barra lateral, só a saída.
// Dentro de /dashboard/<sistema>/**, a subárvore inteira ganha a cor do sistema.

const SYSTEMS = new Set<string>(SYSTEM_ORDER);

const SEGMENT_LABEL: Record<string, string> = {
  jogador: "Personagens",
  mestre: "Mesas",
  new: "Forja",
  campanha: "Mesa",
  operacao: "Mesa",
  cenario: "Mesa",
  mapa: "Mapa tático",
  ia: "Oráculo",
};

interface Crumb { label: string; href: string }

function crumbsFor(pathname: string): Crumb[] {
  const parts = pathname.split("/").filter(Boolean); // ["dashboard", ...]
  const out: Crumb[] = [{ label: "Salão", href: "/dashboard" }];
  let href = "/dashboard";
  for (let i = 1; i < parts.length; i++) {
    const p = parts[i];
    href += `/${p}`;
    if (SYSTEMS.has(p)) out.push({ label: SYSTEM_NAME[p as PlaySystem], href });
    else if (SEGMENT_LABEL[p]) {
      // "campanha" sozinho não é página; o id seguinte é.
      if (p === "campanha" || p === "operacao" || p === "cenario") continue;
      out.push({ label: SEGMENT_LABEL[p], href });
    } else {
      const prev = parts[i - 1];
      const isSheet = SYSTEMS.has(prev);
      out.push({ label: isSheet ? "Ficha" : "Mesa", href });
    }
  }
  return out;
}

export function AppShell({ userName, children }: { userName: string; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const sys = pathname.split("/")[2];
  const system = SYSTEMS.has(sys) ? (sys as PlaySystem) : null;
  const focus = /\/new(\/|$)/.test(pathname);
  const crumbs = crumbsFor(pathname);

  // Fecha a gaveta ao navegar.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false); }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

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

  const nav = (
    <nav className="sh-nav" aria-label="Navegação principal">
      <Link href="/dashboard" className="sh-brand" aria-label="RPG Lab — Salão">
        <BrandMark size={34} />
        <span className="sh-brand__name">RPG Lab</span>
      </Link>

      <div className="sh-group">
        <NavLink href="/dashboard" exact pathname={pathname} icon={<Home aria-hidden />}>Salão</NavLink>
      </div>

      <div className="sh-group">
        <span className="sh-group__label">Sistemas</span>
        {SYSTEM_ORDER.map((s) => (
          <NavLink key={s} href={`/dashboard/${s}`} pathname={pathname}
            icon={<span className="sh-dot" style={{ background: PLAY_THEME[s].accent, boxShadow: `0 0 10px ${PLAY_THEME[s].glow}` }} aria-hidden />}>
            {SYSTEM_NAME[s]}
          </NavLink>
        ))}
      </div>

      <div className="sh-group">
        <span className="sh-group__label">Ferramentas</span>
        <NavLink href="/dashboard/mapa" pathname={pathname} icon={<Map aria-hidden />}>Mapa tático</NavLink>
        <NavLink href="/dashboard/ia" pathname={pathname} icon={<Sparkles aria-hidden />}>Oráculo</NavLink>
      </div>

      <div className="sh-account">
        <Link href="/planos" className="sh-plan"><Gem aria-hidden />Planos</Link>
        <div className="sh-user">
          <span className="sh-user__avatar" aria-hidden>{(userName.trim()[0] ?? "?").toUpperCase()}</span>
          <span className="sh-user__name" title={userName}>{userName}</span>
          <button type="button" className="sh-user__out" onClick={() => signOut({ callbackUrl: "/login" })} aria-label="Sair da conta" title="Sair da conta">
            <LogOut aria-hidden />
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="sh" style={themed}>
      <aside className="sh-side">{nav}</aside>

      <div className={`sh-drawer${open ? " is-open" : ""}`} aria-hidden={!open}>
        <div className="sh-drawer__veil" role="presentation" onClick={() => setOpen(false)} />
        <div className="sh-drawer__panel" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="k-iconbtn sh-drawer__close" onClick={() => setOpen(false)} aria-label="Fechar menu"><X /></button>
          {open && nav}
        </div>
      </div>

      <div className="sh-body">
        <header className="sh-top" data-scrolled={scrolled || undefined}>
          <button type="button" className="k-iconbtn sh-burger" onClick={() => setOpen(true)} aria-label="Abrir menu" aria-expanded={open}><Menu /></button>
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
        </header>
        <main id="conteudo" className="sh-main">{children}</main>
      </div>
    </div>
  );
}

function NavLink({ href, pathname, exact, icon, children }: { href: string; pathname: string; exact?: boolean; icon: ReactNode; children: ReactNode }) {
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
  return (
    <Link href={href} className="sh-link" aria-current={active ? "page" : undefined}>
      <span className="sh-link__icon">{icon}</span>
      <span className="sh-link__text">{children}</span>
    </Link>
  );
}
