import { createHmac, randomInt, randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { emailDoCodigo, enviaEmail } from "@/lib/email";

// ─── Código de confirmação do e-mail ─────────────────────────────────────────
// Usa a tabela VerificationToken, que o NextAuth já trazia. O código é guardado
// embaralhado com o segredo do site: quem ler o banco não consegue usá-lo.

const VALIDADE_MIN = 10;
/** Intervalo mínimo entre dois envios para o mesmo endereço. */
const INTERVALO_MS = 60_000;
/** Seis dígitos só são seguros com poucas chances de errar. */
const MAX_TENTATIVAS_HORA = 10;

const chaveCodigo = (email: string) => `codigo:${email}`;
const chaveTentativa = (email: string) => `tentativa:${email}`;

export const novoCodigo = () => String(randomInt(1_000_000)).padStart(6, "0");

export function embaralha(email: string, codigo: string) {
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(`${email}:${codigo}`).digest("hex");
}

/** Manda um código novo, a não ser que o último tenha saído há menos de um minuto. */
export async function enviaCodigo(email: string) {
  const identifier = chaveCodigo(email);
  const recente = await prisma.verificationToken.findFirst({
    where: { identifier, expires: { gt: new Date(Date.now() + VALIDADE_MIN * 60_000 - INTERVALO_MS) } },
  });
  if (recente) return;

  const codigo = novoCodigo();
  // Envia antes de gravar: se o e-mail falhar, dá para tentar de novo na hora.
  await enviaEmail(email, emailDoCodigo(codigo, VALIDADE_MIN));
  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier } }),
    prisma.verificationToken.create({
      data: { identifier, token: embaralha(email, codigo), expires: new Date(Date.now() + VALIDADE_MIN * 60_000) },
    }),
  ]);
}

export async function confereCodigo(email: string, codigo: string): Promise<"certo" | "errado" | "bloqueado"> {
  const tentativa = chaveTentativa(email);
  const agora = new Date();
  // Conta no banco, e não na memória como o rateLimit, porque na Vercel cada
  // instância teria a própria contagem. Grava antes de conferir: pedidos
  // simultâneos também contam.
  await prisma.verificationToken.create({
    data: { identifier: tentativa, token: randomUUID(), expires: new Date(agora.getTime() + 3_600_000) },
  });
  const feitas = await prisma.verificationToken.count({ where: { identifier: tentativa, expires: { gt: agora } } });
  if (feitas > MAX_TENTATIVAS_HORA) return "bloqueado";

  const { count } = await prisma.verificationToken.deleteMany({
    where: { identifier: chaveCodigo(email), token: embaralha(email, codigo), expires: { gt: agora } },
  });
  if (count === 0) return "errado";

  await prisma.verificationToken.deleteMany({ where: { identifier: tentativa } });
  return "certo";
}
