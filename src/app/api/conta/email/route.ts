import { NextRequest, NextResponse } from "next/server";
import { getT } from "@/lib/i18n/server";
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
  const t = await getT();
  const viewer = await getViewer();
  if (!viewer) return { erro: NextResponse.json({ error: t({ pt: "Entre na sua conta.", en: "Please sign in to your account." }) }, { status: 401 }) };
  if (viewer.isMaster) return { erro: NextResponse.json({ error: t({ pt: "A conta principal entra pelo nome e não tem e-mail para trocar.", en: "The main account signs in with its name and has no email to change." }) }, { status: 403 }) };
  if (!emailAtivo()) return { erro: NextResponse.json({ error: t({ pt: "A troca de e-mail está indisponível agora.", en: "Changing your email is unavailable right now." }) }, { status: 503 }) };
  return { viewer };
}

export async function POST(req: NextRequest) {
  const t = await getT();
  const { viewer, erro } = await contaQuePode();
  if (erro) return erro;

  const { email, password } = (await req.json().catch(() => null)) ?? {};
  const novo = lerEmail(email);
  if (!EMAIL_VALIDO.test(novo) || novo.length > 254) return NextResponse.json({ error: t({ pt: "Digite um e-mail válido.", en: "Enter a valid email address." }) }, { status: 400 });
  if (novo === viewer.email) return NextResponse.json({ error: t({ pt: "Esse já é o e-mail da sua conta.", en: "That's already your account's email." }) }, { status: 400 });

  // Com senha, pede a senha: quem pegou o computador aberto não leva a conta.
  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (user?.password && (typeof password !== "string" || !(await bcrypt.compare(password, user.password)))) {
    return NextResponse.json({ error: t({ pt: "A senha não confere.", en: "The password is incorrect." }) }, { status: 400 });
  }
  if (await prisma.user.findUnique({ where: { email: novo }, select: { id: true } })) {
    return NextResponse.json({ error: t({ pt: "Esse e-mail já é de outra conta.", en: "That email belongs to another account." }) }, { status: 409 });
  }

  try {
    await enviaCodigo(novo, { proposito: "troca", dono: viewer.id, lang: t.lang });
  } catch (err) {
    console.error("Falha ao enviar o código de troca de e-mail:", err);
    return NextResponse.json({ error: t({ pt: "Não conseguimos enviar o e-mail agora. Tente de novo em alguns minutos.", en: "We couldn't send the email just now. Please try again in a few minutes." }) }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

export async function PUT(req: NextRequest) {
  const t = await getT();
  const { viewer, erro } = await contaQuePode();
  if (erro) return erro;

  const { email, code } = (await req.json().catch(() => null)) ?? {};
  const novo = lerEmail(email);
  if (!novo || typeof code !== "string" || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: t({ pt: "Digite os 6 dígitos do código.", en: "Enter the 6-digit code." }) }, { status: 400 });
  }
  const resultado = await confereCodigo(novo, code, { proposito: "troca", dono: viewer.id });
  if (resultado === "bloqueado") return NextResponse.json({ error: t({ pt: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez.", en: "Too many attempts. Please wait a few minutes before trying again." }) }, { status: 429 });
  if (resultado === "errado") return NextResponse.json({ error: t({ pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.", en: "That code is wrong or has expired. Use the one from the latest email or request a new one." }) }, { status: 400 });

  try {
    await prisma.user.update({ where: { id: viewer.id }, data: { email: novo, emailVerified: new Date() } });
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: t({ pt: "Esse e-mail já é de outra conta.", en: "That email belongs to another account." }) }, { status: 409 });
    }
    throw err;
  }
  avisaDepois(
    viewer.email,
    t({ pt: "O e-mail da sua conta mudou", en: "Your account email has changed" }),
    t({
      pt: `A sua conta no Ficha Forge passou a usar outro endereço (${novo}). Este endereço não recebe mais os e-mails da conta.`,
      en: `Your Ficha Forge account now uses a different address (${novo}). This address will no longer receive account emails.`,
    }),
    t.lang,
  );
  return NextResponse.json({ ok: true, email: novo });
}
