import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/access/viewer";
import { registraTentativa } from "@/lib/rateLimit";

// ─── Minha conta: nome e exclusão ────────────────────────────────────────────

/** Muda o nome exibido. */
export async function PATCH(req: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });

  const { name } = (await req.json().catch(() => null)) ?? {};
  const nome = typeof name === "string" ? name.trim() : "";
  if (!nome) return NextResponse.json({ error: "Digite um nome ou apelido." }, { status: 400 });
  if (nome.length > 80) return NextResponse.json({ error: "O nome aceita até 80 caracteres." }, { status: 400 });

  await prisma.user.update({ where: { id: viewer.id }, data: { name: nome } });
  return NextResponse.json({ ok: true, name: nome });
}

/**
 * Exclui a conta e tudo o que é dela (fichas, mesas, mapas: cascata no banco).
 * Fichas de outros jogadores ligadas às mesas dela só perdem o vínculo.
 * Pede a palavra EXCLUIR e, se a conta tem senha, a senha atual.
 */
export async function DELETE(req: NextRequest) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  if (viewer.isMaster) return NextResponse.json({ error: "A conta principal não pode ser excluída." }, { status: 403 });

  const porta = registraTentativa(`excluir:${viewer.id}`, { max: 10, janelaSeg: 900 });
  if (!porta.permitido) return NextResponse.json({ error: "Você tentou vezes demais. Espere alguns minutos." }, { status: 429 });

  const { confirm, password } = (await req.json().catch(() => null)) ?? {};
  if (confirm !== "EXCLUIR") return NextResponse.json({ error: "Digite EXCLUIR para confirmar." }, { status: 400 });

  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (user?.password && (typeof password !== "string" || !(await bcrypt.compare(password, user.password)))) {
    return NextResponse.json({ error: "A senha não confere." }, { status: 400 });
  }

  await prisma.$transaction([
    // Códigos e tentativas pendentes ficam por e-mail, fora da cascata.
    prisma.verificationToken.deleteMany({ where: { identifier: { endsWith: `:${viewer.email}` } } }),
    prisma.user.delete({ where: { id: viewer.id } }),
  ]);
  return NextResponse.json({ ok: true });
}
