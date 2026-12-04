import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RoleHubPage } from "@/components/dashboard/RoleHubPage";

// Menu sem dados do jogo: a aba guarda por 5 minutos e reabre na hora.
export const unstable_dynamicStaleTime = 300;

export default async function StarWarsRolePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <RoleHubPage
      system="starwars"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Star Wars: Além da Fronteira"
      eyebrow="Star Wars: Além da Fronteira · Sistema Autoral"
      title={<>Como você vai <span className="ui-hl">jogar</span>?</>}
      subtitle="Selecione seu papel nas Regiões Desconhecidas. Jogador ou Mestre — cada um tem seu próprio painel."
      roles={[
        {
          label: "Jogador", subtitle: "Player Character", icon: "user",
          desc: "Crie e gerencie seus personagens da galáxia. Espécie, planeta, caminho, classe e progressão até o nível 2000.",
          href: "/dashboard/starwars/jogador", cta: "Entrar como Jogador",
        },
        {
          label: "Mestre", subtitle: "Condutor da Campanha", icon: "book",
          desc: "Comande a campanha nas Regiões Desconhecidas. Crie NPCs, gerencie combate e conduza a história do grupo.",
          href: "/dashboard/starwars/mestre", cta: "Entrar como Mestre",
        },
      ]}
    />
  );
}
