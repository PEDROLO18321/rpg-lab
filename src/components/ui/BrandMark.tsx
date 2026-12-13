import Link from "next/link";

// Marca do RPG Lab: d20 de linha dentro de um selo em gradiente arcano.
// É desenhada (sem emoji nem fonte), então fica igual em qualquer sistema
// operacional. O selo usa o gradiente global e não o accent do ancestral: a
// marca é a mesma em todo sistema. O fundo é CSS (não <linearGradient>) porque
// ids de gradiente em SVG colidem quando a marca aparece duas vezes na página.
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="brandmark"
      style={{
        width: size, height: size, flexShrink: 0,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        background: "var(--grad-arcane)", borderRadius: Math.round(size * 0.32),
        color: "#0b0620",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.45), 0 0 18px -2px rgba(179,136,255,0.55), 0 6px 16px -6px rgba(255,79,163,0.5)",
      }}
    >
      <svg width={size * 0.64} height={size * 0.64} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5 20.5 7.5v9L12 21.5 3.5 16.5v-9z" />
        <path d="M12 7.5 16.5 15h-9z" />
        <path d="M12 2.5v5M20.5 7.5 16.5 15M3.5 7.5 7.5 15M7.5 15 12 21.5 16.5 15" />
      </svg>
    </span>
  );
}

export function BrandLink({ size = 34 }: { size?: number }) {
  return (
    <Link href="/" className="brandlink" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", flexShrink: 0, minHeight: 24 }}>
      <BrandMark size={size} />
      <span style={{ fontFamily: "var(--font-title), serif", fontSize: "var(--fs-16)", fontWeight: 700, color: "var(--text)", letterSpacing: "0.04em" }}>
        RPG Lab
      </span>
    </Link>
  );
}
