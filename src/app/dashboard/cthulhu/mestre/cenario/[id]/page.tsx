"use client";

import { use, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  BookOpen, Brain, CalendarDays, Clock3, Gem, Eye, FileText, ListOrdered, Search,
  ScrollText, Skull, Sparkles, Swords, Users, UserRound,
} from "lucide-react";
import { Badge, PageHead } from "@/components/kit";
import { PartyTab } from "@/components/party/PartyTab";
import { ERA_LABEL } from "@/lib/cthulhu/cthulhuCampaignClient";
import { useCthulhuCampaign } from "@/lib/cthulhu/useCthulhuCampaign";
import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MesaWorkspace, type MesaGroup } from "@/components/mesa/MesaWorkspace";
import { MesaActions, MesaLoading, MesaMissing, MesaPulse } from "@/components/mesa/MesaFrame";

const NpcCreator = dynamic(() => import("./CthulhuNpcCreator").then((m) => m.CthulhuNpcCreator));
const Initiative = dynamic(() => import("./CthulhuInitiative").then((m) => m.CthulhuInitiative));
const Notes = dynamic(() => import("./CthulhuSessionNotes").then((m) => m.CthulhuSessionNotes));
const Bestiary = dynamic(() => import("./CthulhuBestiary").then((m) => m.CthulhuBestiary));
const Scenario = dynamic(() => import("./CthulhuScenario").then((m) => m.CthulhuScenario));
const Sessions = dynamic(() => import("./CthulhuSessions").then((m) => m.CthulhuSessions));
const Artefacts = dynamic(() => import("./CthulhuArtefacts").then((m) => m.CthulhuArtefacts));
const Insanity = dynamic(() => import("./CthulhuInsanity").then((m) => m.CthulhuInsanity));
const Clues = dynamic(() => import("./CthulhuClues").then((m) => m.CthulhuClues));
const Clocks = dynamic(() => import("./CthulhuClocks").then((m) => m.CthulhuClocks));
const Generators = dynamic(() => import("./CthulhuGenerators").then((m) => m.CthulhuGenerators));
const Agenda = dynamic(() => import("./CthulhuAgenda").then((m) => m.CthulhuAgenda));
const Guide = dynamic(() => import("./CthulhuGuide").then((m) => m.CthulhuGuide));
const Roller = dynamic(() => import("../../GuardianDiceRoller").then((m) => m.GuardianDiceRoller));

type Tab = "initiative" | "party" | "insanity" | "clocks" | "sessions" | "notes" | "scenario" | "clues" | "agenda"
  | "bestiary" | "npc" | "items" | "generators" | "guide";

const BACK = "/dashboard/cthulhu/mestre";

export default function CthulhuMesaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { status, api } = useCthulhuCampaign(id);
  const [tab, setTab] = useState<Tab>("scenario");

  if (status === "loading") return <MesaLoading />;
  if (status === "notfound" || !api) return <MesaMissing backHref={BACK} />;

  const c = api.campaign;
  const open = c.clocks.filter((k) => k.filled < k.segments).length;
  const groups: MesaGroup<Tab>[] = [
    { label: "Sessão", tabs: [
      { id: "initiative", label: "Iniciativa", icon: <ListOrdered />, count: c.combatants.length },
      { id: "party", label: "Investigadores", icon: <Users /> },
      { id: "insanity", label: "Insanidade", icon: <Brain />, count: c.insanity.length },
      { id: "clocks", label: "Relógios", icon: <Clock3 />, count: c.clocks.length },
      { id: "sessions", label: "Sessões", icon: <ScrollText />, count: c.sessions.length },
      { id: "notes", label: "Notas", icon: <FileText /> },
    ] },
    { label: "Mundo", tabs: [
      { id: "scenario", label: "Cenário", icon: <BookOpen /> },
      { id: "clues", label: "Pistas", icon: <Search />, count: c.clues.length },
      { id: "agenda", label: "Agenda", icon: <CalendarDays /> },
    ] },
    { label: "Ameaças", tabs: [
      { id: "bestiary", label: "Bestiário", icon: <Skull /> },
      { id: "npc", label: "NPCs", icon: <UserRound />, count: c.npcs.length },
    ] },
    { label: "Tesouro", tabs: [{ id: "items", label: "Artefatos", icon: <Gem />, count: c.items.length }] },
    { label: "Utilidades", tabs: [
      { id: "generators", label: "Geradores", icon: <Sparkles /> },
      { id: "guide", label: "Guia de regras", icon: <Swords /> },
    ] },
  ];

  const render = (t: Tab): ReactNode => {
    switch (t) {
      case "initiative": return <Initiative api={api} />;
      case "party": return <PartyTab api={api} system="cthulhu" campaignId={id} accentColor="#8fd14f" />;
      case "insanity": return <Insanity api={api} />;
      case "clocks": return <Clocks api={api} />;
      case "sessions": return <Sessions api={api} />;
      case "notes": return <Notes api={api} />;
      case "scenario": return <Scenario api={api} />;
      case "clues": return <Clues api={api} />;
      case "agenda": return <Agenda api={api} />;
      case "bestiary": return <Bestiary api={api} />;
      case "npc": return <NpcCreator api={api} />;
      case "items": return <Artefacts api={api} />;
      case "generators": return <Generators api={api} />;
      case "guide": return <Guide />;
    }
  };

  return (
    <div className="k-page k-page--wide">
      <PageHead
        eyebrow={<>Call of Cthulhu · Guardião</>}
        title={c.name}
        lead={<Badge tone="accent" icon={<Eye />}>{ERA_LABEL[c.era] ?? c.era}</Badge>}
        actions={<MesaActions backHref={BACK} />}
      />
      <MesaPulse items={[
        { label: "Na iniciativa", value: c.combatants.length, onClick: () => setTab("initiative") },
        { label: "Relógios abertos", value: open, sub: `de ${c.clocks.length}`, onClick: () => setTab("clocks") },
        { label: "Pistas reveladas", value: c.clues.filter((k) => k.discovered).length, sub: `de ${c.clues.length}`, onClick: () => setTab("clues") },
        { label: "Próxima sessão", value: c.nextSessionAt ? new Date(c.nextSessionAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }) : "—", onClick: () => setTab("agenda") },
      ]} />
      <MesaWorkspace groups={groups} value={tab} onChange={setTab} label="Ferramentas da mesa" render={render} />
      <DiceDrawer><Roller /></DiceDrawer>
    </div>
  );
}
