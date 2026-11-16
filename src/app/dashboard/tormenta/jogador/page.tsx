import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TormentaCharacterCard } from "@/components/dashboard/TormentaCharacterCard";
import { PlayerListPage } from "@/components/dashboard/PlayerListPage";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";

export default async function TormentaJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const characters = await prisma.character.findMany({
    where: { userId, system: { slug: "tormenta20" } },
    // `select` em vez de `include`: a ficha guarda listas inteiras em coluna Json
    // (perícias, rituais, armas, equipamento, anotações) e nada disso aparece no
    // cartão. Sem isto, o payload da lista carregava a ficha completa de cada
    // personagem só para mostrar raça, classe, nível e PV.
    select: {
      id: true, name: true, portraitUrl: true,
      tormentaSheet: { select: { race: true, className: true, level: true, pvCurrent: true, pvMax: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <PlayerListPage
      system="tormenta"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Meus Heróis"
      backLabel="Tormenta 20"
      eyebrow="Tormenta 20 · Edição 2020"
      titleLead="Meus"
      titleHighlight="Heróis"
      createLabel="Criar personagem"
      count={characters.length}
      emptyTitle="Nenhum herói ainda"
      emptyText="Crie seu primeiro herói e comece a preencher sua ficha de Tormenta 20."
    >
      {characters.map((char) => {
        const sheet = char.tormentaSheet;
        const race = sheet?.race ? RACE_BY_ID[sheet.race]?.name ?? null : null;
        const cls = sheet?.className ? CLASS_BY_ID[sheet.className]?.name ?? null : null;
        return (
          <TormentaCharacterCard
            key={char.id}
            id={char.id}
            name={char.name}
            race={race}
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
