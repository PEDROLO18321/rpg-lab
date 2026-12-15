"use client";

import { use, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {
  BookOpen, Brain, CalendarDays, Clock3, Coins, Gem, FileText, ListOrdered, Search,
  ScrollText, ShieldAlert, Skull, Sparkles, Swords, Users, UserRound,
} from "lucide-react";
import { Badge, PageHead } from "@/components/kit";
import { PartyTab } from "@/components/party/PartyTab";
import { TIER_LABEL } from "@/lib/ordem/ordemCampaignClient";
import { useOperacao } from "@/lib/ordem/useOperacao";
import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MesaWorkspace, type MesaGroup } from "@/components/mesa/MesaWorkspace";
import { MesaActions, MesaLoading, MesaMissing, MesaPulse } from "@/components/mesa/MesaFrame";

const NpcCreator = dynamic(() => import("./OrdemNpcCreator").then((m) => m.OrdemNpcCreator));
const Initiative = dynamic(() => import("./OrdemInitiative").then((m) => m.OrdemInitiative));
const Notes = dynamic(() => import("./OrdemSessionNotes").then((m) => m.OrdemSessionNotes));
const Bestiary = dynamic(() => import("./OrdemBestiary").then((m) => m.OrdemBestiary));
const Scenario = dynamic(() => import("./OrdemScenario").then((m) => m.OrdemScenario));
const Sessions = dynamic(() => import("./OrdemSessions").then((m) => m.OrdemSessions));
const Items = dynamic(() => import("./OrdemItems").then((m) => m.OrdemItems));
const Sanity = dynamic(() => import("./OrdemSanity").then((m) => m.OrdemSanity));
const Economy = dynamic(() => import("./OrdemEconomy").then((m) => m.OrdemEconomy));
const Clues = dynamic(() => import("./OrdemClues").then((m) => m.OrdemClues));
const Clocks = dynamic(() => import("./OrdemClocks").then((m) => m.OrdemClocks));
const Generators = dynamic(() => import("./OrdemGenerators").then((m) => m.OrdemGenerators));
const Agenda = dynamic(() => import("./OrdemAgenda").then((m) => m.OrdemAgenda));
const Guide = dynamic(() => import("./OrdemGuide").then((m) => m.OrdemGuide));
const Roller = dynamic(() => import("../../OrdemMasterDiceRoller").then((m) => m.OrdemMasterDiceRoller));

type Tab = "initiative" | "party" | "sanity" | "economy" | "clocks" | "sessions" | "notes" | "scenario" | "clues" | "agenda"
  | "bestiary" | "npc" | "items" | "generators" | "guide";

const BACK = "/dashboard/ordem/mestre";

export default function OrdemMesaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { status, api } = useOperacao(id);
  const [tab, setTab] = useState<Tab>("scenario");

  if (status === "loading") return <MesaLoading />;
  if (status === "notfound" || !api) return <MesaMissing backHref={BACK} />;

  const c = api.campaign;
  const open = c.clocks.filter((k) => k.filled < k.segments).length;
  const groups: MesaGroup<Tab>[] = [
    { label: "Sessão", tabs: [
      { id: "initiative", label: "Iniciativa", icon: <ListOrdered />, count: c.combatants.length },
      { id: "party", label: "Agentes", icon: <Users /> },
      { id: "sanity", label: "Sanidade", icon: <Brain />, count: c.sanity.length },
      { id: "economy", label: "Prestígio", icon: <Coins />, count: c.rewards.length },
      { id: "clocks", label: "Relógios", icon: <Clock3 />, count: c.clocks.length },
      { id: "sessions", label: "Sessões", icon: <ScrollText />, count: c.sessions.length },
      { id: "notes", label: "Notas", icon: <FileText /> },
    ] },
    { label: "Mundo", tabs: [
      { id: "scenario", label: "Cena e Membrana", icon: <BookOpen /> },
      { id: "clues", label: "Pistas", icon: <Search />, count: c.clues.length },
      { id: "agenda", label: "Agenda", icon: <CalendarDays /> },
    ] },
    { label: "Ameaças", tabs: [
      { id: "bestiary", label: "Bestiário", icon: <Skull /> },
      { id: "npc", label: "NPCs", icon: <UserRound />, count: c.npcs.length },
    ] },
    { label: "Tesouro", tabs: [{ id: "items", label: "Itens", icon: <Gem />, count: c.items.length }] },
    { label: "Utilidades", tabs: [
      { id: "generators", label: "Geradores", icon: <Sparkles /> },
      { id: "guide", label: "Guia de regras", icon: <Swords /> },
    ] },
  ];

  const render = (t: Tab): ReactNode => {
    switch (t) {
      case "initiative": return <Initiative api={api} />;
      case "party": return <PartyTab api={api} system="ordem" campaignId={id} accentColor="#d4d4d4" />;
      case "sanity": return <Sanity api={api} />;
      case "economy": return <Economy api={api} />;
      case "clocks": return <Clocks api={api} />;
      case "sessions": return <Sessions api={api} />;
      case "notes": return <Notes api={api} />;
      case "scenario": return <Scenario api={api} />;
      case "clues": return <Clues api={api} />;
      case "agenda": return <Agenda api={api} />;
      case "bestiary": return <Bestiary api={api} />;
      case "npc": return <NpcCreator api={api} />;
      case "items": return <Items api={api} />;
      case "generators": return <Generators api={api} />;
      case "guide": return <Guide />;
    }
  };

  return (
    <div className="k-page k-page--wide">
      <PageHead
        eyebrow="Ordem Paranormal · Mestre"
        title={c.name}
        lead={<Badge tone="accent" icon={<ShieldAlert />}>{TIER_LABEL[c.tier]}</Badge>}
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
