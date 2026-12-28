import { NextRequest, NextResponse } from "next/server";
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
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });

  const chave = `troca-senha:${viewer.id}`;
  const porta = registraTentativa(chave, { max: 10, janelaSeg: 900 });
  if (!porta.permitido) return NextResponse.json({ error: "Você tentou vezes demais. Espere alguns minutos." }, { status: 429 });

  const { atual, nova } = (await req.json().catch(() => null)) ?? {};
  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (!user?.password) {
    return NextResponse.json({ error: "Sua conta não tem senha. Crie uma em Entrar → Esqueci minha senha." }, { status: 400 });
  }
  if (typeof atual !== "string" || !(await bcrypt.compare(atual, user.password))) {
    return NextResponse.json({ error: "A senha atual não confere." }, { status: 400 });
  }
  const problema = problemaDaSenha(nova);
  if (problema) return NextResponse.json({ error: problema }, { status: 400 });
  if (nova === atual) return NextResponse.json({ error: "A senha nova precisa ser diferente da atual." }, { status: 400 });

  await prisma.user.update({ where: { id: viewer.id }, data: { password: await bcrypt.hash(nova as string, 12) } });
  limpaTentativas(chave);
  if (!viewer.isMaster) {
    avisaDepois(viewer.email, "Sua senha foi trocada", "A senha da sua conta no Ficha Forge acabou de ser trocada na página Minha conta. Os outros aparelhos conectados precisam entrar de novo.");
  }
  return NextResponse.json({ ok: true });
}
