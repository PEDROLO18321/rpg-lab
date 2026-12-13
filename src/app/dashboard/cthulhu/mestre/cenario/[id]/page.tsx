"use client";

import { SystemHero } from "@/components/ui/SystemHero";
import { CampaignTabs } from "@/components/ui/CampaignTabs";
import { useState, use, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { systemVars } from "@/components/ui/systemTheme";
import { PartyTab } from "@/components/party/PartyTab";
import { ERA_LABEL } from "@/lib/cthulhu/cthulhuCampaignClient";
import { useCthulhuCampaign } from "@/lib/cthulhu/useCthulhuCampaign";
import { GuardianDiceRoller } from "../../GuardianDiceRoller";
import Carregando from "@/components/ui/Carregando";

const CthulhuNpcCreator = dynamic(() => import("./CthulhuNpcCreator").then((m) => m.CthulhuNpcCreator));
const CthulhuInitiative = dynamic(() => import("./CthulhuInitiative").then((m) => m.CthulhuInitiative));
const CthulhuSessionNotes = dynamic(() => import("./CthulhuSessionNotes").then((m) => m.CthulhuSessionNotes));
const CthulhuBestiary = dynamic(() => import("./CthulhuBestiary").then((m) => m.CthulhuBestiary));
const CthulhuScenario = dynamic(() => import("./CthulhuScenario").then((m) => m.CthulhuScenario));
const CthulhuArtefacts = dynamic(() => import("./CthulhuArtefacts").then((m) => m.CthulhuArtefacts));
const CthulhuInsanity = dynamic(() => import("./CthulhuInsanity").then((m) => m.CthulhuInsanity));
const CthulhuClues = dynamic(() => import("./CthulhuClues").then((m) => m.CthulhuClues));
const CthulhuClocks = dynamic(() => import("./CthulhuClocks").then((m) => m.CthulhuClocks));
const CthulhuGenerators = dynamic(() => import("./CthulhuGenerators").then((m) => m.CthulhuGenerators));
const CthulhuAgenda = dynamic(() => import("./CthulhuAgenda").then((m) => m.CthulhuAgenda));
const CthulhuGuide = dynamic(() => import("./CthulhuGuide").then((m) => m.CthulhuGuide));

const A = "var(--accent)";

type Tab = "scenario" | "npc" | "initiative" | "insanity" | "clues" | "clocks" | "items" | "bestiary" | "generators" | "notes" | "agenda" | "guide" | "party";

function icon(d: string) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

const TABS: { id: Tab; label: string; icon: ReactNode }[] = [
  { id: "scenario",   label: "Cenário",       icon: icon("M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z") },
  { id: "npc",        label: "NPCs",          icon: icon("M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 7a4 4 0 1 0 0 0") },
  { id: "initiative", label: "Ordem de Ação", icon: icon("M12 22a10 10 0 1 0 0-20 M12 6v6l4 2") },
  { id: "insanity",   label: "Insanidade",    icon: icon("M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3 M12 17h.01 M12 22a10 10 0 1 0 0-20") },
  { id: "clues",      label: "Pistas",        icon: icon("M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.35-4.35") },
  { id: "clocks",     label: "Relógios",      icon: icon("M12 22a10 10 0 1 0 0-20 M12 12l5-3 M12 12V7") },
  { id: "items",      label: "Artefatos",     icon: icon("M12 2 15 8l6 1-5 5 1 7-6-3-6 3 1-7-5-5 6-1z") },
  { id: "bestiary",   label: "Bestiário",     icon: icon("M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z") },
  { id: "generators", label: "Geradores",     icon: icon("M5 3v4 M3 5h4 M6 17v4 M4 19h4 M13 3l3 6 6 1-5 5 1 7-5-3") },
  { id: "notes",      label: "Notas",         icon: icon("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 13h8 M8 17h8") },
  { id: "agenda",     label: "Agenda",        icon: icon("M8 2v4 M16 2v4 M3 8h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z") },
  { id: "party",      label: "Fichas de Jogadores", icon: icon("M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0 0 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75") },
  { id: "guide",      label: "Guia",          icon: icon("M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z") },
];

export default function CthulhuCenarioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session, status } = useSession();
  const router = useRouter();
  const { status: cStatus, api } = useCthulhuCampaign(id);
  const [tab, setTab] = useState<Tab>("scenario");

  if (status === "unauthenticated") { router.push("/login"); return null; }

  if (status === "loading" || cStatus === "loading") {
    return <div style={{ minHeight: "100vh", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}><Carregando /></div>;
  }

  if (cStatus === "notfound" || !api) {
    return (
      <div style={{ minHeight: "100vh", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <p style={{ color: "var(--text-muted)", fontSize: "1rem" }}>Cenário não encontrado.</p>
        <Link href="/dashboard/cthulhu/mestre" style={{ color: A, fontSize: "0.86rem", textDecoration: "none" }}>← Voltar ao Painel do Guardião</Link>
      </div>
    );
  }

  const c = api.campaign;

  return (
    <div style={{ ...systemVars("cthulhu"), minHeight: "100vh", background: "transparent" }}>
      <GuardianDiceRoller />
      <DashboardNav userName={session?.user?.name ?? session?.user?.email ?? "Guardião"} systemName={c.name} systemHref="/dashboard/cthulhu/mestre" backLabel="Cenários" accentColor="#8fd14f" />

      <main id="conteudo" style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 24px 80px" }}>
        <SystemHero system="cthulhu" eyebrow={<>Call of Cthulhu · Guardião<span className="sys-hero__tag">{ERA_LABEL[c.era] ?? c.era}</span></>} title={c.name}>
          <CampaignTabs tabs={TABS} value={tab} onChange={setTab} />
        </SystemHero>

        <div key={tab} className="mt-panel">
          {tab === "scenario"   && <CthulhuScenario api={api} />}
          {tab === "npc"        && <CthulhuNpcCreator api={api} />}
          {tab === "initiative" && <CthulhuInitiative api={api} />}
          {tab === "insanity"   && <CthulhuInsanity api={api} />}
          {tab === "clues"      && <CthulhuClues api={api} />}
          {tab === "clocks"     && <CthulhuClocks api={api} />}
          {tab === "items"      && <CthulhuArtefacts api={api} />}
          {tab === "bestiary"   && <CthulhuBestiary api={api} />}
          {tab === "generators" && <CthulhuGenerators api={api} />}
          {tab === "notes"      && <CthulhuSessionNotes api={api} />}
          {tab === "agenda"     && <CthulhuAgenda api={api} />}
  {tab === "party"      && <PartyTab api={api} system="cthulhu" campaignId={id} accentColor={"#8fd14f"} />}
  {tab === "guide"      && <CthulhuGuide />}
        </div>
      </main>
    </div>
  );
}
