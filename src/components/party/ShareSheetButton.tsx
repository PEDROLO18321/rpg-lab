"use client";

// Botão do jogador na barra da ficha: gera o link que o mestre usa para puxar
// esta ficha para uma campanha dele, como leitor ou como editor. A ficha
// continua sendo do jogador.
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Eye, Pencil, Share2 } from "lucide-react";
import { Button, Dialog, Input, Note, Select, Skeleton } from "@/components/kit";
import { useSheetAccess } from "./SheetAccess";
import "./party.css";

interface ShareState {
  enabled: boolean;
  token: string | null;
  canEdit: boolean;
  campaigns: { id: string; name: string; master: string; canEdit: boolean }[];
}

const ROLES = [
  { canEdit: false, icon: <Eye aria-hidden />, name: "Só leitura", text: "O mestre acompanha a ficha, mas não altera nada." },
  { canEdit: true, icon: <Pencil aria-hidden />, name: "Pode editar", text: "O mestre também mexe em vida, itens, nível e o resto." },
] as const;

export function ShareSheetButton({ characterId }: { characterId: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ShareState | null>(null);
  /** Escolha feita antes de gerar o link; com o link no ar, vale a do servidor. */
  const [choice, setChoice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const access = useSheetAccess();
  const close = useCallback(() => setOpen(false), []);

  // `reloads` sobe a cada mudança feita pelos botões, refazendo a leitura.
  const [reloads, setReloads] = useState(0);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetch(`/api/characters/${characterId}/share`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ShareState | null) => { if (alive && data) setState(data); })
      .catch(() => { if (alive) setError("Não consegui ler o estado do link. Feche e abra de novo."); });
    return () => { alive = false; };
  }, [open, characterId, reloads]);

  const url = state?.token ? `${window.location.origin}/s/${state.token}` : null;
  const canEdit = state?.enabled ? state.canEdit : choice;

  async function call(method: "POST" | "PATCH" | "DELETE", body?: { canEdit?: boolean; regenerate?: boolean; campaignId?: string; access?: string }) {
    setBusy(true);
    setError(null);
    setCopied(false);
    try {
      const res = await fetch(`/api/characters/${characterId}/share`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        setError("A alteração não foi salva. Tente de novo.");
        return;
      }
      // Com um editor possível, esta ficha aberta passa a avisar das mudanças dele.
      if (body?.canEdit || body?.access === "editor") access?.watch();
      setReloads((n) => n + 1);
    } catch {
      setError("A alteração não foi salva. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  function pick(value: boolean) {
    setChoice(value);
    if (state?.enabled) call("POST", { canEdit: value });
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
      <Button
        className="no-print" size="sm" icon={<Share2 />} onClick={() => setOpen(true)}
        aria-haspopup="dialog" aria-label="Compartilhar esta ficha com o mestre" title="Compartilhar esta ficha com o mestre"
      >
        Compartilhar
      </Button>

      <Dialog open={open} onClose={close} title="Compartilhar com o mestre">
        <div className="pt-share">
          <p className="k-text">
            Mande o link ao mestre e ele coloca esta ficha numa campanha dele. A ficha continua sendo sua, e só você pode apagá-la.
          </p>

          {!state && !error && <Skeleton h={96} />}

          {state && (
            <>
              <fieldset className="pt-roles" disabled={busy}>
                <legend>O que o mestre pode fazer</legend>
                {ROLES.map((r) => (
                  <label key={r.name} className="pt-role">
                    <input type="radio" name="share-role" checked={canEdit === r.canEdit} onChange={() => pick(r.canEdit)} />
                    {r.icon}
                    <b>{r.name}</b>
                    <span>{r.text}</span>
                  </label>
                ))}
              </fieldset>

              {url ? (
                <>
                  <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
                    <label htmlFor="share-url" className="k-field__label">Link ({canEdit ? "pode editar" : "só leitura"})</label>
                    <div className="pt-link">
                      <Input id="share-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
                      <Button variant="primary" onClick={copy} disabled={busy}>{copied ? "Copiado" : "Copiar link"}</Button>
                    </div>
                    <p className="k-small">Mudar a opção acima gera um link novo, e o antigo deixa de funcionar.</p>
                  </div>
                  <div className="k-row">
                    <Button size="sm" disabled={busy} onClick={() => call("POST", { canEdit, regenerate: true })}>Trocar o link</Button>
                    <Button size="sm" variant="danger" disabled={busy} onClick={() => call("DELETE")}>Desligar o link</Button>
                  </div>
                </>
              ) : (
                <Button block size="lg" variant="primary" disabled={busy} onClick={() => call("POST", { canEdit })}>
                  {busy ? "Gerando…" : `Gerar link (${canEdit ? "pode editar" : "só leitura"})`}
                </Button>
              )}

              {state.campaigns.length > 0 && (
                <section>
                  <h3 className="k-eyebrow" style={{ marginBottom: "var(--sp-3)" }}>Campanhas com esta ficha</h3>
                  <ul className="pt-people">
                    {state.campaigns.map((c) => (
                      <li key={c.id}>
                        <span className="pt-people__who">{c.name}<small>Mestre: {c.master}</small></span>
                        <Select
                          aria-label={`Acesso da campanha ${c.name}`}
                          value={c.canEdit ? "editor" : "viewer"}
                          disabled={busy}
                          onChange={(e) => call("PATCH", { campaignId: c.id, access: e.target.value })}
                        >
                          <option value="viewer">Só leitura</option>
                          <option value="editor">Pode editar</option>
                        </Select>
                        <Button size="sm" variant="danger" disabled={busy} aria-label={`Retirar a ficha da campanha ${c.name}`} onClick={() => call("PATCH", { campaignId: c.id, access: "none" })}>Retirar</Button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}

          {error && <Note tone="bad">{error}</Note>}
        </div>
      </Dialog>
    </>
  );
}
