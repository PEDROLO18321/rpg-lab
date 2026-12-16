// Guarda comum das rotas genéricas de campanha: sessão válida, sistema conhecido e
// liberado para a conta e, com `campaignId`, campanha daquele sistema.
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BLOCKED_MESSAGE, getViewer } from "@/lib/access/viewer";
import { CAMPAIGNS, isSystemKey, type SystemKey } from "@/lib/campaign/registry";

export type Guard =
  | { ok: true; system: SystemKey; userId: string }
  | { ok: false; response: NextResponse };

export async function guardSystem(system: string, campaignId?: string): Promise<Guard> {
  const viewer = await getViewer();
  if (!viewer) {
    return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!isSystemKey(system)) {
    return { ok: false, response: NextResponse.json({ error: "Sistema inválido." }, { status: 404 }) };
  }
  if (!viewer.can(system)) {
    return { ok: false, response: NextResponse.json({ error: BLOCKED_MESSAGE }, { status: 403 }) };
  }
  if (campaignId && !(await prisma.campaign.count({ where: { id: campaignId, system: { slug: CAMPAIGNS[system].slug } } }))) {
    return { ok: false, response: notFound() };
  }
  return { ok: true, system, userId: viewer.id };
}

export function notFound() {
  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
