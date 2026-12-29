"use client";

// Botão do dono na barra do Mapa: gera o link da mesa inteira ou só da cena
// aberta, para ver ou para editar. Mudar o acesso vale na hora para quem já
// tem o link; trocar o link derruba o antigo.
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Eye, Pencil, Share2 } from "lucide-react";
import { Button, Chip, Dialog, Input, Note, Skeleton } from "@/components/kit";
import type { ShareLink, ShareScope } from "@/lib/map/share";
import "@/components/party/party.css";

type Links = Record<ShareScope, ShareLink | null>;

const ROLES = [
  { canEdit: false, icon: <Eye aria-hidden />, name: "Só ver", text: "Acompanha a mesa ao vivo e move só o próprio personagem." },
  { canEdit: true, icon: <Pencil aria-hidden />, name: "Pode editar", text: "Move qualquer peça, desenha, põe marcadores e objetos e cuida da iniciativa." },
] as const;

export function ShareMapButton({ table, scene }: { table: string; scene: { id: string; name: string } | null }) {
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState<ShareScope>("table");
  const [links, setLinks] = useState<Links | null>(null);
  const [choice, setChoice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [reloads, setReloads] = useState(0);
  const close = useCallback(() => setOpen(false), []);
  const sceneId = scene?.id ?? "";
  const where = scope === "scene" && scene ? scope : "table";

  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetch(`/api/maps/share?table=${encodeURIComponent(table)}&scene=${encodeURIComponent(sceneId)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: Links) => { if (alive) setLinks(data); })
      .catch(() => { if (alive) setError("Não consegui ler os links. Feche e abra de novo."); });
    return () => { alive = false; };
  }, [open, table, sceneId, reloads]);

  const link = links?.[where] ?? null;
  const canEdit = link ? link.canEdit : choice;
  const url = link ? `${window.location.origin}/dashboard/mapa/link/${link.token}` : null;

  async function call(method: "POST" | "DELETE", extra: { canEdit?: boolean; regenerate?: boolean } = {}) {
    setBusy(true);
    setError("");
    setCopied(false);
    try {
      const res = await fetch("/api/maps/share", {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope: where, table, scene: sceneId, ...extra }),
      });
      if (!res.ok) throw new Error();
      setReloads((n) => n + 1);
    } catch {
      setError("A alteração não foi salva. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  function pick(value: boolean) {
    setChoice(value);
    if (link) call("POST", { canEdit: value });
  }

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError("O navegador bloqueou a cópia. Selecione o link e copie na mão.");
    }
  }

  return (
    <>
      <Button size="sm" icon={<Share2 />} onClick={() => setOpen(true)} aria-haspopup="dialog">Compartilhar</Button>

      <Dialog open={open} onClose={close} title="Compartilhar o mapa">
        <div className="pt-share">
          <p className="k-text">
            Quem abrir o link entra na mesa com a conta dele e vê tudo ao vivo: as peças, quem está mexendo em quê e a iniciativa.
          </p>

          <div className="k-row" role="group" aria-label="O que compartilhar">
            <Chip on={where === "table"} onClick={() => { setScope("table"); setCopied(false); }}>Mesa inteira</Chip>
            {scene && <Chip on={where === "scene"} onClick={() => { setScope("scene"); setCopied(false); }}>Só a cena “{scene.name}”</Chip>}
          </div>
          <p className="k-small">
            {where === "table"
              ? "Vale para todas as cenas desta mesa, inclusive as que você criar depois. Quem entra segue a cena que você abrir."
              : "Vale só para esta cena. As outras cenas da mesa ficam de fora."}
          </p>

          {error && <Note tone="bad">{error}</Note>}
          {!links && !error && <Skeleton h={96} />}

          {links && (
            <>
              <fieldset className="pt-roles" disabled={busy}>
                <legend>O que quem recebe pode fazer</legend>
                {ROLES.map((r) => (
                  <label key={r.name} className="pt-role">
                    <input type="radio" name="map-share-role" checked={canEdit === r.canEdit} onChange={() => pick(r.canEdit)} />
                    {r.icon}
                    <b>{r.name}</b>
                    <span>{r.text}</span>
                  </label>
                ))}
              </fieldset>

              {url ? (
                <>
                  <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
                    <label htmlFor="map-share-url" className="k-field__label">Link ({canEdit ? "pode editar" : "só ver"})</label>
                    <div className="pt-link">
                      <Input id="map-share-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
                      <Button variant="primary" onClick={copy} disabled={busy}>{copied ? "Copiado" : "Copiar link"}</Button>
                    </div>
                    <p className="k-small">Mudar o acesso vale na hora para quem já tem o link. Trocar o link faz o antigo parar de funcionar.</p>
                  </div>
                  <div className="k-row">
                    <Button size="sm" disabled={busy} onClick={() => call("POST", { canEdit, regenerate: true })}>Trocar o link</Button>
                    <Button size="sm" variant="danger" disabled={busy} onClick={() => call("DELETE")}>Desligar o link</Button>
                  </div>
                </>
              ) : (
                <Button block size="lg" variant="primary" disabled={busy} onClick={() => call("POST", { canEdit })}>
                  {busy ? "Gerando…" : `Gerar link (${canEdit ? "pode editar" : "só ver"})`}
                </Button>
              )}
            </>
          )}
        </div>
      </Dialog>
    </>
  );
}
