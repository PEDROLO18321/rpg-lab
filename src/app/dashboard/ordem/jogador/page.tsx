import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AgentCard } from "@/components/dashboard/AgentCard";
import { PlayerListPage } from "@/components/dashboard/PlayerListPage";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";

export default async function OrdemJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const characters = await prisma.character.findMany({
    where: { userId, system: { slug: "ordem" } },
    // `select` em vez de `include`: a ficha guarda listas inteiras em coluna Json
    // (perícias, rituais, armas, equipamento, anotações) e nada disso aparece no
    // cartão. Sem isto, o payload da lista carregava a ficha completa de cada
    // personagem só para mostrar classe, origem, NEX e sanidade.
    select: {
      id: true, name: true, portraitUrl: true,
      ordemSheet: { select: { className: true, origin: true, nex: true, sanCurrent: true, sanMax: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <PlayerListPage
      system="ordem"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Meus Agentes"
      backLabel="Ordem Paranormal"
      eyebrow="Ordem Paranormal · Versão 1.3"
      titleLead="Meus"
      titleHighlight="Agentes"
      createLabel="Criar agente"
      count={characters.length}
      emptyTitle="Nenhum agente ainda"
      emptyText="Recrute seu primeiro agente e monte a ficha para enfrentar o Outro Lado."
    >
      {characters.map((char) => (
        <AgentCard
          key={char.id}
          id={char.id}
          name={char.name}
          className={char.ordemSheet?.className ?? null}
          origin={char.ordemSheet?.origin ? (ORIGIN_BY_ID[char.ordemSheet.origin]?.name ?? null) : null}
          nex={char.ordemSheet?.nex ?? 5}
          sanCurrent={char.ordemSheet?.sanCurrent ?? 0}
          sanMax={char.ordemSheet?.sanMax ?? 1}
          portraitUrl={char.portraitUrl}
        />
      ))}
    </PlayerListPage>
  );
}
