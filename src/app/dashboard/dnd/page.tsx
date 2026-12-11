import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RoleHubPage } from "@/components/dashboard/RoleHubPage";

// Menu sem dados do jogo: a aba guarda por 5 minutos e reabre na hora.
export const unstable_dynamicStaleTime = 300;

export default async function DndRolePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <RoleHubPage
      system="dnd"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="5ª Edição (SRD)"
      eyebrow="5ª Edição (SRD) · Compatível com a 5ª edição"
      title={<>Como você vai <span className="ui-hl">jogar</span>?</>}
      subtitle="Selecione seu papel nesta aventura. Jogador ou Mestre — cada um tem seu próprio painel."
      roles={[
        {
          label: "Jogador", subtitle: "Player Character", icon: "user",
          desc: "Crie e gerencie seus personagens. Preencha fichas interativas, acompanhe atributos, magias e equipamentos em tempo real.",
          href: "/dashboard/dnd/jogador", cta: "Entrar como Jogador",
        },
        {
          label: "Mestre", subtitle: "Game Master", icon: "book",
          desc: "Comande a aventura. Gerencie campanhas, crie NPCs, organize encontros e conduza histórias épicas.",
          href: "/dashboard/dnd/mestre", cta: "Entrar como Mestre",
        },
      ]}
    />
  );
}
