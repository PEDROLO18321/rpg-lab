import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RoleHubPage } from "@/components/dashboard/RoleHubPage";

// Menu sem dados do jogo: a aba guarda por 5 minutos e reabre na hora.
export const unstable_dynamicStaleTime = 300;

export default async function OrdemRolePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <RoleHubPage
      system="ordem"
      userName={session.user.name ?? session.user.email ?? "Usuário"}
      systemName="Ordem Paranormal"
      eyebrow="Ordem Paranormal · Versão 1.3"
      title={<>Qual é o seu <span className="ui-hl">papel</span>?</>}
      subtitle="Agente de campo ou Mestre da Ordem — cada um tem seu próprio painel para enfrentar o Outro Lado."
      roles={[
        {
          label: "Agente", subtitle: "Personagem do Jogador", icon: "user",
          desc: "Crie e gerencie seus agentes da Ordem. Atributos, NEX (Nível de Exposição Paranormal), perícias, PE (Pontos de Esforço) e Sanidade calculados automaticamente na ficha.",
          href: "/dashboard/ordem/jogador", cta: "Entrar como Agente",
        },
        {
          label: "Mestre", subtitle: "Mestre da Ordem", icon: "shield",
          desc: "Conduza o horror. Role dados, gerencie cenas de ação, crie ameaças do Outro Lado e controle a iniciativa da sua mesa.",
          href: "/dashboard/ordem/mestre", cta: "Entrar como Mestre",
        },
      ]}
    />
  );
}
