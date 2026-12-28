import { NextRequest, NextResponse } from "next/server";
import { getT } from "@/lib/i18n/server";
import { prisma } from "@/lib/prisma";
import { emailAtivo } from "@/lib/email";
import { enviaCodigo } from "@/lib/emailCode";
import { EMAIL_VALIDO } from "@/lib/account";
import { isMaster } from "@/lib/access/features";
import { identificaOrigem, registraTentativa } from "@/lib/rateLimit";

/** Dez pedidos por hora e por origem; o mesmo e-mail ainda espera um minuto entre códigos. */
const LIMITE = { max: 10, janelaSeg: 3600 };

/**
 * Esqueci minha senha, etapa 1: manda o código ao e-mail. A resposta é a mesma
 * exista a conta ou não, para ninguém descobrir quem tem cadastro.
 */
export async function POST(req: NextRequest) {
  const t = await getT();
  if (!emailAtivo()) {
    return NextResponse.json({ error: t({ pt: "A recuperação por e-mail está indisponível agora.", en: "Email recovery is unavailable right now.", es: "La recuperación por correo no está disponible ahora.", zh: "邮箱找回功能暂时不可用。" }) }, { status: 503 });
  }
  const porta = await registraTentativa(`senha:${identificaOrigem(req)}`, LIMITE);
  if (!porta.permitido) {
    return NextResponse.json(
      { error: t({ pt: "Muitos pedidos deste endereço. Tente de novo mais tarde.", en: "Too many requests from this address. Please try again later.", es: "Demasiadas solicitudes desde esta dirección. Inténtalo de nuevo más tarde.", zh: "此地址的请求过多，请稍后再试。" }) },
      { status: 429, headers: { "Retry-After": String(porta.esperaSeg) } },
    );
  }

  const { email } = (await req.json().catch(() => null)) ?? {};
  const normalizado = typeof email === "string" ? email.toLowerCase().trim() : "";
  if (!EMAIL_VALIDO.test(normalizado) || normalizado.length > 254) {
    return NextResponse.json({ error: t({ pt: "Digite um e-mail válido.", en: "Enter a valid email address.", es: "Escribe un correo electrónico válido.", zh: "请输入有效的邮箱地址。" }) }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: normalizado }, select: { id: true } });
  if (user && !isMaster(normalizado)) {
    try {
      await enviaCodigo(normalizado, { proposito: "senha", lang: t.lang });
    } catch (err) {
      // Responder erro aqui contaria que a conta existe.
      console.error("Falha ao enviar o código de senha nova:", err);
    }
  }
  return NextResponse.json({ ok: true });
}
