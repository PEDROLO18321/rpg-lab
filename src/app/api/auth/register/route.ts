import { NextRequest, NextResponse } from "next/server";
import { getT } from "@/lib/i18n/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { emailAtivo } from "@/lib/email";
import { registraTentativa, identificaOrigem } from "@/lib/rateLimit";

/**
 * Vinte contas por hora e por origem.
 *
 * O número é folgado de propósito. Limitar por IP pune rede compartilhada: numa
 * loja de jogos ou num evento, todos saem pelo mesmo endereço, e um teto apertado
 * trancaria a mesa inteira depois do quinto jogador. Vinte continua impedindo criação em
 * massa automatizada, que é o abuso real, sem transformar NAT em bloqueio.
 *
 * Descoberto na prática: o teto de cinco quebrou a própria suíte ponta a ponta,
 * que cria alguns usuários por execução a partir de um endereço só.
 */
const LIMITE = { max: 20, janelaSeg: 3600 };

/** Um endereço só: vírgula ou ponto e vírgula mandariam o código para vários. */
const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

export async function POST(req: NextRequest) {
  const t = await getT();
  try {
    const porta = await registraTentativa(`cadastro:${identificaOrigem(req)}`, LIMITE);
    if (!porta.permitido) {
      return NextResponse.json(
        { error: t({ pt: "Muitas contas criadas deste endereço. Tente novamente mais tarde.", en: "Too many accounts created from this address. Please try again later.", es: "Se crearon demasiadas cuentas desde esta dirección. Inténtalo de nuevo más tarde.", zh: "此地址创建的账户过多，请稍后再试。" }) },
        { status: 429, headers: { "Retry-After": String(porta.esperaSeg) } },
      );
    }

    const { name, email, password } = (await req.json().catch(() => null)) ?? {};

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string"
      || !name.trim() || !email.trim() || !password) {
      return NextResponse.json(
        { error: t({ pt: "Preencha todos os campos.", en: "Please fill in all the fields.", es: "Completa todos los campos.", zh: "请填写所有字段。" }) },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: t({ pt: "A senha deve ter no mínimo 8 caracteres.", en: "Your password must be at least 8 characters.", es: "La contraseña debe tener al menos 8 caracteres.", zh: "密码至少需要 8 个字符。" }) },
        { status: 400 },
      );
    }

    if (name.length > 80 || email.length > 254 || password.length > 200) {
      return NextResponse.json({ error: t({ pt: "Um dos campos é longo demais.", en: "One of the fields is too long.", es: "Uno de los campos es demasiado largo.", zh: "某个字段过长。" }) }, { status: 400 });
    }

    // Normaliza antes de consultar: o email é gravado em minúsculas, então a
    // checagem de duplicata precisa usar a mesma forma — senão "A@x.com" passa
    // pela checagem e estoura na constraint única como erro 500.
    const normalizedEmail = email.toLowerCase().trim();

    if (!EMAIL.test(normalizedEmail)) {
      return NextResponse.json({ error: t({ pt: "Digite um email válido.", en: "Enter a valid email address.", es: "Escribe un correo electrónico válido.", zh: "请输入有效的邮箱地址。" }) }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { _count: { select: { characters: true, campaigns: true } } },
    });
    // Conta vazia que nunca foi confirmada pode ser refeita: senão, quem errou a
    // senha no cadastro, ou teve o email usado por outra pessoa, ficaria preso.
    const pendente = !!existing && emailAtivo() && !existing.emailVerified
      && existing._count.characters + existing._count.campaigns === 0;
    if (existing && !pendente) {
      return NextResponse.json(
        { error: t({ pt: "Este email já está cadastrado.", en: "This email is already registered.", es: "Este correo ya está registrado.", zh: "此邮箱已被注册。" }) },
        { status: 409 },
      );
    }

    const hashed = await bcrypt.hash(password, 12);

    if (pendente) {
      // `emailVerified: null` de novo aqui: a conta pode ter sido confirmada agora mesmo.
      const { count } = await prisma.user.updateMany({
        where: { email: normalizedEmail, emailVerified: null },
        data: { name: name.trim(), password: hashed },
      });
      return count > 0
        ? NextResponse.json({ ok: true }, { status: 201 })
        : NextResponse.json({ error: t({ pt: "Este email já está cadastrado.", en: "This email is already registered.", es: "Este correo ya está registrado.", zh: "此邮箱已被注册。" }) }, { status: 409 });
    }

    try {
      await prisma.user.create({
        data: { name: name.trim(), email: normalizedEmail, password: hashed },
      });
    } catch (err) {
      // Corrida entre duas requisições simultâneas com o mesmo email.
      if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
        return NextResponse.json(
          { error: t({ pt: "Este email já está cadastrado.", en: "This email is already registered.", es: "Este correo ya está registrado.", zh: "此邮箱已被注册。" }) },
          { status: 409 },
        );
      }
      throw err;
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: t({ pt: "Erro interno. Tente novamente.", en: "Internal error. Please try again.", es: "Error interno. Inténtalo de nuevo.", zh: "内部错误，请重试。" }) },
      { status: 500 },
    );
  }
}
