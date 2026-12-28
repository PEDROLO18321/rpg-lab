import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { ArrowLeft, Lock, Sparkles } from "lucide-react";
import { ButtonLink, Empty, Page } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { getQuota, PAID_SYSTEMS } from "@/lib/access/quota";
import type { PlaySystem } from "@/components/play/theme";
import { SYSTEM_COPY } from "./systemCopy";

/**
 * Porta da Forja: com espaço livre, mostra a criação; sem espaço, explica o
 * limite antes de a pessoa preencher a ficha inteira. A trava de verdade fica
 * no servidor (lib/apiAuth.ts); isto só evita o trabalho perdido.
 */
export async function QuotaGate({ system, children }: { system: PlaySystem; children: ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const quota = await getQuota(viewer.id);
  const q = quota.systems[system];
  if (q.canCreate) return children;

  const copy = SYSTEM_COPY[system];
  const paid = PAID_SYSTEMS.has(system);
  return (
    <Page width="narrow">
      <Empty
        icon={<Lock />}
        title={paid ? "Seus espaços deste sistema estão ocupados" : `Este sistema permite 1 ${copy.noun} por conta`}
        action={
          <div className="k-row">
            <ButtonLink href={`/dashboard/${system}/jogador`} variant="secondary" icon={<ArrowLeft />}>Ver meus {copy.nounPlural}</ButtonLink>
            {paid && <ButtonLink href="/planos" variant="primary" icon={<Sparkles />}>Ver planos</ButtonLink>}
          </div>
        }
      >
        {paid
          ? `Você tem ${q.used} de ${q.limit} ${q.limit === 1 ? "espaço" : "espaços"} em uso. Exclua um ${copy.noun} ou veja os planos para ter mais espaços.`
          : `Você já tem ${q.used === 1 ? `1 ${copy.noun}` : `${q.used} ${copy.nounPlural}`} aqui. Exclua um para criar outro.`}
      </Empty>
    </Page>
  );
}
