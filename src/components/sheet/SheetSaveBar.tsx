"use client";

// ─── Barra de salvar do modo Editar ──────────────────────────────────────────
// Estava escrita quatro vezes, quase igual, em D&D, Tormenta, Ordem e Star Wars —
// e não existia no Cthulhu, que tinha um "✓ Salvar" solto no topo e era o único
// dos cinco onde salvar ficava em outro lugar.
//
// Fica no fim do formulário, em fluxo. Já foi `sticky` no rodapé da janela, mas
// uma barra opaca presa à tela cobre os campos que estão passando por baixo
// (atributos, nível) em qualquer ficha longa; em fluxo ela ocupa o seu próprio
// espaço e nunca esconde um input.

import { sheetLabelStyle } from "./SheetSection";
import { Icon } from "@/components/ui/Icon";

interface Props {
  onSave: () => void;
  /** Requisição em voo: o botão desabilita e troca o rótulo. */
  saving: boolean;
  /** Mostra "✓ Salvo" depois que a gravação confirma. */
  saved?: boolean;
  /** Mensagem de falha, quando a rota devolve erro. */
  error?: string | null;
  /** Dica à direita, para o que só aquele sistema precisa explicar. */
  hint?: React.ReactNode;
}

export function SheetSaveBar({ onSave, saving, saved, error, hint }: Props) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        padding: "14px 16px",
        background: "var(--surface)",
        border: "1px solid var(--border-accent)",
        borderRadius: "var(--radius-xl)",
      }}
    >
      <button
        onClick={onSave}
        disabled={saving}
        style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          padding: "10px 24px",
          borderRadius: "var(--radius-lg)",
          background: "var(--accent-dim)",
          border: "1px solid var(--accent)",
          color: "var(--accent-light)",
          fontWeight: 700,
          fontSize: "0.9rem",
          cursor: saving ? "not-allowed" : "pointer",
          fontFamily: "inherit",
          boxShadow: "0 0 16px var(--accent-glow)",
          opacity: saving ? 0.6 : 1,
        }}
      >
        <Icon name="save" size={16} />
        {saving ? "Salvando…" : "Salvar alterações"}
      </button>

      {saved && <span style={{ fontSize: "0.82rem", color: "#5fbf7f", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="check" size={16} />Salvo</span>}
      {error && <span style={{ fontSize: "0.82rem", color: "#ff6b6b" }}>{error}</span>}
      {hint && <span style={{ ...sheetLabelStyle, marginLeft: "auto" }}>{hint}</span>}
    </div>
  );
}
