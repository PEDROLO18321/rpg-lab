import { NextRequest, NextResponse } from "next/server";
import { getT } from "@/lib/i18n/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/access/viewer";
import { registraTentativa } from "@/lib/rateLimit";

// ─── Minha conta: nome e exclusão ────────────────────────────────────────────

/** Muda o nome exibido. */
export async function PATCH(req: NextRequest) {
  const t = await getT();
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: t({ pt: "Entre na sua conta.", en: "Please sign in to your account." }) }, { status: 401 });

  const { name } = (await req.json().catch(() => null)) ?? {};
  const nome = typeof name === "string" ? name.trim() : "";
  if (!nome) return NextResponse.json({ error: t({ pt: "Digite um nome ou apelido.", en: "Enter a name or nickname." }) }, { status: 400 });
  if (nome.length > 80) return NextResponse.json({ error: t({ pt: "O nome aceita até 80 caracteres.", en: "Names can be up to 80 characters." }) }, { status: 400 });

  await prisma.user.update({ where: { id: viewer.id }, data: { name: nome } });
  return NextResponse.json({ ok: true, name: nome });
}

/**
 * Exclui a conta e tudo o que é dela (fichas, mesas, mapas: cascata no banco).
 * Fichas de outros jogadores ligadas às mesas dela só perdem o vínculo.
 * Pede a palavra EXCLUIR (DELETE na tela em inglês) e, se a conta tem senha, a senha atual.
 */
export async function DELETE(req: NextRequest) {
  const t = await getT();
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: t({ pt: "Entre na sua conta.", en: "Please sign in to your account." }) }, { status: 401 });
  if (viewer.isMaster) return NextResponse.json({ error: t({ pt: "A conta principal não pode ser excluída.", en: "The main account can't be deleted." }) }, { status: 403 });

  const porta = registraTentativa(`excluir:${viewer.id}`, { max: 10, janelaSeg: 900 });
  if (!porta.permitido) return NextResponse.json({ error: t({ pt: "Você tentou vezes demais. Espere alguns minutos.", en: "Too many attempts. Please wait a few minutes." }) }, { status: 429 });

  const { confirm, password } = (await req.json().catch(() => null)) ?? {};
  if (confirm !== "EXCLUIR" && confirm !== "DELETE") {
    return NextResponse.json({ error: t({ pt: "Digite EXCLUIR para confirmar.", en: "Type DELETE to confirm." }) }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (user?.password && (typeof password !== "string" || !(await bcrypt.compare(password, user.password)))) {
    return NextResponse.json({ error: t({ pt: "A senha não confere.", en: "The password is incorrect." }) }, { status: 400 });
  }

  await prisma.$transaction([
    // Códigos e tentativas pendentes ficam por e-mail, fora da cascata.
    prisma.verificationToken.deleteMany({ where: { identifier: { endsWith: `:${viewer.email}` } } }),
    prisma.user.delete({ where: { id: viewer.id } }),
  ]);
  return NextResponse.json({ ok: true });
}
