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
  if (!viewer) return { erro: NextResponse.json({ error: t({ pt: "Entre na sua conta.", en: "Please sign in to your account.", es: "Inicia sesión en tu cuenta.", zh: "请登录你的账户。" }) }, { status: 401 }) };
  if (viewer.isMaster) return { erro: NextResponse.json({ error: t({ pt: "A conta principal entra pelo nome e não tem e-mail para trocar.", en: "The main account signs in with its name and has no email to change.", es: "La cuenta principal inicia sesión con su nombre y no tiene correo para cambiar.", zh: "主账户使用名字登录，没有可更改的邮箱。" }) }, { status: 403 }) };
  if (!emailAtivo()) return { erro: NextResponse.json({ error: t({ pt: "A troca de e-mail está indisponível agora.", en: "Changing your email is unavailable right now.", es: "El cambio de correo no está disponible ahora.", zh: "更改邮箱功能暂时不可用。" }) }, { status: 503 }) };
  return { viewer };
}

export async function POST(req: NextRequest) {
  const t = await getT();
  const { viewer, erro } = await contaQuePode();
  if (erro) return erro;

  const { email, password } = (await req.json().catch(() => null)) ?? {};
  const novo = lerEmail(email);
  if (!EMAIL_VALIDO.test(novo) || novo.length > 254) return NextResponse.json({ error: t({ pt: "Digite um e-mail válido.", en: "Enter a valid email address.", es: "Escribe un correo electrónico válido.", zh: "请输入有效的邮箱地址。" }) }, { status: 400 });
  if (novo === viewer.email) return NextResponse.json({ error: t({ pt: "Esse já é o e-mail da sua conta.", en: "That's already your account's email.", es: "Ese ya es el correo de tu cuenta.", zh: "这已经是你账户的邮箱。" }) }, { status: 400 });

  // Com senha, pede a senha: quem pegou o computador aberto não leva a conta.
  const user = await prisma.user.findUnique({ where: { id: viewer.id }, select: { password: true } });
  if (user?.password && (typeof password !== "string" || !(await bcrypt.compare(password, user.password)))) {
    return NextResponse.json({ error: t({ pt: "A senha não confere.", en: "The password is incorrect.", es: "La contraseña no es correcta.", zh: "密码不正确。" }) }, { status: 400 });
  }
  if (await prisma.user.findUnique({ where: { email: novo }, select: { id: true } })) {
    return NextResponse.json({ error: t({ pt: "Esse e-mail já é de outra conta.", en: "That email belongs to another account.", es: "Ese correo ya pertenece a otra cuenta.", zh: "该邮箱已属于另一个账户。" }) }, { status: 409 });
  }

  try {
    await enviaCodigo(novo, { proposito: "troca", dono: viewer.id, lang: t.lang });
  } catch (err) {
    console.error("Falha ao enviar o código de troca de e-mail:", err);
    return NextResponse.json({ error: t({ pt: "Não conseguimos enviar o e-mail agora. Tente de novo em alguns minutos.", en: "We couldn't send the email just now. Please try again in a few minutes.", es: "No pudimos enviar el correo ahora. Inténtalo de nuevo en unos minutos.", zh: "暂时无法发送邮件，请几分钟后再试。" }) }, { status: 502 });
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
    return NextResponse.json({ error: t({ pt: "Digite os 6 dígitos do código.", en: "Enter the 6-digit code.", es: "Escribe el código de 6 dígitos.", zh: "请输入 6 位验证码。" }) }, { status: 400 });
  }
  const resultado = await confereCodigo(novo, code, { proposito: "troca", dono: viewer.id });
  if (resultado === "bloqueado") return NextResponse.json({ error: t({ pt: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez.", en: "Too many attempts. Please wait a few minutes before trying again.", es: "Lo intentaste demasiadas veces. Espera unos minutos antes de volver a intentarlo.", zh: "尝试次数过多，请等几分钟后再试。" }) }, { status: 429 });
  if (resultado === "errado") return NextResponse.json({ error: t({ pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.", en: "That code is wrong or has expired. Use the one from the latest email or request a new one.", es: "Ese código no es correcto o ya venció. Usa el del correo más reciente o pide uno nuevo.", zh: "验证码错误或已过期。请使用最新邮件中的验证码，或重新获取。" }) }, { status: 400 });

  try {
    await prisma.user.update({ where: { id: viewer.id }, data: { email: novo, emailVerified: new Date() } });
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return NextResponse.json({ error: t({ pt: "Esse e-mail já é de outra conta.", en: "That email belongs to another account.", es: "Ese correo ya pertenece a otra cuenta.", zh: "该邮箱已属于另一个账户。" }) }, { status: 409 });
    }
    throw err;
  }
  avisaDepois(
    viewer.email,
    t({ pt: "O e-mail da sua conta mudou", en: "Your account email has changed", es: "El correo de tu cuenta cambió", zh: "你的账户邮箱已更改" }),
    t({
      pt: `A sua conta no Ficha Forge passou a usar outro endereço (${novo}). Este endereço não recebe mais os e-mails da conta.`,
      en: `Your Ficha Forge account now uses a different address (${novo}). This address will no longer receive account emails.`, es: `Tu cuenta de Ficha Forge ahora usa otra dirección (${novo}). Esta dirección ya no recibirá los correos de la cuenta.`, zh: `你的 Ficha Forge 账户已改用另一个邮箱（${novo}）。此邮箱将不再接收账户邮件。`,
    }),
    t.lang,
  );
  return NextResponse.json({ ok: true, email: novo });
}
