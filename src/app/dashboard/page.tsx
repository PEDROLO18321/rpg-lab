import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { prisma } from "@/lib/prisma";
import { SYSTEM_ART, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import type { PlaySystem } from "@/components/play/theme";
import { DiceTrayLazy } from "@/components/dashboard/DiceTrayLazy";
import "@/components/dashboard/dashboard-ui.css";

const SYSTEMS: Record<PlaySystem, { name: string; edition: string; description: string }> = {
  dnd: {
    name: "5ª Edição (SRD)",
    edition: "Compatível com a 5ª edição",
    description:
      "Fantasia heroica com as regras abertas do SRD 5.1. Crie heróis, explore masmorras e enfrente dragões com o clássico sistema d20.",
  },
  cthulhu: {
    name: "Call of Cthulhu",
    edition: "7ª Edição",
    description:
      "Horror cósmico e investigação. Enfrente criaturas além da compreensão humana e preserve — ou perca — sua sanidade.",
  },
  ordem: {
    name: "Ordem Paranormal",
    edition: "Versão 1.3",
    description:
      "Agentes enfrentam o Outro Lado numa narrativa de horror e mistério. Sistema de sanidade, traumas e poderes paranormais.",
  },
  tormenta: {
    name: "Tormenta 20",
    edition: "Edição 2020",
    description:
      "O RPG nacional de maior sucesso. Fantasia épica com sabor brasileiro, magia, deuses e o caos da Tormenta.",
  },
  cyberpunk: {
    name: "Cyberpunk RED",
    edition: "Night City, 2045",
    description:
      "Edgerunners vivendo no limite em Night City. Ciberware que custa Humanidade, netrunning, tiroteios letais e a Era do Vermelho.",
  },
  starwars: {
    name: "Star Wars: Além da Fronteira",
    edition: "Sistema Autoral",
    description:
      "Sistema de RPG autoral numa linha do tempo alternativa, focado na exploração das Regiões Desconhecidas. 35 espécies, 18 classes e progressão até o nível 2000.",
  },
};

// Ícone de cada sistema no selo do cartão: identidade sem depender só da arte.
const SYSTEM_ICON: Record<PlaySystem, IconName> = {
  dnd: "sword", cthulhu: "moon", ordem: "eye", tormenta: "flame", cyberpunk: "zap", starwars: "rocket",
};

// Menu sem dados do jogo: a aba guarda por 5 minutos e reabre na hora.
export const unstable_dynamicStaleTime = 300;

// Página de servidor: precisa da sessão para a barra de topo (usuário e sair),
// que as demais telas do laboratório já tinham e esta não.
export default async function SystemSelectPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  // Contagem de fichas por sistema para o selo do cartão; só o slug é lido.
  const owned = await prisma.character.findMany({
    where: { userId: session.user.id },
    select: { system: { select: { slug: true } } },
  });
  const counts: Partial<Record<string, number>> = {};
  for (const c of owned) counts[c.system.slug] = (counts[c.system.slug] ?? 0) + 1;

  return (
    <div style={{ minHeight: "100vh", background: "transparent" }}>
      <DashboardNav
        userName={session.user.name ?? session.user.email ?? "Usuário"}
        systemName="Escolher sistema"
        systemHref="/"
        backLabel="Início"
      />

      <main id="conteudo" style={{ maxWidth: 1100, margin: "0 auto", padding: "56px 24px 96px" }}>
        <PageHeader
          align="center"
          eyebrow="RPG Lab"
          title={<>Escolha o <span className="ui-hl">sistema</span></>}
          subtitle="Selecione o sistema de RPG que deseja utilizar."
        />

        <div className="sys-grid">
          {SYSTEM_ORDER.map((id, i) => {
            const sys = SYSTEMS[id];
            const total = counts[id] ?? 0;
            return (
              // O accent do cartão é o do sistema: o wrapper só carrega as variáveis.
              <div key={id} style={{ ...systemVars(id), animationDelay: `${i * 70}ms` }} className="sys-cell">
                <Tilt3D max={6} style={{ width: "100%" }}>
                  <Card variant="interactive" padding="none" className="syscard">
                    <div className="syscard__art">
                      <Image
                        src={SYSTEM_ART[id]}
                        alt=""
                        fill
                        style={{ objectFit: "cover", objectPosition: "center top" }}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
                      />
                      <div className="syscard__shade" aria-hidden />
                      <span className="syscard__seal" aria-hidden><Icon name={SYSTEM_ICON[id]} size={24} /></span>
                      <span className="syscard__count">
                        <Badge tone={total > 0 ? "accent" : "neutral"}>
                          {total === 0 ? "Sem fichas" : `${total} ${total === 1 ? "ficha" : "fichas"}`}
                        </Badge>
                      </span>
                    </div>
                    <div className="syscard__body">
                      <p className="syscard__edition">{sys.edition}</p>
                      <h2 className="syscard__name">
                        {/* Link esticado: o ::after cobre o cartão todo, então o clique
                            em qualquer ponto entra no sistema sem aninhar âncoras. */}
                        <Link prefetch href={`/dashboard/${id}`} className="syscard__link">{sys.name}</Link>
                      </h2>
                      <p className="syscard__desc">{sys.description}</p>
                      <div className="syscard__foot">
                        <span className="syscard__enter">Entrar<Icon name="arrowRight" size={16} /></span>
                        <Link href={`/system/${id}`} className="syscard__guide">
                          <Icon name="book" size={16} />Guia
                        </Link>
                      </div>
                    </div>
                  </Card>
                </Tilt3D>
              </div>
            );
          })}
        </div>

        <Link href="/dashboard/ia" className="ia-banner">
          <span className="ia-banner__icon"><Icon name="sparkles" size={24} /></span>
          <span className="ia-banner__text">
            <strong>Mestre IA</strong>
            <span>Use a chave da sua IA para ter ideias de campanha, histórias de personagem ou jogar uma aventura rápida.</span>
          </span>
          <Icon name="arrowRight" size={20} />
        </Link>

        <DiceTrayLazy />
      </main>
    </div>
  );
}
