// ─── Registro de erros do servidor ───────────────────────────────────────────
// Erros que escapam das rotas e das páginas vão para a tabela ErrorLog, e a
// conta principal os vê em Permissões. Sem serviço de terceiros: fica no banco.
import { prisma } from "@/lib/prisma";

/** Quantos erros ficam guardados; os mais antigos saem. */
const GUARDA = 500;

const corta = (s: string | undefined | null, n: number) => (s ? s.slice(0, n) : null);

export interface ErroInfo {
  message: string;
  digest?: string;
  stack?: string;
  method?: string;
  path?: string;
  route?: string;
  kind?: string;
}

export async function registraErro(e: ErroInfo) {
  try {
    await prisma.errorLog.create({
      data: {
        message: corta(e.message, 1000) ?? "Erro sem mensagem",
        digest: corta(e.digest, 100),
        stack: corta(e.stack, 4000),
        method: corta(e.method, 10),
        // Só o caminho: a parte depois do "?" pode trazer e-mail ou token.
        path: corta(e.path?.split("?")[0], 300),
        route: corta(e.route, 300),
        kind: corta(e.kind, 40),
      },
    });
    if (Math.random() < 0.05) {
      const corte = await prisma.errorLog.findMany({ orderBy: { createdAt: "desc" }, skip: GUARDA, take: 1, select: { createdAt: true } });
      if (corte[0]) await prisma.errorLog.deleteMany({ where: { createdAt: { lte: corte[0].createdAt } } });
    }
  } catch (err) {
    // Banco fora do ar: o erro original já foi para o log da hospedagem.
    console.error("[errorLog] não deu para gravar o erro:", err);
  }
}
