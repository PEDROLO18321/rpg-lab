"use client";

import { createPortal } from "react-dom";

// Botão do jogador na barra da ficha: gera o link que o mestre usa para puxar
// esta ficha para uma campanha dele, como visualizador ou como editor. A ficha
// continua sendo do jogador.
import { useEffect, useRef, useState } from "react";
import Carregando from "@/components/ui/Carregando";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useSheetAccess } from "./SheetAccess";
import "./party.css";

interface ShareState {
  enabled: boolean;
  token: string | null;
  canEdit: boolean;
  campaigns: { id: string; name: string; master: string; canEdit: boolean }[];
}

const ROLES = [
  { canEdit: false, icon: "eye", name: "Visualizador", text: "O mestre acompanha a ficha, sem mudar nada." },
  { canEdit: true, icon: "pen", name: "Editor", text: "O mestre também altera vida, itens, nível e o resto." },
] as const;

const btn: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  background: "var(--surface-2)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-full)",
  padding: "6px 12px",
  cursor: "pointer",
  color: "var(--text-muted)",
  fontSize: "0.78rem",
  fontWeight: 500,
  transition: "border-color 0.15s, color 0.15s",
};

export function ShareSheetButton({ characterId }: { characterId: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ShareState | null>(null);
  /** Escolha feita antes de gerar o link; com o link no ar, vale a do servidor. */
  const [choice, setChoice] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const access = useSheetAccess();

  const openerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // `reloads` sobe a cada mudança feita pelos botões, refazendo a leitura.
  const [reloads, setReloads] = useState(0);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetch(`/api/characters/${characterId}/share`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ShareState | null) => { if (alive && data) setState(data); })
      .catch(() => { if (alive) setError("Não foi possível ler o estado do link."); });
    return () => { alive = false; };
  }, [open, characterId, reloads]);

  // Esc fecha e devolve o foco ao botão que abriu.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        openerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    dialogRef.current?.focus();
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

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
        setError("Não foi possível salvar. Tente de novo.");
        return;
      }
      // Com um editor possível, esta ficha aberta passa a avisar das mudanças dele.
      if (body?.canEdit || body?.access === "editor") access?.watch();
      setReloads((n) => n + 1);
    } catch {
      setError("Não foi possível salvar. Tente de novo.");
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
      setError("O navegador bloqueou a cópia. Selecione o link e copie manualmente.");
    }
  }

  return (
    <>
      <button
        ref={openerRef}
        className="no-print"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Compartilhar com o mestre da campanha"
        title="Compartilhar com o mestre da campanha"
        style={btn}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--border-hover)"; e.currentTarget.style.color = "var(--text)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}
      >
        Campanha
      </button>

      {/* Portal: o botão mora na barra do topo, que tem backdrop-filter; um
          position:fixed lá dentro fica preso à barra e o pop-up subia colado no
          topo do celular. No body, ele centraliza na tela de verdade. */}
      {open && createPortal(
        <div role="presentation"
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            background: "rgba(3,5,10,0.72)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="share-dialog-title" tabIndex={-1} className="share">
            <h2 id="share-dialog-title" className="share__title">Compartilhar com o mestre</h2>
            <p className="share__text">
              Envie o link ao mestre, e ele coloca esta ficha numa campanha dele. A ficha continua sendo sua, e só você pode apagá-la.
            </p>

            {!state && !error && <Carregando compacto />}

            {state && (
              <>
                <fieldset className="share__roles" disabled={busy}>
                  <legend className="share__label">O que o mestre pode fazer</legend>
                  {ROLES.map((r) => (
                    <label key={r.name} className="share__role">
                      <input type="radio" name="share-role" checked={canEdit === r.canEdit} onChange={() => pick(r.canEdit)} />
                      <Icon name={r.icon} />
                      <b>{r.name}</b>
                      <span>{r.text}</span>
                    </label>
                  ))}
                </fieldset>

                {url ? (
                  <>
                    <label htmlFor="share-url" className="share__label">Link de {canEdit ? "editor" : "visualizador"}</label>
                    <div className="share__link">
                      <input id="share-url" className="ui-input" readOnly value={url} onFocus={(e) => e.currentTarget.select()} />
                      <Button onClick={copy} disabled={busy}>{copied ? "Copiado" : "Copiar"}</Button>
                    </div>
                    <p className="share__text">Trocar a opção gera um link novo, e o anterior para de funcionar.</p>
                    <div className="share__actions">
                      <Button variant="secondary" size="sm" disabled={busy} onClick={() => call("POST", { canEdit, regenerate: true })}>Gerar novo link</Button>
                      <Button variant="danger" size="sm" disabled={busy} onClick={() => call("DELETE")}>Desativar link</Button>
                    </div>
                  </>
                ) : (
                  <Button block size="lg" loading={busy} onClick={() => call("POST", { canEdit })}>Gerar link de {canEdit ? "editor" : "visualizador"}</Button>
                )}

                {state.campaigns.length > 0 && (
                  <section className="share__people">
                    <h3 className="share__label">Campanhas com acesso</h3>
                    <ul>
                      {state.campaigns.map((c) => (
                        <li key={c.id}>
                          <span className="share__who">{c.name}<small>Mestre: {c.master}</small></span>
                          <select
                            className="ui-input"
                            aria-label={`Acesso da campanha ${c.name}`}
                            value={c.canEdit ? "editor" : "viewer"}
                            disabled={busy}
                            onChange={(e) => call("PATCH", { campaignId: c.id, access: e.target.value })}
                          >
                            <option value="viewer">Visualizador</option>
                            <option value="editor">Editor</option>
                          </select>
                          <Button variant="danger" disabled={busy} aria-label={`Remover acesso da campanha ${c.name}`} onClick={() => call("PATCH", { campaignId: c.id, access: "none" })}>Remover</Button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}

            {error && <p role="alert" className="ui-alert" style={{ marginTop: 16 }}>{error}</p>}

            <Button variant="ghost" block style={{ marginTop: 16 }} onClick={() => { setOpen(false); openerRef.current?.focus(); }}>Fechar</Button>
          </div>
        </div>
      , document.body)}
    </>
  );
}
