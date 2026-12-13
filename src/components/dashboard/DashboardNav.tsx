"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { useScrolled } from "@/components/ui/useScrolled";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import "./dashboard-ui.css";

interface Props {
  userName: string;
  systemName: string;
  systemHref: string;
  backLabel?: string;
  /** Cor de destaque do sistema atual (hex) — tinge o avatar do usuário. Sem isso, usa o accent herdado. */
  accentColor?: string;
  /** Quando definido, mostra um botão "Exportar PDF" que aciona esta função (ex: `() => window.print()`). */
  onExportPdf?: () => void;
  /** Id da ficha aberta. Mostra o botão que gera o link para a campanha do mestre. */
  shareCharacterId?: string;
}

export function DashboardNav({ userName, systemName, systemHref, backLabel, accentColor, onExportPdf, shareCharacterId }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const scrolled = useScrolled();

  // Mestre editando a ficha de um jogador: volta para a campanha, e o menu é o dele.
  const editor = useSheetAccess()?.editor;
  if (editor) {
    userName = editor.viewerName;
    systemName = `Ficha de ${editor.ownerName}`;
    systemHref = editor.campaignHref;
    backLabel = editor.campaignName;
  }

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const tint = accentColor ?? "var(--accent)";

  return (
    <nav className={`dn${scrolled ? " dn--scrolled" : ""}`} style={{ "--dn-tint": tint } as CSSProperties}>
      {/* Fio de luz na cor do sistema sob a barra (só com a barra em vidro). */}
      <div aria-hidden className="dn__line" />
      <div className="dashboard-nav-bar dn__bar">
        {/* Marca + breadcrumb */}
        <div className="dn__crumbs">
          <Link href="/dashboard" className="dn__brand" aria-label="RPG Lab — escolher sistema">
            <BrandMark size={30} />
          </Link>
          <Link href={systemHref} className="dn__back">
            <Icon name="arrowLeft" size={16} />
            <span>{backLabel ?? "Sistemas"}</span>
          </Link>
          <span className="dashboard-nav-sep dn__sep" aria-hidden>/</span>
          <span className="dashboard-nav-crumb dn__crumb">{systemName}</span>
        </div>

        {/* Ações + conta */}
        <div className="dn__actions">
          {shareCharacterId && !editor && <ShareSheetButton characterId={shareCharacterId} />}
          {onExportPdf && (
            <button
              className="no-print dn__pill"
              onClick={onExportPdf}
              aria-label="Exportar ficha em PDF"
              title="Exportar ficha em PDF"
            >
              PDF
            </button>
          )}
          <div className="dn__account">
            <button
              ref={menuButtonRef}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu do usuário"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              className="dn__pill dn__user"
            >
              <span className="dn__avatar">{userName.charAt(0).toUpperCase()}</span>
              <span className="dn__username">{userName.split(" ")[0]}</span>
              <Icon name="chevronDown" size={16} />
            </button>

            {menuOpen && (
              <>
                <div role="presentation" className="dn__scrim" onClick={() => setMenuOpen(false)} />
                <div role="menu" className="dn__menu">
                  <div className="dn__who">
                    <p>Conectado como</p>
                    <strong>{userName}</strong>
                  </div>
                  <Link role="menuitem" href="/dashboard/mapa" className="dn__item">Mapa</Link>
                  <Link role="menuitem" href="/planos" className="dn__item">Planos</Link>
                  <Link role="menuitem" href="/licencas" className="dn__item">Licenças</Link>
                  <button role="menuitem" onClick={() => signOut({ callbackUrl: "/login" })} className="dn__item dn__item--danger">
                    Sair da conta
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
