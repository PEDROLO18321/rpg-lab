"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Copy, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { Badge, Button, Dialog, IconButton, Meter, Monogram, Note } from "@/components/kit";
import type { PlaySystem } from "@/components/play/theme";
import { SYSTEM_NAME } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { LinkPending } from "./LinkPending";
import type { CharacterSummary } from "./characterSummaries";
import "./dash.css";

const SHORT: Record<PlaySystem, string> = {
  dnd: "5ª Edição", dnd5: SYSTEM_NAME.dnd5, tormenta: "Fantasia Épica", cthulhu: "Cthulhu", ordem: "Ordem", cyberpunk: "Cyberpunk", starwars: "Star Wars",
};

// Cartão de personagem do Salão, da base e da lista. Substitui os seis cartões
// por sistema: o que muda entre eles (texto e vitais) já vem pronto no resumo.
// As rotas seguem o padrão /api/<sistema>/characters/<id>; as duas edições de
// 5ª edição dividem a mesma.

export function CharacterTile({ c, showSystem }: { c: CharacterSummary; showSystem?: boolean }) {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [askDelete, setAskDelete] = useState(false);
  const [busy, setBusy] = useState<null | "duplicar" | "excluir">(null);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const href = `/dashboard/${c.system}/${c.id}`;
  const api = `/api/${c.system === "dnd5" ? "dnd" : c.system}/characters/${c.id}`;

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [menu]);

  async function duplicate() {
    if (busy) return;
    setBusy("duplicar");
    try {
      const res = await fetch(`${api}/duplicate`, { method: "POST" });
      if (res.ok) router.refresh();
    } finally {
      setBusy(null);
      setMenu(false);
    }
  }

  async function remove() {
    if (busy) return;
    setBusy("excluir");
    setError(null);
    try {
      const res = await fetch(api, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setAskDelete(false);
      router.refresh();
    } catch {
      setError("Não foi possível excluir agora. Confira sua conexão e tente de novo.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <article className="ds-tile" style={systemVars(c.system)}>
      <div className="ds-tile__top">
        <Monogram name={c.name} src={c.portraitUrl} size={56} />
        <div className="ds-tile__id">
          <h3 className="ds-tile__name" title={c.name}>
            <Link href={href} className="ds-tile__link">{c.name}<LinkPending /></Link>
          </h3>
          <p className="k-small ds-tile__line">{c.line ?? "Ficha ainda em branco"}</p>
        </div>
      </div>

      {(c.tag || showSystem) && (
        <div className="k-row">
          {c.tag && <Badge tone="accent">{c.tag}</Badge>}
          {showSystem && <Badge>{SHORT[c.system]}</Badge>}
        </div>
      )}

      {c.vitals.length > 0 && (
        <div className="ds-tile__vitals">
          {c.vitals.map((v) => (
            <Meter key={v.label} label={v.label} value={v.current} max={v.max} tone="auto" display={<>{v.current}<span className="ds-of">/{v.max}</span></>} />
          ))}
        </div>
      )}

      <div ref={menuRef} className="ds-tile__menu">
        <IconButton label={`Ações de ${c.name}`} size="sm" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((o) => !o)}>
          <MoreHorizontal />
        </IconButton>
        {menu && (
          <div className="ds-menu" role="menu">
            <Link href={href} role="menuitem" className="ds-menu__item"><Eye aria-hidden />Abrir ficha</Link>
            <button type="button" role="menuitem" className="ds-menu__item" onClick={duplicate} disabled={busy !== null}>
              <Copy aria-hidden />{busy === "duplicar" ? "Duplicando…" : "Duplicar"}
            </button>
            <button type="button" role="menuitem" className="ds-menu__item ds-menu__item--danger" onClick={() => { setMenu(false); setError(null); setAskDelete(true); }}>
              <Trash2 aria-hidden />Excluir
            </button>
          </div>
        )}
      </div>

      <Dialog
        open={askDelete}
        onClose={() => (busy ? undefined : setAskDelete(false))}
        title={`Excluir ${c.name}?`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setAskDelete(false)} disabled={busy !== null}>Manter</Button>
            <Button variant="danger" icon={<Trash2 />} onClick={remove} disabled={busy !== null}>
              {busy === "excluir" ? "Excluindo…" : "Excluir para sempre"}
            </Button>
          </>
        }
      >
        <div className="k-stack">
          <p className="k-text">A ficha e tudo que ela guarda somem da sua conta. Não dá para desfazer. Se só quer uma variação, use Duplicar.</p>
          {error && <Note tone="bad">{error}</Note>}
        </div>
      </Dialog>
    </article>
  );
}
