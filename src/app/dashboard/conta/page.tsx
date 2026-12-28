import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { googleAtivo } from "@/lib/auth";
import { emailAtivo } from "@/lib/email";
import { ContaClient } from "./ContaClient";

export const metadata = { title: "Minha conta · Ficha Forge" };

export default async function ContaPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: viewer.id },
    select: {
      name: true, email: true, emailVerified: true, password: true, createdAt: true,
      accounts: { select: { provider: true } },
      _count: { select: { characters: true, campaigns: true } },
    },
  });
  if (!user) redirect("/login");

  return (
    <Page width="narrow">
      <PageHead eyebrow="Conta" title="Minha conta" lead="Seus dados, as formas de entrar e a senha. Tudo o que muda aqui vale na hora." />
      <ContaClient
        name={user.name ?? ""}
        email={user.email}
        verified={!!user.emailVerified}
        hasPassword={!!user.password}
        google={user.accounts.some((a) => a.provider === "google")}
        googleOn={googleAtivo()}
        emailOn={emailAtivo()}
        isMaster={viewer.isMaster}
        since={user.createdAt.toISOString()}
        characters={user._count.characters}
        campaigns={user._count.campaigns}
      />
    </Page>
  );
}
