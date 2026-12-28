// Liga ou desliga um recurso de um usuário, ou muda os espaços extras de
// personagem dele. Só a conta principal chega aqui, e ela mesma não pode ser
// alterada: sempre tem acesso a tudo e sem limite.
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isFeature, MASTER_LOGIN } from "@/lib/access/features";
import { getViewer } from "@/lib/access/viewer";
import { NO_LIMIT_KEY } from "@/lib/access/quota";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!viewer.isMaster) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = (await req.json().catch(() => null)) ?? {};
  const userId = (await params).userId;

  if ("extraSlots" in body) {
    const n = body.extraSlots;
    if (!Number.isInteger(n) || n < 0 || n > 999) return NextResponse.json({ error: "Use um número inteiro de 0 a 999." }, { status: 400 });
    const { count } = await prisma.user.updateMany({ where: { id: userId, email: { not: MASTER_LOGIN } }, data: { extraSlots: n } });
    if (!count) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true });
  }

  if ("unlimited" in body) {
    if (typeof body.unlimited !== "boolean") return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
    const changed = await prisma.$executeRaw`
      UPDATE "User"
      SET "permissions" = "permissions" || jsonb_build_object(${NO_LIMIT_KEY}::text, ${body.unlimited}::boolean), "updatedAt" = now()
      WHERE "id" = ${userId} AND "email" <> ${MASTER_LOGIN}`;
    if (!changed) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    return NextResponse.json({ ok: true });
  }

  const { feature, allowed } = body;
  if (!isFeature(feature) || typeof allowed !== "boolean") {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  // Troca só a chave pedida, dentro do banco: dois cliques seguidos não se apagam.
  const changed = await prisma.$executeRaw`
    UPDATE "User"
    SET "permissions" = "permissions" || jsonb_build_object(${feature}::text, ${allowed}::boolean), "updatedAt" = now()
    WHERE "id" = ${userId} AND "email" <> ${MASTER_LOGIN}`;
  if (!changed) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
