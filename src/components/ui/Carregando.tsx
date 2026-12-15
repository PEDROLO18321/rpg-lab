import { Skeleton } from "@/components/kit";

// Estado de carregamento: blocos no formato do que vem e o texto continua presente,
// porque o `role="status"` é o que faz o leitor de tela anunciar a espera sem roubar
// o foco. Sem hooks, então serve em página de servidor e em fallback de <Suspense>.

interface CarregandoProps {
  /** Rótulo visível e anunciado. */
  texto?: string;
  /** Reduz o bloco para caber dentro de um painel em vez de uma tela vazia. */
  compacto?: boolean;
}

export default function Carregando({ texto = "Carregando…", compacto = false }: CarregandoProps) {
  return (
    <div role="status" aria-live="polite" className="k-stack" style={{ alignItems: "center", padding: compacto ? "var(--sp-6) 0" : 0 }}>
      <div className="k-stack" aria-hidden style={{ width: compacto ? 140 : 180, alignItems: "stretch", ["--k-gap" as string]: "var(--sp-2)" }}>
        <Skeleton h={compacto ? 8 : 10} />
        <Skeleton h={compacto ? 8 : 10} w="72%" />
        <Skeleton h={compacto ? 8 : 10} w="44%" />
      </div>
      <span className="k-small">{texto}</span>
    </div>
  );
}
