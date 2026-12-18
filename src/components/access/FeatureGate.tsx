import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { ButtonLink, Empty, Page } from "@/components/kit";
import { BLOCKED_MESSAGE, getViewer } from "@/lib/access/viewer";
import type { Feature } from "@/lib/access/features";

// Porta de cada área (layout do sistema, do mapa e do Oráculo). As rotas de API e
// as páginas com dados conferem de novo: o layout não roda em toda navegação.
export async function FeatureGate({ feature, children }: { feature: Feature; children: ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.can(feature)) return children;
  // Fechado para todos por padrão: quem não tem nem fica sabendo que existe.
  if (feature === "dnd5" || feature === "starwars") notFound();
  return (
    <Page width="narrow">
      <Empty icon={<Lock />} title={BLOCKED_MESSAGE} action={<ButtonLink href="/dashboard" variant="primary">Ir para o Salão</ButtonLink>}>
        O que você já criou aqui continua guardado e volta a aparecer se o acesso for liberado.
      </Empty>
    </Page>
  );
}
