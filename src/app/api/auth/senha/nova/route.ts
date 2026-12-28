import { NextRequest, NextResponse } from "next/server";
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
  if (!emailAtivo()) {
    return NextResponse.json({ error: "A recuperação por e-mail está indisponível agora." }, { status: 503 });
  }
  const { email, code, password } = (await req.json().catch(() => null)) ?? {};
  const normalizado = typeof email === "string" ? email.toLowerCase().trim() : "";
  if (!normalizado || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: "Digite os 6 dígitos do código." }, { status: 400 });
  }
  const problema = problemaDaSenha(password);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });

  const resultado = await confereCodigo(normalizado, code, { proposito: "senha" });
  if (resultado === "bloqueado") {
    return NextResponse.json({ error: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez." }, { status: 429 });
  }
  if (resultado === "errado") {
    return NextResponse.json({ error: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: normalizado }, select: { id: true, emailVerified: true } });
  if (!user || isMaster(normalizado)) {
    return NextResponse.json({ error: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo." }, { status: 400 });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(password as string, 12), emailVerified: user.emailVerified ?? new Date() },
  });
  avisaDepois(normalizado, "Sua senha foi trocada", "A senha da sua conta no Ficha Forge acabou de ser trocada pelo código enviado a este e-mail. Os aparelhos que estavam conectados precisam entrar de novo.");
  return NextResponse.json({ ok: true });
}
