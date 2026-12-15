import { Page, Skeleton } from "@/components/kit";
import "@/components/dashboard/dash.css";

// Aparece no clique, antes de o servidor responder. A casca já está na tela, então
// aqui só entram blocos no formato do que vem: título, fileira de cartões e painel
// lateral. O atraso de 150ms evita piscar quando a página chega logo. Os loading.tsx dos sistemas reexportam este.
export default function Loading() {
  return (
    <Page className="ds-delay">
      <div role="status" aria-live="polite">
        <span className="sr-only">Carregando…</span>
        <div className="k-stack" aria-hidden>
          <Skeleton h={14} w={90} />
          <Skeleton h={38} w="min(100%, 420px)" />
          <Skeleton h={16} w="min(100%, 560px)" />
        </div>
      </div>
      <div className="k-grid" aria-hidden>
        <Skeleton h={168} /><Skeleton h={168} /><Skeleton h={168} />
      </div>
      <Skeleton h={220} />
    </Page>
  );
}
