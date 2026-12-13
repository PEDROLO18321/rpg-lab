// ─── Estado de carregamento ──────────────────────────────────────────────────
// Substitui o "Carregando..." solto: as barras dão forma ao que vem a seguir e o
// texto continua presente, porque o `role="status"` é o que faz o leitor de tela
// anunciar a espera sem roubar o foco. Sem hooks, então serve em página de
// servidor e em fallback de <Suspense> sem virar "use client".

interface CarregandoProps {
  /** Rótulo visível e anunciado. */
  texto?: string;
  /** Reduz o bloco para caber dentro de um card/painel em vez de uma tela vazia. */
  compacto?: boolean;
}

export default function Carregando({ texto = "Carregando…", compacto = false }: CarregandoProps) {
  const barra = (largura: string) => (
    <span
      aria-hidden
      className="skeleton-bar"
      style={{ display: "block", width: largura, height: compacto ? 8 : 10, borderRadius: "var(--radius-full)", background: "linear-gradient(90deg, var(--accent-dim), var(--accent-glow))" }}
    />
  );

  return (
    <div
      role="status"
      aria-live="polite"
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: compacto ? 8 : 10, padding: compacto ? "24px 0" : 0 }}
    >
      <div aria-hidden style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: compacto ? 6 : 8, width: compacto ? 140 : 180 }}>
        {barra("100%")}
        {barra("72%")}
        {barra("44%")}
      </div>
      <span style={{ color: "var(--text-muted)", fontSize: compacto ? "0.82rem" : "0.9rem" }}>{texto}</span>
    </div>
  );
}
