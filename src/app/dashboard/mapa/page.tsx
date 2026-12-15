import type { CSSProperties } from "react";
import Image from "next/image";
import { Map as MapIcon } from "lucide-react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Note, Page, PageHead, PanelLink } from "@/components/kit";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { FREE_TABLE, listTables } from "@/lib/map/service";
import "@/components/map/map.css";

export const metadata = { title: "Mapa tático · RPG Lab" };

const scenes = (n: number) => (n === 0 ? "Nenhuma cena criada" : n === 1 ? "1 cena" : `${n} cenas`);

export default async function MapasPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { campaigns, free } = await listTables(session.user.id);

  return (
    <Page>
      <PageHead
        eyebrow="Mapa tático"
        title={<>Onde a cena <span className="k-hl">acontece</span></>}
        lead="Escolha uma campanha para levar personagens, NPCs, itens e pistas dela direto ao tabuleiro, ou abra uma mesa livre."
      />
      <div className="k-grid k-stagger" style={{ "--k-min": "280px" } as CSSProperties}>
        {campaigns.map((c, i) => (
          <PanelLink key={c.id} href={`/dashboard/mapa/${c.id}`} className="mt-pick" style={{ ...systemVars(c.system), "--i": i } as CSSProperties}>
            <span className="mt-pick__art"><Image src={SYSTEM_ART[c.system]} alt="" fill sizes="(max-width: 640px) 100vw, 340px" /></span>
            <span className="mt-pick__body">
              <span className="k-eyebrow">{SYSTEM_NAME[c.system]}</span>
              <span className="mt-pick__name">{c.name}</span>
              <span className="k-small">{scenes(c.scenes)}</span>
            </span>
          </PanelLink>
        ))}
        <PanelLink href={`/dashboard/mapa/${FREE_TABLE}`} className="mt-pick" style={{ "--i": campaigns.length } as CSSProperties}>
          <span className="mt-pick__art mt-pick__art--free"><MapIcon aria-hidden /></span>
          <span className="mt-pick__body">
            <span className="k-eyebrow">Sem campanha</span>
            <span className="mt-pick__name">Mesa livre</span>
            <span className="k-small">{free ? scenes(free) : "Só com as suas fichas e marcadores avulsos"}</span>
          </span>
        </PanelLink>
      </div>
      {campaigns.length === 0 && (
        <div style={{ marginTop: "var(--sp-6)" }}>
          <Note>Você ainda não tem campanhas. Crie uma na área de Mesas de qualquer sistema e ela aparece aqui.</Note>
        </div>
      )}
    </Page>
  );
}
