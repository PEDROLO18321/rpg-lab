import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CyberpunkCharacterCard } from "@/components/dashboard/CyberpunkCharacterCard";
import { PlayerListPage } from "@/components/dashboard/PlayerListPage";
import { getRole } from "@/lib/cyberpunk/data";

export default async function CyberpunkJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const characters = await prisma.character.findMany({
    where: { userId, system: { slug: "cyberpunk" } },
    // `select` em vez de `include`: a ficha guarda listas inteiras em coluna Json
    // (perícias, armas, ciberware, equipamento, lifepath) e nada disso aparece no
    // cartão. Sem isto, o payload da lista carregava a ficha completa de cada
    // personagem só para mostrar papel, HP e Humanidade.
    select: {
      id: true, name: true, portraitUrl: true,
      cyberpunkSheet: { select: { role: true, roleRank: true, hpCurrent: true, hpMax: true, humanity: true, humanityMax: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <PlayerListPage
      system="cyberpunk"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Meus Edgerunners"
      backLabel="Cyberpunk RED"
      eyebrow="Cyberpunk RED · Night City 2045"
      titleLead="Meus"
      titleHighlight="Edgerunners"
      createLabel="Criar edgerunner"
      count={characters.length}
      emptyTitle="Nenhum edgerunner ainda"
      emptyText="Crie seu primeiro edgerunner e entre em Night City."
    >
      {characters.map((char) => (
        <CyberpunkCharacterCard
          key={char.id}
          id={char.id}
          name={char.name}
          roleName={char.cyberpunkSheet ? getRole(char.cyberpunkSheet.role)?.name ?? char.cyberpunkSheet.role : null}
          roleRank={char.cyberpunkSheet?.roleRank ?? 4}
          hpCurrent={char.cyberpunkSheet?.hpCurrent ?? 0}
          hpMax={char.cyberpunkSheet?.hpMax ?? 35}
          humanity={char.cyberpunkSheet?.humanity ?? 0}
          humanityMax={char.cyberpunkSheet?.humanityMax ?? 50}
          portraitUrl={char.portraitUrl}
        />
      ))}
    </PlayerListPage>
  );
}
