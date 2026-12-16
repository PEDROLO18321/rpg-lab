"use client";

import { use, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import { BookMarked, BookOpen, Bug, CalendarDays, Drama, Hourglass, KeyRound, NotebookPen, Package, Swords, Users, WandSparkles, Map } from "lucide-react";
import { Badge, ButtonLink, Empty, Page, PageHead } from "@/components/kit";
import { PartyTab } from "@/components/party/PartyTab";
import { useDndCampaign } from "@/lib/dnd/useDndCampaign";
import { useDndEdition } from "@/lib/dnd/edition";
import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MesaWorkspace, type MesaGroup } from "@/components/mesa/MesaWorkspace";
import { MasterDiceRoller } from "../../MasterDiceRoller";
import { ToolHead } from "../../mesa-ui";
import { MesaLoading } from "@/components/mesa/MesaFrame";

const NpcCreator = dynamic(() => import("./NpcCreator").then((m) => m.NpcCreator));
const InitiativeTracker = dynamic(() => import("./InitiativeTracker").then((m) => m.InitiativeTracker));
const SessionNotes = dynamic(() => import("./SessionNotes").then((m) => m.SessionNotes));
const Bestiary = dynamic(() => import("./Bestiary").then((m) => m.Bestiary));
const CampaignStory = dynamic(() => import("./CampaignStory").then((m) => m.CampaignStory));
const CampaignItems = dynamic(() => import("./CampaignItems").then((m) => m.CampaignItems));
const CampaignClues = dynamic(() => import("./CampaignClues").then((m) => m.CampaignClues));
const CampaignClocks = dynamic(() => import("./CampaignClocks").then((m) => m.CampaignClocks));
const CampaignGenerators = dynamic(() => import("./CampaignGenerators").then((m) => m.CampaignGenerators));
const CampaignAgenda = dynamic(() => import("./CampaignAgenda").then((m) => m.CampaignAgenda));
const CampaignGuide = dynamic(() => import("./CampaignGuide").then((m) => m.CampaignGuide));

type Tab = "story" | "items" | "npc" | "initiative" | "clues" | "clocks" | "bestiary" | "generators" | "notes" | "agenda" | "guide" | "party";

export default function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { status } = useSession();
  const router = useRouter();
  const edition = useDndEdition();
  const { status: cStatus, api } = useDndCampaign(id);
  const [tab, setTab] = useState<Tab>("story");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status === "unauthenticated") return null;

  if (status === "loading" || cStatus === "loading") {
    return <MesaLoading />;
  }

  if (cStatus === "notfound" || !api) {
    return (
      <Page width="narrow">
        <Empty
          icon={<Map />}
          title="Essa mesa não existe"
          action={<ButtonLink href={`${edition.base}/mestre`} variant="primary">Ver todas as mesas</ButtonLink>}
        >
          O link pode estar errado ou a mesa foi excluída. Volte à lista para abrir outra.
        </Empty>
      </Page>
    );
  }

  const c = api.campaign;
  const next = c.nextSessionAt ? new Date(c.nextSessionAt) : null;
  const revealed = c.clues.filter((x) => x.discovered).length;

  const groups: MesaGroup<Tab>[] = [
    { label: "Sessão", tabs: [
      { id: "initiative", label: "Combate", icon: <Swords />, count: c.combatants.length },
      { id: "notes", label: "Notas", icon: <NotebookPen /> },
      { id: "clocks", label: "Relógios", icon: <Hourglass />, count: c.clocks.length },
      { id: "party", label: "Jogadores", icon: <Users /> },
    ] },
    { label: "Mundo", tabs: [
      { id: "story", label: "Enredo", icon: <BookOpen />, count: c.sessions.length },
      { id: "clues", label: "Pistas", icon: <KeyRound />, count: c.clues.length },
      { id: "agenda", label: "Agenda", icon: <CalendarDays /> },
    ] },
    { label: "Ameaças", tabs: [
      { id: "bestiary", label: "Bestiário", icon: <Bug /> },
      { id: "npc", label: "NPCs", icon: <Drama />, count: c.npcs.length },
    ] },
    { label: "Tesouro", tabs: [
      { id: "items", label: "Itens", icon: <Package />, count: c.items.length },
    ] },
    { label: "Utilidades", tabs: [
      { id: "generators", label: "Geradores", icon: <WandSparkles /> },
      { id: "guide", label: "Guia", icon: <BookMarked /> },
    ] },
  ];

  const render = (t: Tab): ReactNode => {
    switch (t) {
      case "story": return <CampaignStory api={api} />;
      case "npc": return <NpcCreator api={api} />;
      case "initiative": return <InitiativeTracker api={api} />;
      case "clues": return <CampaignClues api={api} />;
      case "clocks": return <CampaignClocks api={api} />;
      case "items": return <CampaignItems api={api} />;
      case "bestiary": return <Bestiary api={api} />;
      case "generators": return <CampaignGenerators api={api} />;
      case "notes": return <SessionNotes api={api} />;
      case "agenda": return <CampaignAgenda api={api} />;
      case "guide": return <CampaignGuide />;
      case "party": return (
          <div className="mz-tool">
            <ToolHead icon={<Users />} title="Jogadores" lead="As fichas dos personagens que entraram na mesa, com vitais e atributos à vista." />
            <PartyTab api={api} system={edition.id} campaignId={id} accentColor="#f5a524" />
          </div>
        );
    }
  };

  return (
    <Page width="wide">
      <PageHead
        eyebrow={`${edition.name} · Mesa`}
        title={c.name}
        lead={
          <span className="k-row">
            <Badge tone={next ? "accent" : "neutral"} icon={<CalendarDays />}>
              {next ? next.toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Sem sessão marcada"}
            </Badge>
            <Badge>{c.sessions.length} {c.sessions.length === 1 ? "sessão" : "sessões"}</Badge>
            {c.clues.length > 0 && <Badge tone="good">{revealed}/{c.clues.length} pistas reveladas</Badge>}
          </span>
        }
        actions={<ButtonLink href={`${edition.base}/mestre`} variant="ghost" size="sm">Todas as mesas</ButtonLink>}
      />

      <MesaWorkspace groups={groups} value={tab} onChange={setTab} label="Ferramentas da mesa" render={render} />

      <DiceDrawer><MasterDiceRoller /></DiceDrawer>
    </Page>
  );
}
