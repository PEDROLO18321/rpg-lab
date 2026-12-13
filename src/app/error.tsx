"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 28px",
        textAlign: "center",
        gap: 20,
      }}
    >
      <span className="section-label">Erro inesperado</span>
      <h1
        className="grad-text"
        style={{
          fontFamily: "var(--font-title), serif",
          fontSize: "clamp(1.6rem, 5vw, 2.6rem)",
          fontWeight: 800,
          overflowWrap: "anywhere",
          margin: 0,
        }}
      >
        Algo deu errado
      </h1>
      <p style={{ fontSize: "0.95rem", color: "var(--text-muted)", maxWidth: 420, lineHeight: 1.7 }}>
        Uma falha inesperada interrompeu esta página. Você pode tentar de novo.
      </p>
      <button
        onClick={reset}
        style={{
          marginTop: 8,
          padding: "11px 28px",
          fontSize: "0.9rem",
          fontWeight: 700,
          color: "#0b0620",
          background: "var(--grad-arcane)",
          border: "none",
          borderRadius: "var(--radius)",
          boxShadow: "0 12px 32px -10px rgba(255,79,163,0.6), 0 0 32px -6px var(--accent-glow)",
          cursor: "pointer",
        }}
      >
        Tentar novamente
      </button>
    </div>
  );
}
