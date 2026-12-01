"use client";

// ─── Cabeçalho comum das fichas ──────────────────────────────────────────────
// Antes eram cinco cópias em dois dialetos: D&D e Tormenta tinham um card único
// com avatar, nome e abas na mesma linha; Ordem, Star Wars e Cthulhu tinham uma
// barra de abas solta acima e o bloco de identidade abaixo. Trocar de sistema
// era reaprender onde ficam os botões.
//
// Aqui vale o dialeto do D&D, que é o mais legível: um card só, identidade à
// esquerda, ações à direita, sempre na mesma ordem — progressão, abas, extras.
//
// A cor entra como custom property na própria subárvore, igual ao PlayShell:
// estilo inline a qualquer profundidade lê `var(--accent)` e pega a cor do
// sistema sem prop nem contexto.

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { PlaySystem } from "@/components/play/theme";
import { Icon } from "@/components/ui/Icon";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import "./sheet.css";

export interface SheetTab {
  id: string;
  label: string;
}

/** Editar · Ficha · Jogar — a sequência que os cinco sistemas mostram. */
export const SHEET_TABS: readonly SheetTab[] = [
  { id: "editar", label: "Editar" },
  { id: "ficha", label: "Ficha" },
  { id: "jogar", label: "Jogar" },
];

interface Props {
  system: PlaySystem;
  /** Retrato do personagem; sem ele, caem as iniciais. */
  portraitUrl?: string | null;
  /** Fallback do avatar: sigla da classe ou iniciais do nome. */
  initials: string;
  name: string;
  /** Linha sob o nome: raça · classe · antecedente · nível. */
  subtitle: string;
  mode: string;
  onMode: (id: string) => void;
  /**
   * Abas exibidas. O padrão serve aos cinco; o Star Wars passa a lista com
   * "Regras" no fim, e o Cyberpunk passa as suas nove.
   */
  tabs?: readonly SheetTab[];
  /** Botão de progressão: Subir de Nível, Subir NEX, Desenvolvimento. */
  progression?: React.ReactNode;
  /** Itens do menu "Mais ações" (exportar JSON). Sem itens, o menu some. */
  actions?: React.ReactNode;
  /** Indicador de "Salvando…" / "Salvo", ao lado da progressão. */
  status?: React.ReactNode;
}

export function SheetHeader({
  system, portraitUrl, initials, name, subtitle,
  mode, onMode, tabs = SHEET_TABS, progression, actions, status,
}: Props) {
  const stripRef = useRef<HTMLDivElement>(null);

  // Com nove abas a faixa rola na horizontal; a ativa precisa ficar à vista
  // ao trocar de aba. Ajusta só o scroll da faixa, sem arrastar a página.
  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!strip || !active) return;
    const left = active.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft) strip.scrollLeft = left - 12;
    else if (left + active.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollLeft = left + active.offsetWidth - strip.clientWidth + 28;
    }
  }, [mode]);

  return (
    <div className="sheet-header no-print" style={systemVars(system)}>
      {/* Arte do sistema num invólucro próprio com overflow escondido: o
          cabeçalho em si não pode cortar o menu "Mais ações". */}
      <div className="sheet-header__art" aria-hidden>
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="(max-width: 900px) 100vw, 560px" className="sheet-header__img" />
      </div>
      <div className="sheet-header__top">
        <div className="sheet-header__avatar">
          {portraitUrl
            ? /* eslint-disable-next-line @next/next/no-img-element */
              <img src={portraitUrl} alt="" />
            : initials}
        </div>

        <div className="sheet-header__id">
          <h1>{name}</h1>
          <p>{subtitle}</p>
        </div>

        <div className="sheet-header__side">
          {status}
          {progression}
          {actions && <SheetMenu>{actions}</SheetMenu>}
        </div>
      </div>

      <div className="sheet-tabs-wrap">
        <div className="sheet-tabs" ref={stripRef}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className="sheet-tab"
              aria-pressed={mode === tab.id}
              onClick={() => onMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Menu "Mais ações". Existe para tirar "Baixar JSON" da linha de abas: é uma
 * ação rara e, solta, caía numa linha própria no celular. Fecha com Escape e
 * ao clicar fora.
 */
function SheetMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div className="sheet-menu" ref={ref}>
      <button
        type="button"
        className="sheet-menu__btn"
        aria-label="Mais ações"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="more" size={20} />
      </button>
      {open && <div className="sheet-menu__panel">{children}</div>}
    </div>
  );
}

/**
 * Botão de progressão — Subir de Nível, Subir NEX, Desenvolvimento. É a única
 * ação do cabeçalho que muda a ficha de verdade, então é o primário do
 * sistema (o verde antigo era uma cor sem dono).
 */
export function SheetProgressBtn({
  onClick, children, title,
}: {
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <button type="button" onClick={onClick} title={title} className="sheet-progress">
      <Icon name="arrowUp" size={16} />
      {children}
    </button>
  );
}
