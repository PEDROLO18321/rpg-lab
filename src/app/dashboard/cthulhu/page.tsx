import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RoleHubPage } from "@/components/dashboard/RoleHubPage";

// Menu sem dados do jogo: a aba guarda por 5 minutos e reabre na hora.
export const unstable_dynamicStaleTime = 300;

export default async function CthulhuRolePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <RoleHubPage
      system="cthulhu"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Call of Cthulhu"
      eyebrow="Call of Cthulhu · 7ª Edição"
      title={<>Qual é o seu <span className="ui-hl">papel</span>?</>}
      subtitle="Investigador ou Guardião do Conhecimento Arcano — cada um tem seu próprio painel."
      roles={[
        {
          label: "Investigador", subtitle: "Player Character", icon: "search",
          desc: "Crie e gerencie seus investigadores. Preencha fichas completas, acompanhe Sanidade, perícias e antecedentes em tempo real.",
          href: "/dashboard/cthulhu/jogador", cta: "Entrar como Investigador",
        },
        {
          label: "Guardião", subtitle: "Keeper of Arcane Lore", icon: "book",
          desc: "Comande o horror. Gerencie cenários, crie NPCs, organize criaturas do Mythos e conduza investigações para a perdição.",
          href: "/dashboard/cthulhu/mestre", cta: "Entrar como Guardião",
        },
      ]}
    />
  );
}
