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
    return NextResponse.json({ error: t({ pt: "A recuperação por e-mail está indisponível agora.", en: "Email recovery is unavailable right now." }) }, { status: 503 });
  }
  const { email, code, password } = (await req.json().catch(() => null)) ?? {};
  const normalizado = typeof email === "string" ? email.toLowerCase().trim() : "";
  if (!normalizado || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: t({ pt: "Digite os 6 dígitos do código.", en: "Enter the 6-digit code." }) }, { status: 400 });
  }
  const problema = problemaDaSenha(password, t.lang);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });

  const resultado = await confereCodigo(normalizado, code, { proposito: "senha" });
  if (resultado === "bloqueado") {
    return NextResponse.json({ error: t({ pt: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez.", en: "Too many attempts. Please wait a few minutes before trying again." }) }, { status: 429 });
  }
  if (resultado === "errado") {
    return NextResponse.json({ error: t({ pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.", en: "That code is wrong or has expired. Use the one from the latest email or request a new one." }) }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: normalizado }, select: { id: true, emailVerified: true } });
  if (!user || isMaster(normalizado)) {
    return NextResponse.json({ error: t({ pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.", en: "That code is wrong or has expired. Use the one from the latest email or request a new one." }) }, { status: 400 });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(password as string, 12), emailVerified: user.emailVerified ?? new Date() },
  });
  avisaDepois(
    normalizado,
    t({ pt: "Sua senha foi trocada", en: "Your password was changed" }),
    t({
      pt: "A senha da sua conta no Ficha Forge acabou de ser trocada pelo código enviado a este e-mail. Os aparelhos que estavam conectados precisam entrar de novo.",
      en: "The password for your Ficha Forge account has just been changed using the code sent to this email. Any devices that were signed in will need to sign in again.",
    }),
    t.lang,
  );
  return NextResponse.json({ ok: true });
}
