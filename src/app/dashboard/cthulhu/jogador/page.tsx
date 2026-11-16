import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InvestigatorCard } from "@/components/dashboard/InvestigatorCard";
import { OCCUPATIONS } from "@/lib/cthulhu/data";
import { PlayerListPage } from "@/components/dashboard/PlayerListPage";

export default async function CthulhuJogadorPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  const characters = await prisma.character.findMany({
    where: { userId, system: { slug: "cthulhu" } },
    // `select` em vez de `include`: a ficha guarda listas inteiras em coluna Json
    // (perícias, rituais, armas, equipamento, anotações) e nada disso aparece no
    // cartão. Sem isto, o payload da lista carregava a ficha completa de cada
    // personagem só para mostrar ocupação, era, idade e sanidade.
    select: {
      id: true, name: true, portraitUrl: true,
      cthulhuSheet: { select: { occupation: true, era: true, age: true, sanCurrent: true, sanMax: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <PlayerListPage
      system="cthulhu"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Meus Investigadores"
      backLabel="Call of Cthulhu"
      eyebrow="Call of Cthulhu · 7ª Edição"
      titleLead="Meus"
      titleHighlight="Investigadores"
      createLabel="Criar investigador"
      count={characters.length}
      emptyTitle="Nenhum investigador ainda"
      emptyText="Crie seu primeiro investigador e prepare-se para o que espreita nas sombras."
    >
      {characters.map((char) => (
        <InvestigatorCard
          key={char.id}
          id={char.id}
          name={char.name}
          occupation={OCCUPATIONS.find((o) => o.id === char.cthulhuSheet?.occupation)?.name ?? char.cthulhuSheet?.occupation ?? null}
          era={char.cthulhuSheet?.era ?? null}
          age={char.cthulhuSheet?.age ?? null}
          sanCurrent={char.cthulhuSheet?.sanCurrent ?? 50}
          sanMax={char.cthulhuSheet?.sanMax ?? 99}
          portraitUrl={char.portraitUrl}
        />
      ))}
    </PlayerListPage>
  );
}
