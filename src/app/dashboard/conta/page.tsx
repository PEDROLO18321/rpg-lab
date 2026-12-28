import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { googleAtivo } from "@/lib/auth";
import { emailAtivo } from "@/lib/email";
import { getT } from "@/lib/i18n/server";
import { ContaClient } from "./ContaClient";

export async function generateMetadata() {
  const t = await getT();
  return { title: t({ pt: "Minha conta · Ficha Forge", en: "My account · Ficha Forge", es: "Mi cuenta · Ficha Forge", zh: "我的账户 · Ficha Forge" }) };
}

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
  const t = await getT();

  return (
    <Page width="narrow">
      <PageHead
        eyebrow={t({ pt: "Conta", en: "Account", es: "Cuenta", zh: "账户" })}
        title={t({ pt: "Minha conta", en: "My account", es: "Mi cuenta", zh: "我的账户" })}
        lead={t({ pt: "Seus dados, as formas de entrar e a senha. Tudo o que muda aqui vale na hora.", en: "Your details, how you sign in and your password. Any change here takes effect straight away.", es: "Tus datos, cómo inicias sesión y tu contraseña. Cualquier cambio aquí se aplica de inmediato.", zh: "你的资料、登录方式和密码。在此所做的更改会立即生效。" })}
      />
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
