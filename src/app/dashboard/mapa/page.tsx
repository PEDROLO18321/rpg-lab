import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { FREE_TABLE, listTables } from "@/lib/map/service";
import "@/components/map/map.css";

export const metadata = { title: "Mapa · RPG Lab" };

const scenes = (n: number) => (n === 0 ? "Nenhuma cena ainda" : n === 1 ? "1 cena" : `${n} cenas`);

export default async function MapasPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { campaigns, free } = await listTables(session.user.id);

  return (
    <div style={{ minHeight: "100vh" }}>
      <DashboardNav userName={session.user.name ?? session.user.email ?? "Usuário"} systemName="Mapa" systemHref="/" backLabel="Início" />
      <main id="conteudo" className="mapas">
        <PageHeader
          eyebrow="Mesa 2D" title={<>Abra uma <span className="ui-hl">campanha</span></>}
          subtitle="Os personagens, NPCs, itens e pistas dela ficam prontos para arrastar no mapa."
        />
        <div className="mapas__grid">
          {campaigns.map((c) => (
            <Link key={c.id} href={`/dashboard/mapa/${c.id}`} className="ui-card ui-card--pad-none ui-card--interactive mapas__card" style={systemVars(c.system)}>
              <span className="mapas__art"><Image src={SYSTEM_ART[c.system]} alt="" fill sizes="(max-width: 640px) 100vw, 340px" /></span>
              <span className="mapas__text">
                <small>{SYSTEM_NAME[c.system]}</small>
                <b>{c.name}</b>
                <span>{scenes(c.scenes)}</span>
              </span>
            </Link>
          ))}
          <Link href={`/dashboard/mapa/${FREE_TABLE}`} className="ui-card ui-card--pad-none ui-card--interactive mapas__card">
            <span className="mapas__art mapas__art--free"><Icon name="map" size={32} /></span>
            <span className="mapas__text">
              <small>Sem campanha</small>
              <b>Mesa livre</b>
              <span>{free ? scenes(free) : "Use as suas fichas e peças avulsas"}</span>
            </span>
          </Link>
        </div>
        {campaigns.length === 0 && <p className="mapas__hint">Você ainda não tem campanha. Crie uma na área do Mestre de qualquer sistema, no <Link href="/dashboard">Laboratório</Link>.</p>}
      </main>
    </div>
  );
}
