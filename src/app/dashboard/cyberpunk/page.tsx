import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RoleHubPage } from "@/components/dashboard/RoleHubPage";

// Menu sem dados do jogo: a aba guarda por 5 minutos e reabre na hora.
export const unstable_dynamicStaleTime = 300;

export default async function CyberpunkRolePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <RoleHubPage
      system="cyberpunk"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Cyberpunk RED"
      eyebrow="Cyberpunk RED · Night City 2045"
      title={<>Qual é o seu <span className="ui-hl">papel</span>?</>}
      subtitle="Edgerunner ou Mestre — cada um tem seu próprio painel."
      roles={[
        {
          label: "Edgerunner", subtitle: "Personagem Jogador", icon: "zap",
          desc: "Crie e gerencie seus edgerunners. Acompanhe HP, armadura por local, Humanidade, ciberware e rolagens de d10 em tempo real.",
          href: "/dashboard/cyberpunk/jogador", cta: "Entrar como Edgerunner",
        },
        {
          label: "Mestre", subtitle: "Game Master", icon: "book",
          desc: "Comande Night City. Gerencie campanhas, crie NPCs, use o bestiário, controle iniciativa e relógios de ameaça.",
          href: "/dashboard/cyberpunk/mestre", cta: "Entrar como Mestre",
        },
      ]}
    />
  );
}
