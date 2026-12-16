// Liga ou desliga um recurso de um usuário. Só a conta principal chega aqui, e
// ela mesma não pode ser alterada: sempre tem acesso a tudo.
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isFeature, MASTER_LOGIN } from "@/lib/access/features";
import { getViewer } from "@/lib/access/viewer";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!viewer.isMaster) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { feature, allowed } = (await req.json().catch(() => null)) ?? {};
  if (!isFeature(feature) || typeof allowed !== "boolean") {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  // Troca só a chave pedida, dentro do banco: dois cliques seguidos não se apagam.
  const changed = await prisma.$executeRaw`
    UPDATE "User"
    SET "permissions" = "permissions" || jsonb_build_object(${feature}::text, ${allowed}::boolean), "updatedAt" = now()
    WHERE "id" = ${(await params).userId} AND "email" <> ${MASTER_LOGIN}`;
  if (!changed) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
