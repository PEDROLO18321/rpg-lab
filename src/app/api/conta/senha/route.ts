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
  if (!viewer) return NextResponse.json({ error: t({ pt: "Entre na sua conta.", en: "Please sign in to your account.", es: "Inicia sesión en tu cuenta.", zh: "请登录你的账户。" }) }, { status: 401 });

  const chave = `troca-senha:${viewer.id}`;
  const porta = registraTentativa(chave, { max: 10, janelaSeg: 900 });
  if (!porta.permitido) return NextResponse.json({ error: t({ pt: "Você tentou vezes demais. Espere alguns minutos.", en: "Too many attempts. Please wait a few minutes.", es: "Lo intentaste demasiadas veces. Espera unos minutos.", zh: "尝试次数过多，请等几分钟。" }) }, { status: 429 });

  const { atual, nova } = (await req.json().catch(() => null)) ?? {};
  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (!user?.password) {
    return NextResponse.json({ error: t({ pt: "Sua conta não tem senha. Crie uma em Entrar → Esqueci minha senha.", en: "Your account has no password. Create one via Sign in → Forgot your password?", es: "Tu cuenta no tiene contraseña. Crea una en Iniciar sesión → ¿Olvidaste tu contraseña?", zh: "你的账户没有密码。请通过 登录 → 忘记密码？ 设置一个。" }) }, { status: 400 });
  }
  if (typeof atual !== "string" || !(await bcrypt.compare(atual, user.password))) {
    return NextResponse.json({ error: t({ pt: "A senha atual não confere.", en: "Your current password is incorrect.", es: "La contraseña actual no es correcta.", zh: "当前密码不正确。" }) }, { status: 400 });
  }
  const problema = problemaDaSenha(nova, t.lang);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });
  if (nova === atual) return NextResponse.json({ error: t({ pt: "A senha nova precisa ser diferente da atual.", en: "Your new password must be different from the current one.", es: "La contraseña nueva tiene que ser distinta de la actual.", zh: "新密码必须与当前密码不同。" }) }, { status: 400 });

  await prisma.user.update({ where: { id: viewer.id }, data: { password: await bcrypt.hash(nova as string, 12) } });
  limpaTentativas(chave);
  if (!viewer.isMaster) {
    avisaDepois(
      viewer.email,
      t({ pt: "Sua senha foi trocada", en: "Your password was changed", es: "Tu contraseña fue cambiada", zh: "你的密码已更改" }),
      t({
        pt: "A senha da sua conta no Ficha Forge acabou de ser trocada na página Minha conta. Os outros aparelhos conectados precisam entrar de novo.",
        en: "The password for your Ficha Forge account has just been changed on the My account page. Your other signed-in devices will need to sign in again.", es: "La contraseña de tu cuenta de Ficha Forge se acaba de cambiar en la página Mi cuenta. Tus otros dispositivos con la sesión iniciada tendrán que iniciar sesión de nuevo.", zh: "你的 Ficha Forge 账户密码刚刚在“我的账户”页面完成更改。你的其他已登录设备需要重新登录。",
      }),
      t.lang,
    );
  }
  return NextResponse.json({ ok: true });
}
