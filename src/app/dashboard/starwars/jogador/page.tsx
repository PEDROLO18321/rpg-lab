import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { parseJsonField } from "@/lib/characterTransfer";
import { prisma } from "@/lib/prisma";
import { StarWarsCharacterCard } from "@/components/dashboard/StarWarsCharacterCard";
import { PlayerListPage } from "@/components/dashboard/PlayerListPage";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { CLASS_BY_ID } from "@/lib/starwars/classes";

export default async function StarWarsJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const characters = await prisma.character.findMany({
    where: { userId, system: { slug: "starwars" } },
    // `select` em vez de `include`: a ficha guarda listas inteiras em coluna Json
    // (perícias, rituais, armas, equipamento, anotações) e nada disso aparece no
    // cartão. Sem isto, o payload da lista carregava a ficha completa de cada
    // personagem só para mostrar espécie, classe, nível e PV.
    select: {
      id: true, name: true, portraitUrl: true,
      starWarsSheet: { select: { species: true, classes: true, level: true, pvCurrent: true, pvMax: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <PlayerListPage
      system="starwars"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Meus Personagens"
      backLabel="Star Wars"
      eyebrow="Star Wars: Além da Fronteira"
      titleLead="Meus"
      titleHighlight="Personagens"
      createLabel="Criar personagem"
      count={characters.length}
      emptyTitle="Nenhum personagem ainda"
      emptyText="Crie seu primeiro personagem e comece a explorar as Regiões Desconhecidas."
    >
      {characters.map((char) => {
        const sheet = char.starWarsSheet;
        const species = sheet?.species ? SPECIES_BY_ID[sheet.species]?.name ?? null : null;
        const classLevels = parseJsonField<Record<string, number>>(sheet?.classes, {});
        const primaryClassId = Object.keys(classLevels)[0];
        const cls = primaryClassId ? CLASS_BY_ID[primaryClassId]?.name ?? null : null;
        return (
          <StarWarsCharacterCard
            key={char.id}
            id={char.id}
            name={char.name}
            species={species}
            className={cls}
            level={sheet?.level ?? 1}
            pvCurrent={sheet?.pvCurrent ?? 0}
            pvMax={sheet?.pvMax ?? 1}
            portraitUrl={char.portraitUrl}
          />
        );
      })}
    </PlayerListPage>
  );
}
