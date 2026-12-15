"use client";

import { use, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import {
  ArrowLeft, BookMarked, BookOpen, CalendarDays, Gem, NotebookPen, Search,
  Skull, Sparkles, Swords, Timer, UserRound, Users,
} from "lucide-react";
import { Badge, ButtonLink, Empty, Page, PageHead, Panel, Skeleton } from "@/components/kit";
import { PartyTab } from "@/components/party/PartyTab";
import { useCyberpunkCampaign } from "@/lib/cyberpunk/useCyberpunkCampaign";
import { CyberpunkMasterDiceRoller } from "../../CyberpunkMasterDiceRoller";
import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MesaWorkspace, type MesaGroup } from "@/components/mesa/MesaWorkspace";

const NpcCreator = dynamic(() => import("./NpcCreator").then((m) => m.NpcCreator));
const CyberpunkBestiary = dynamic(() => import("./CyberpunkBestiary").then((m) => m.CyberpunkBestiary));
const InitiativeTracker = dynamic(() => import("./InitiativeTracker").then((m) => m.InitiativeTracker));
const SessionNotes = dynamic(() => import("./SessionNotes").then((m) => m.SessionNotes));
const CampaignStory = dynamic(() => import("./CampaignStory").then((m) => m.CampaignStory));
const CampaignItems = dynamic(() => import("./CampaignItems").then((m) => m.CampaignItems));
const CampaignClues = dynamic(() => import("./CampaignClues").then((m) => m.CampaignClues));
const CampaignClocks = dynamic(() => import("./CampaignClocks").then((m) => m.CampaignClocks));
const CampaignAgenda = dynamic(() => import("./CampaignAgenda").then((m) => m.CampaignAgenda));
const CampaignGenerators = dynamic(() => import("./CampaignGenerators").then((m) => m.CampaignGenerators));
const CyberpunkGuide = dynamic(() => import("./CyberpunkGuide").then((m) => m.CyberpunkGuide));

type Tab = "initiative" | "notes" | "clocks" | "party" | "story" | "clues" | "agenda" | "bestiary" | "npc" | "items" | "generators" | "guide";

export default function CyberpunkMesaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { status } = useSession();
  const router = useRouter();
  const { status: cStatus, api } = useCyberpunkCampaign(id);
  const [tab, setTab] = useState<Tab>("initiative");

  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);

  if (status === "loading" || status === "unauthenticated" || cStatus === "loading") {
    return (
      <Page width="wide">
        <Skeleton h={72} w="60%" />
        <div className="k-ws"><Skeleton h={420} /><Skeleton h={420} /></div>
      </Page>
    );
  }

  if (cStatus === "notfound" || !api) {
    return (
      <Page width="narrow">
        <Panel tone="ring">
          <Empty
            icon={<Search />}
            title="Essa mesa não está aqui"
            action={<ButtonLink href="/dashboard/cyberpunk/mestre" variant="primary" icon={<ArrowLeft />}>Voltar às mesas</ButtonLink>}
          >
            Ela pode ter sido excluída ou pertencer a outra conta. Volte à lista para escolher uma das suas.
          </Empty>
        </Panel>
      </Page>
    );
  }

  const c = api.campaign;
  const when = c.nextSessionAt ? new Date(c.nextSessionAt).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : null;

  const groups: MesaGroup<Tab>[] = [
    { label: "Sessão", tabs: [
      { id: "initiative", label: "Iniciativa", icon: <Swords />, count: c.combatants.length },
      { id: "notes", label: "Notas", icon: <NotebookPen /> },
      { id: "clocks", label: "Relógios", icon: <Timer />, count: c.clocks.length },
      { id: "party", label: "Jogadores", icon: <Users /> },
    ] },
    { label: "Mundo", tabs: [
      { id: "story", label: "História", icon: <BookOpen />, count: c.sessions.length },
      { id: "clues", label: "Pistas", icon: <Search />, count: c.clues.length },
      { id: "agenda", label: "Agenda", icon: <CalendarDays /> },
    ] },
    { label: "Ameaças", tabs: [
      { id: "bestiary", label: "Bestiário", icon: <Skull /> },
      { id: "npc", label: "NPCs", icon: <UserRound />, count: c.npcs.length },
    ] },
    { label: "Tesouro", tabs: [
      { id: "items", label: "Itens", icon: <Gem />, count: c.items.length },
    ] },
    { label: "Utilidades", tabs: [
      { id: "generators", label: "Geradores", icon: <Sparkles /> },
      { id: "guide", label: "Guia", icon: <BookMarked /> },
    ] },
  ];

  const render = (tab: Tab): ReactNode => {
    switch (tab) {
      case "initiative": return <InitiativeTracker api={api} />;
      case "notes": return <SessionNotes api={api} />;
      case "clocks": return <CampaignClocks api={api} />;
      case "party": return <PartyTab api={api} system="cyberpunk" campaignId={id} accentColor="var(--accent)" />;
      case "story": return <CampaignStory api={api} />;
      case "clues": return <CampaignClues api={api} />;
      case "agenda": return <CampaignAgenda api={api} />;
      case "bestiary": return <CyberpunkBestiary api={api} />;
      case "npc": return <NpcCreator api={api} />;
      case "items": return <CampaignItems api={api} />;
      case "generators": return <CampaignGenerators api={api} />;
      case "guide": return <CyberpunkGuide />;
    }
  };

  return (
    <Page width="wide">
      <PageHead
        eyebrow="Mesa · Cyberpunk RED"
        title={c.name}
        lead={when ? undefined : "Tudo o que você precisa durante a sessão fica nas abas ao lado."}
        actions={<ButtonLink href="/dashboard/cyberpunk/mestre" variant="ghost" icon={<ArrowLeft />}>Todas as mesas</ButtonLink>}
      />
      {when && (
        <div className="cpm-ws__facts">
          <Badge tone="gold" icon={<CalendarDays />}>Próxima sessão: {when}</Badge>
        </div>
      )}
      <MesaWorkspace groups={groups} value={tab} onChange={setTab} label="Ferramentas da mesa" render={render} />
      <DiceDrawer><CyberpunkMasterDiceRoller /></DiceDrawer>
    </Page>
  );
}
