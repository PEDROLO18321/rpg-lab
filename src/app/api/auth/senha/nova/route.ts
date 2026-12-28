import { NextRequest, NextResponse } from "next/server";
import { getT } from "@/lib/i18n/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { avisaDepois, emailAtivo } from "@/lib/email";
import { confereCodigo } from "@/lib/emailCode";
import { problemaDaSenha } from "@/lib/account";
import { isMaster } from "@/lib/access/features";

/**
 * Esqueci minha senha, etapa 2: código certo grava a senha nova. O código prova
 * que a pessoa é dona do e-mail, então a conta também fica confirmada. A troca
 * muda a marca da senha e derruba os logins abertos (src/lib/auth.ts).
 */
export async function POST(req: NextRequest) {
  const t = await getT();
  if (!emailAtivo()) {
    return NextResponse.json({ error: t({ pt: "A recuperação por e-mail está indisponível agora.", en: "Email recovery is unavailable right now.", es: "La recuperación por correo no está disponible ahora.", zh: "邮箱找回功能暂时不可用。" }) }, { status: 503 });
  }
  const { email, code, password } = (await req.json().catch(() => null)) ?? {};
  const normalizado = typeof email === "string" ? email.toLowerCase().trim() : "";
  if (!normalizado || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: t({ pt: "Digite os 6 dígitos do código.", en: "Enter the 6-digit code.", es: "Escribe el código de 6 dígitos.", zh: "请输入 6 位验证码。" }) }, { status: 400 });
  }
  const problema = problemaDaSenha(password, t.lang);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });

  const resultado = await confereCodigo(normalizado, code, { proposito: "senha" });
  if (resultado === "bloqueado") {
    return NextResponse.json({ error: t({ pt: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez.", en: "Too many attempts. Please wait a few minutes before trying again.", es: "Lo intentaste demasiadas veces. Espera unos minutos antes de volver a intentarlo.", zh: "尝试次数过多，请等几分钟后再试。" }) }, { status: 429 });
  }
  if (resultado === "errado") {
    return NextResponse.json({ error: t({ pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.", en: "That code is wrong or has expired. Use the one from the latest email or request a new one.", es: "Ese código no es correcto o ya venció. Usa el del correo más reciente o pide uno nuevo.", zh: "验证码错误或已过期。请使用最新邮件中的验证码，或重新获取。" }) }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: normalizado }, select: { id: true, emailVerified: true } });
  if (!user || isMaster(normalizado)) {
    return NextResponse.json({ error: t({ pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.", en: "That code is wrong or has expired. Use the one from the latest email or request a new one.", es: "Ese código no es correcto o ya venció. Usa el del correo más reciente o pide uno nuevo.", zh: "验证码错误或已过期。请使用最新邮件中的验证码，或重新获取。" }) }, { status: 400 });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(password as string, 12), emailVerified: user.emailVerified ?? new Date() },
  });
  avisaDepois(
    normalizado,
    t({ pt: "Sua senha foi trocada", en: "Your password was changed", es: "Tu contraseña fue cambiada", zh: "你的密码已更改" }),
    t({
      pt: "A senha da sua conta no Ficha Forge acabou de ser trocada pelo código enviado a este e-mail. Os aparelhos que estavam conectados precisam entrar de novo.",
      en: "The password for your Ficha Forge account has just been changed using the code sent to this email. Any devices that were signed in will need to sign in again.", es: "La contraseña de tu cuenta de Ficha Forge se acaba de cambiar con el código enviado a este correo. Los dispositivos que tenían la sesión iniciada tendrán que iniciar sesión de nuevo.", zh: "你的 Ficha Forge 账户密码刚刚通过发送到此邮箱的验证码完成更改。之前已登录的设备需要重新登录。",
    }),
    t.lang,
  );
  return NextResponse.json({ ok: true });
}
