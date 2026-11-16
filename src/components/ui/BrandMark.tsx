import Link from "next/link";

// Marca do RPG Lab: um d20 de linha (hexágono + facetas) dentro de um selo.
// Substitui a espada em emoji e a estrela genérica — é desenhada, então
// aparece igual em qualquer sistema operacional e herda o accent do ancestral.
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span
      aria-hidden
      style={{
        width: size, height: size, flexShrink: 0,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        background: "var(--accent-dim)", border: "1px solid var(--border-accent)", borderRadius: "var(--r-md)",
        color: "var(--accent-light)",
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5 20.5 7.5v9L12 21.5 3.5 16.5v-9z" />
        <path d="M12 7.5 16.5 15h-9z" />
        <path d="M12 2.5v5M20.5 7.5 16.5 15M3.5 7.5 7.5 15M7.5 15 12 21.5 16.5 15" />
      </svg>
    </span>
  );
}

export function BrandLink({ size = 34 }: { size?: number }) {
  return (
    <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0, minHeight: 24 }}>
      <BrandMark size={size} />
      <span style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "var(--fs-16)", fontWeight: 700, color: "var(--text)", letterSpacing: "0.06em" }}>
        RPG Lab
      </span>
    </Link>
  );
}
