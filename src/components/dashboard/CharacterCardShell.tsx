"use client";

// Os retratos de personagem são data-URLs base64 geradas por upload local
// (FileReader.readAsDataURL). next/image não otimiza data-URLs — usar <img>
// aqui é a escolha correta, não um descuido.
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LinkPending } from "./LinkPending";
import { Icon } from "@/components/ui/Icon";
import { Badge } from "@/components/ui/Badge";
import { systemVars } from "@/components/ui/systemTheme";
import { hpColor, type PlaySystem } from "@/components/play/theme";
import "./dashboard-ui.css";

// Casca única dos seis cartões de lista (D&D, Tormenta, Ordem, Cthulhu, Star Wars,
// Cyberpunk). Os cartões de cada sistema viraram adaptadores finos que só decidem
// QUE texto e QUAL vital mostrar; abrir, duplicar, excluir e a aparência moram aqui.
// As rotas de API e de ficha seguem o mesmo padrão /api/<sistema>/characters/<id>.

interface Vital {
  label: string;
  current: number;
  max: number;
}

interface Props {
  system: PlaySystem;
  id: string;
  name: string;
  /** Linha logo abaixo do nome; sem ela aparece `emptySubtitle`. */
  subtitle: string | null;
  emptySubtitle: string;
  /** Selo pequeno sob o subtítulo (NEX, era). */
  chip?: string | null;
  vital?: Vital;
  footerLabel: string;
  footerValue?: ReactNode;
  footerWarn?: boolean;
  menuLabel: string;
  portraitUrl?: string | null;
}

export function CharacterCardShell({
  system, id, name, subtitle, emptySubtitle, chip, vital, footerLabel, footerValue, footerWarn, menuLabel, portraitUrl,
}: Props) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState<null | "duplicar" | "excluir">(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const sheetHref = `/dashboard/${system}/${id}`;
  const apiBase = `/api/${system}/characters/${id}`;
  const initials = name.split(" ").slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");

  // Fecha o menu ao clicar fora ou apertar Esc.
  useEffect(() => {
    if (!menuOpen) return;
    function close() { setMenuOpen(false); setConfirmDelete(false); }
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) close();
    }
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") close(); }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDocClick); document.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  async function duplicate() {
    if (busy) return;
    setBusy("duplicar");
    try {
      const res = await fetch(`${apiBase}/duplicate`, { method: "POST" });
      if (res.ok) router.refresh();
    } finally {
      setBusy(null);
      setMenuOpen(false);
    }
  }

  async function remove() {
    if (busy) return;
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setBusy("excluir");
    try {
      const res = await fetch(apiBase, { method: "DELETE" });
      if (res.ok) router.refresh();
    } finally {
      setBusy(null);
      setMenuOpen(false);
      setConfirmDelete(false);
    }
  }

  // Nível vira selo no retrato (hierarquia: é a primeira coisa que se procura);
  // os demais rodapés (Humanidade, "Ver ficha") continuam no pé do cartão.
  const levelSeal = footerLabel === "Nível" && footerValue !== undefined;

  const color = vital ? hpColor(vital.current, vital.max) : undefined;
  const pct = vital ? Math.max(0, Math.min(100, (vital.current / Math.max(1, vital.max)) * 100)) : 0;

  return (
    <article className={`cc${menuOpen ? " cc--open" : ""}`} style={systemVars(system)}>
      <Link href={sheetHref} aria-label={`Abrir a ficha de ${name}`} className="cc__link">
        <LinkPending />
      </Link>

      <div ref={menuRef} className="cc__menu" role="presentation">
        <button
          type="button"
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className="card-menu-btn"
          onClick={() => { setMenuOpen((o) => !o); setConfirmDelete(false); }}
        >
          <Icon name="more" size={16} />
        </button>

        {menuOpen && (
          <div className="cc__dropdown" role="menu">
            <button type="button" role="menuitem" className="cc__item" onClick={() => router.push(sheetHref)}>
              <Icon name="eye" size={16} />Visualizar
            </button>
            <button type="button" role="menuitem" className="cc__item" onClick={duplicate} disabled={busy !== null}>
              <Icon name="copy" size={16} />{busy === "duplicar" ? "Duplicando…" : "Duplicar"}
            </button>
            <button type="button" role="menuitem" className="cc__item cc__item--danger" onClick={remove} disabled={busy !== null}>
              <Icon name="trash" size={16} />
              {busy === "excluir" ? "Excluindo…" : confirmDelete ? "Confirmar exclusão?" : "Excluir"}
            </button>
          </div>
        )}
      </div>

      <div className="cc__head">
        <div className="cc__portrait">
          <div className="cc__avatar" aria-hidden>
            {portraitUrl ? <img src={portraitUrl} alt="" /> : initials}
          </div>
          {levelSeal && (
            <span className="cc__seal" title={`Nível ${footerValue}`}>
              <small>Nv</small>{footerValue}
            </span>
          )}
        </div>
        <div className="cc__body">
          {/* title: o nome completo continua acessível mesmo quando o recorte de 2 linhas corta. */}
          <p className="cc__name" title={name}>{name}</p>
          <p className="cc__sub">{subtitle || emptySubtitle}</p>
          {chip && <div className="cc__chip"><Badge tone="accent">{chip}</Badge></div>}
        </div>
      </div>

      {vital && (
        <div>
          <div className="cc__vital-row">
            <span className="cc__label">{vital.label}</span>
            <span className="cc__num" style={{ color }}>{vital.current}<small>/{vital.max}</small></span>
          </div>
          <div className="cc__bar" role="presentation"><span style={{ width: `${pct}%`, background: color }} /></div>
        </div>
      )}

      <div className="cc__foot">
        <span className="cc__foot-left">
          <span className="cc__label">{levelSeal ? "Ver ficha" : footerLabel}</span>
          {footerValue !== undefined && !levelSeal && (
            <Badge tone="accent"><span className={footerWarn ? "cc__foot-value--warn" : "cc__foot-value"}>{footerValue}</span></Badge>
          )}
        </span>
        <span className="cc__arrow"><Icon name="arrowRight" size={16} /></span>
      </div>
    </article>
  );
}
