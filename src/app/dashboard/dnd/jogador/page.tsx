import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CharacterCard } from "@/components/dashboard/CharacterCard";
import { RACES } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { PlayerListPage } from "@/components/dashboard/PlayerListPage";

export default async function DndJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const characters = await prisma.character.findMany({
    where: { userId, system: { slug: "dnd" } },
    // `select` em vez de `include`: a ficha guarda listas inteiras em coluna Json
    // (perícias, rituais, armas, equipamento, anotações) e nada disso aparece no
    // cartão. Sem isto, o payload da lista carregava a ficha completa de cada
    // personagem só para mostrar raça, classe e nível.
    select: {
      id: true, name: true, portraitUrl: true,
      dndSheet: {
        select: {
          race: true, level: true,
          classes: { select: { className: true, level: true }, orderBy: { level: "desc" } },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <PlayerListPage
      system="dnd"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Meus Personagens"
      backLabel="5ª Edição"
      eyebrow="5ª Edição (SRD) · Compatível com a 5ª edição"
      titleLead="Meus"
      titleHighlight="Personagens"
      createLabel="Criar personagem"
      count={characters.length}
      emptyTitle="Nenhum personagem ainda"
      emptyText="Crie seu primeiro herói e comece a preencher sua ficha da 5ª Edição."
    >
      {characters.map((char) => {
        const sheet      = char.dndSheet;
        const firstClass = sheet?.classes?.[0];
        // A ficha guarda slugs ("anao/colina", "guerreiro"); o cartão mostra o nome.
        const [raceId, subraceId] = (sheet?.race ?? "").split("/");
        const raceDef = RACES.find((r) => r.id === raceId);
        const subraceDef = raceDef?.subraces.find((s) => s.id === subraceId);
        const raceLabel = raceDef ? (subraceDef ? `${raceDef.name} (${subraceDef.name})` : raceDef.name) : (sheet?.race ?? null);
        const classLabel = CLASSES.find((c) => c.id === firstClass?.className)?.name ?? firstClass?.className ?? null;
        return (
          <CharacterCard
            key={char.id}
            id={char.id}
            name={char.name}
            race={raceLabel}
            className={classLabel}
            level={firstClass?.level ?? sheet?.level ?? 1}
            portraitUrl={char.portraitUrl}
          />
        );
      })}
    </PlayerListPage>
  );
}
