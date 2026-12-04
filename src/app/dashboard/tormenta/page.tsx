import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RoleHubPage } from "@/components/dashboard/RoleHubPage";

// Menu sem dados do jogo: a aba guarda por 5 minutos e reabre na hora.
export const unstable_dynamicStaleTime = 300;

export default async function TormentaRolePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <RoleHubPage
      system="tormenta"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Tormenta 20"
      eyebrow="Tormenta 20 · O RPG Nacional"
      title={<>Como você vai <span className="ui-hl">jogar</span>?</>}
      subtitle="Selecione seu papel em Arton. Jogador ou Mestre — cada um tem seu próprio painel."
      roles={[
        {
          label: "Jogador", subtitle: "Player Character", icon: "user",
          desc: "Crie e gerencie seus heróis de Arton. Preencha fichas interativas, acompanhe atributos, magias e equipamentos em tempo real.",
          href: "/dashboard/tormenta/jogador", cta: "Entrar como Jogador",
        },
        {
          label: "Mestre", subtitle: "Contador de Histórias", icon: "book",
          desc: "Comande a aventura em Arton. Gerencie campanhas, crie NPCs e ameaças, e conduza histórias contra a Tormenta.",
          href: "/dashboard/tormenta/mestre", cta: "Entrar como Mestre",
        },
      ]}
    />
  );
}
