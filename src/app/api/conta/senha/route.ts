import { NextRequest, NextResponse } from "next/server";
import { getT } from "@/lib/i18n/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/access/viewer";
import { avisaDepois } from "@/lib/email";
import { problemaDaSenha } from "@/lib/account";
import { limpaTentativas, registraTentativa } from "@/lib/rateLimit";

/**
 * Troca a senha sabendo a atual. A marca da senha muda e todos os logins caem
 * (src/lib/auth.ts); a tela entra de novo com a senha nova logo em seguida.
 * Conta sem senha (entrou só pelo Google) cria uma pelo "Esqueci minha senha".
 */
export async function POST(req: NextRequest) {
  const t = await getT();
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: t({ pt: "Entre na sua conta.", en: "Please sign in to your account." }) }, { status: 401 });

  const chave = `troca-senha:${viewer.id}`;
  const porta = registraTentativa(chave, { max: 10, janelaSeg: 900 });
  if (!porta.permitido) return NextResponse.json({ error: t({ pt: "Você tentou vezes demais. Espere alguns minutos.", en: "Too many attempts. Please wait a few minutes." }) }, { status: 429 });

  const { atual, nova } = (await req.json().catch(() => null)) ?? {};
  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (!user?.password) {
    return NextResponse.json({ error: t({ pt: "Sua conta não tem senha. Crie uma em Entrar → Esqueci minha senha.", en: "Your account has no password. Create one via Sign in → Forgot your password?" }) }, { status: 400 });
  }
  if (typeof atual !== "string" || !(await bcrypt.compare(atual, user.password))) {
    return NextResponse.json({ error: t({ pt: "A senha atual não confere.", en: "Your current password is incorrect." }) }, { status: 400 });
  }
  const problema = problemaDaSenha(nova, t.lang);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });
  if (nova === atual) return NextResponse.json({ error: t({ pt: "A senha nova precisa ser diferente da atual.", en: "Your new password must be different from the current one." }) }, { status: 400 });

  await prisma.user.update({ where: { id: viewer.id }, data: { password: await bcrypt.hash(nova as string, 12) } });
  limpaTentativas(chave);
  if (!viewer.isMaster) {
    avisaDepois(
      viewer.email,
      t({ pt: "Sua senha foi trocada", en: "Your password was changed" }),
      t({
        pt: "A senha da sua conta no Ficha Forge acabou de ser trocada na página Minha conta. Os outros aparelhos conectados precisam entrar de novo.",
        en: "The password for your Ficha Forge account has just been changed on the My account page. Your other signed-in devices will need to sign in again.",
      }),
      t.lang,
    );
  }
  return NextResponse.json({ ok: true });
}
