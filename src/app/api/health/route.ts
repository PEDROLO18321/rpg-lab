import { prisma } from "@/lib/prisma";
import { googleAtivo } from "@/lib/auth";
import { emailAtivo } from "@/lib/email";

// Health check do container: o Docker e o deploy consultam esta rota para
// saber se a versão nova subiu. Testa o banco também — app de pé sem banco
// não serve nenhuma tela útil. Não devolve detalhe do erro para fora.
// `email` e `google` dizem só se o envio de código e a entrada com o Google
// estão configurados (sim ou não), para conferir a produção sem abrir o painel.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ ok: true, email: emailAtivo(), google: googleAtivo() }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[health] banco indisponível:", err);
    return Response.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
