// ─── Limite de tentativas ────────────────────────────────────────────────────
// Medido antes de escrever: 20 senhas erradas seguidas contra o login, zero
// bloqueios; 10 contas criadas em sequência, nenhum obstáculo. Sem isto, provar
// uma senha fraca é só questão de deixar um laço rodando.
//
// A contagem fica no banco (tabela RateLimit), não na memória: na Vercel cada
// servidor nasce zerado, e a contagem em memória só atrasava um ataque. Uma
// única instrução SQL soma e lê, então dois pedidos ao mesmo tempo não se perdem.
import { prisma } from "@/lib/prisma";

export interface Limite {
  /** Tentativas permitidas dentro da janela. */
  max: number;
  /** Duração da janela, em segundos. */
  janelaSeg: number;
}

export interface Resultado {
  permitido: boolean;
  /** Quantas ainda cabem nesta janela. */
  restantes: number;
  /** Segundos até a janela zerar — vai no cabeçalho `Retry-After`. */
  esperaSeg: number;
}

/**
 * Conta uma tentativa para `chave` e diz se ela passa.
 *
 * A janela é fixa, não deslizante: na virada o contador zera de uma vez. É
 * menos preciso que janela deslizante e muito mais simples; a diferença só
 * importa num ataque que acerte exatamente a virada.
 */
export async function registraTentativa(chave: string, { max, janelaSeg }: Limite): Promise<Resultado> {
  const [row] = await prisma.$queryRaw<{ count: number; espera: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "expiresAt")
    VALUES (${chave}, 1, now() + make_interval(secs => ${janelaSeg}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."expiresAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "expiresAt" = CASE WHEN "RateLimit"."expiresAt" <= now() THEN EXCLUDED."expiresAt" ELSE "RateLimit"."expiresAt" END
    RETURNING "count", CEIL(EXTRACT(EPOCH FROM ("expiresAt" - now())))::int AS espera`;

  // De vez em quando, apaga as janelas vencidas para a tabela não crescer sem fim.
  if (Math.random() < 0.01) await prisma.rateLimit.deleteMany({ where: { expiresAt: { lt: new Date() } } });

  if (row.count > max) return { permitido: false, restantes: 0, esperaSeg: Math.max(1, row.espera) };
  return { permitido: true, restantes: max - row.count, esperaSeg: row.count === 1 ? 0 : Math.max(0, row.espera) };
}

/** Zera a contagem — usado quando a tentativa deu certo. */
export async function limpaTentativas(chave: string) {
  await prisma.rateLimit.deleteMany({ where: { key: chave } });
}

/**
 * Identifica quem está pedindo. Atrás da Vercel o IP real vem em
 * `x-forwarded-for`; a primeira entrada é o cliente, as seguintes são os
 * intermediários. Sem cabeçalho nenhum, cai num balde comum — pior para quem
 * roda local, e é o lado seguro: na dúvida, limita.
 */
export function identificaOrigem(req: Request): string {
  const encaminhado = req.headers.get("x-forwarded-for");
  if (encaminhado) return encaminhado.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "desconhecido";
}
