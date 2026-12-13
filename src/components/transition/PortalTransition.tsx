import { ViewTransition } from "react";

// Transição "portal" entre páginas (CSS em globals.css). Com
// `experimental.viewTransition`, o Next 16 dispara a View Transitions API nas
// navegações. Cada template.tsx remonta quando o segmento logo abaixo dele
// muda: a página velha sai (exit) e a nova entra (enter). `default="none"`
// evita animar a tela inteira em atualizações comuns, como router.refresh()
// depois de salvar uma ficha.
export function PortalTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="portal" exit="portal" default="none">
      {children}
    </ViewTransition>
  );
}
