import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/access/viewer";
import { avisaDepois, emailAtivo } from "@/lib/email";
import { confereCodigo, enviaCodigo } from "@/lib/emailCode";
import { EMAIL_VALIDO } from "@/lib/account";

// ─── Troca de e-mail ─────────────────────────────────────────────────────────
// POST manda um código ao endereço novo; PUT confere o código e faz a troca.
// O código só vale para a conta que pediu (o id entra na chave).

const lerEmail = (v: unknown) => (typeof v === "string" ? v.toLowerCase().trim() : "");

async function contaQuePode() {
  const viewer = await getViewer();
  if (!viewer) return { erro: NextResponse.json({ error: "Entre na sua conta." }, { status: 401 }) };
  if (viewer.isMaster) return { erro: NextResponse.json({ error: "A conta principal entra pelo nome e não tem e-mail para trocar." }, { status: 403 }) };
  if (!emailAtivo()) return { erro: NextResponse.json({ error: "A troca de e-mail está indisponível agora." }, { status: 503 }) };
  return { viewer };
}

export async function POST(req: NextRequest) {
  const { viewer, erro } = await contaQuePode();
  if (erro) return erro;

  const { email, password } = (await req.json().catch(() => null)) ?? {};
  const novo = lerEmail(email);
  if (!EMAIL_VALIDO.test(novo) || novo.length > 254) return NextResponse.json({ error: "Digite um e-mail válido." }, { status: 400 });
  if (novo === viewer.email) return NextResponse.json({ error: "Esse já é o e-mail da sua conta." }, { status: 400 });

  // Com senha, pede a senha: quem pegou o computador aberto não leva a conta.
  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (user?.password && (typeof password !== "string" || !(await bcrypt.compare(password, user.password)))) {
    return NextResponse.json({ error: "A senha não confere." }, { status: 400 });
  }
  if (await prisma.user.findUnique({ where: { email: novo }, select: { id: true } })) {
    return NextResponse.json({ error: "Esse e-mail já é de outra conta." }, { status: 409 });
  }

  try {
    await enviaCodigo(novo, { proposito: "troca", dono: viewer.id });
  } catch (err) {
    console.error("Falha ao enviar o código de troca de e-mail:", err);
    return NextResponse.json({ error: "Não conseguimos enviar o e-mail agora. Tente de novo em alguns minutos." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

export async function PUT(req: NextRequest) {
  const { viewer, erro } = await contaQuePode();
  if (erro) return erro;

  const { email, code } = (await req.json().catch(() => null)) ?? {};
  const novo = lerEmail(email);
  if (!novo || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: "Digite os 6 dígitos do código." }, { status: 400 });
  }
  const resultado = await confereCodigo(novo, code, { proposito: "troca", dono: viewer.id });
  if (resultado === "bloqueado") return NextResponse.json({ error: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez." }, { status: 429 });
  if (resultado === "errado") return NextResponse.json({ error: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo." }, { status: 400 });

  try {
    await prisma.user.update({ where: { id: viewer.id }, data: { email: novo, emailVerified: new Date() } });
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: "Esse e-mail já é de outra conta." }, { status: 409 });
    }
    throw err;
  }
  avisaDepois(viewer.email, "O e-mail da sua conta mudou", `A sua conta no Ficha Forge passou a usar outro endereço (${novo}). Este endereço não recebe mais os e-mails da conta.`);
  return NextResponse.json({ ok: true, email: novo });
}
