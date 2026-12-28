import nodemailer from "nodemailer";
import { after } from "next/server";
import { htmlLang, pick, type Lang, type Texto } from "@/lib/i18n";

// ─── Envio de e-mail ─────────────────────────────────────────────────────────
// SMTP do Gmail por padrão: é grátis e entrega para qualquer endereço, enquanto
// os serviços dedicados exigem domínio próprio. Pede uma "senha de app" do
// Google, nunca a senha da conta.

/** Sem as variáveis de envio, o site não exige e-mail confirmado (caso do ambiente local). */
export function emailAtivo(): boolean {
  return !!process.env.EMAIL_USER && !!process.env.EMAIL_PASSWORD;
}

export async function enviaEmail(para: string, { subject, text, html }: { subject: string; text: string; html: string }) {
  const port = Number(process.env.EMAIL_PORT ?? 465);
  await nodemailer
    .createTransport({
      host: process.env.EMAIL_HOST ?? "smtp.gmail.com",
      port,
      secure: port === 465,
      // O Google mostra a senha de app em grupos separados por espaço.
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD?.replace(/\s/g, "") },
      connectionTimeout: 10_000,
    })
    .sendMail({ from: { name: "Ficha Forge", address: process.env.EMAIL_USER! }, to: para, subject, text, html });
}

/** Para que serve o código: cada um tem texto próprio e não vale para os outros. */
export type Proposito = "confirmar" | "senha" | "troca";

const TEXTOS: Record<Proposito, Record<"titulo" | "pedido" | "ignore", Texto>> = {
  confirmar: {
    titulo: { pt: "Confirme seu e-mail", en: "Confirm your email", es: "Confirma tu correo electrónico", zh: "确认你的邮箱" },
    pedido: { pt: "Digite este código no site para ativar sua conta:", en: "Enter this code on the site to activate your account:", es: "Escribe este código en el sitio para activar tu cuenta:", zh: "请在网站上输入此验证码以激活你的账户：" },
    ignore: { pt: "Se você não criou uma conta no Ficha Forge, ignore este e-mail.", en: "If you didn't create a Ficha Forge account, please ignore this email.", es: "Si no creaste una cuenta en Ficha Forge, ignora este correo.", zh: "如果你没有注册 Ficha Forge 账户，请忽略此邮件。" },
  },
  senha: {
    titulo: { pt: "Crie uma senha nova", en: "Create a new password", es: "Crea una contraseña nueva", zh: "设置新密码" },
    pedido: { pt: "Digite este código no site para criar uma senha nova:", en: "Enter this code on the site to create a new password:", es: "Escribe este código en el sitio para crear una contraseña nueva:", zh: "请在网站上输入此验证码以设置新密码：" },
    ignore: { pt: "Se você não pediu uma senha nova, ignore este e-mail: a sua senha continua a mesma.", en: "If you didn't ask for a new password, please ignore this email: your password stays the same.", es: "Si no pediste una contraseña nueva, ignora este correo: tu contraseña sigue siendo la misma.", zh: "如果你没有申请新密码，请忽略此邮件：你的密码保持不变。" },
  },
  troca: {
    titulo: { pt: "Confirme o seu novo e-mail", en: "Confirm your new email", es: "Confirma tu nuevo correo electrónico", zh: "确认你的新邮箱" },
    pedido: { pt: "Digite este código no site para passar a usar este endereço na sua conta:", en: "Enter this code on the site to start using this address for your account:", es: "Escribe este código en el sitio para empezar a usar esta dirección en tu cuenta:", zh: "请在网站上输入此验证码，以便你的账户开始使用此邮箱：" },
    ignore: { pt: "Se você não pediu essa troca, ignore este e-mail: nada muda.", en: "If you didn't ask for this change, please ignore this email: nothing will change.", es: "Si no pediste este cambio, ignora este correo: nada cambia.", zh: "如果你没有申请此更改，请忽略此邮件：一切都不会改变。" },
  },
};

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Molde dos e-mails: título, parágrafos, o código em destaque (se houver) e a nota final. */
function molde(titulo: string, paragrafos: string[], nota: string, codigo?: string, lang: Lang = "pt") {
  const p = (t: string) => `<tr><td style="padding:10px 32px 0;text-align:center;font-size:15px;line-height:1.6;color:#aab4c4;">${esc(t)}</td></tr>`;
  return `<!doctype html>
<html lang="${htmlLang(lang)}">
<body style="margin:0;padding:32px 16px;background:#080b12;font-family:${lang === "zh" ? "Arial,Helvetica,'PingFang SC','Microsoft YaHei',sans-serif" : "Arial,Helvetica,sans-serif"};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#111622;border:1px solid #4d3f1d;border-radius:16px;">
      <tr><td style="padding:32px 32px 0;text-align:center;font-family:Georgia,serif;font-size:20px;font-weight:bold;color:#e8b84b;">Ficha Forge</td></tr>
      <tr><td style="padding:20px 32px 0;text-align:center;font-size:24px;font-weight:bold;color:#f1f3f7;">${esc(titulo)}</td></tr>
      ${paragrafos.slice(0, 1).map(p).join("")}
      ${codigo ? `<tr><td style="padding:24px 32px;">
        <div style="padding:18px 0;background:#1a2130;border:1px solid #4d3f1d;border-radius:12px;text-align:center;font-family:'Courier New',monospace;font-size:36px;font-weight:bold;letter-spacing:10px;text-indent:10px;color:#e8b84b;">${codigo}</div>
      </td></tr>` : ""}
      ${paragrafos.slice(1).map(p).join("")}
      <tr><td style="padding:20px 32px 32px;text-align:center;font-size:13px;line-height:1.6;color:#8896aa;">${esc(nota)}</td></tr>
    </table>
  </td></tr></table>
</body>
</html>`;
}

/**
 * E-mail com um código de 6 dígitos. Não leva o nome digitado no cadastro: quem
 * cadastra o e-mail de outra pessoa poderia usar o campo para mandar texto a ela.
 */
export function emailDoCodigo(codigo: string, minutos: number, proposito: Proposito = "confirmar", lang: Lang = "pt") {
  const { titulo, pedido, ignore } = TEXTOS[proposito];
  const t = { titulo: pick(lang, titulo), pedido: pick(lang, pedido), ignore: pick(lang, ignore) };
  const aviso = pick(lang, {
    pt: `O código vale por ${minutos} minutos. Não passe este código para ninguém: a equipe do Ficha Forge nunca vai pedir.`,
    en: `The code is valid for ${minutes(minutos)}. Don't share it with anyone: the Ficha Forge team will never ask for it.`,
    es: `El código es válido por ${minutos} ${minutos === 1 ? "minuto" : "minutos"}. No compartas este código con nadie: el equipo de Ficha Forge nunca te lo va a pedir.`, zh: `验证码 ${minutos} 分钟内有效。请勿将验证码告诉任何人：Ficha Forge 团队绝不会向你索要。`,
  });
  return {
    subject: pick(lang, { pt: `${codigo} é o seu código do Ficha Forge`, en: `${codigo} is your Ficha Forge code`, es: `${codigo} es tu código de Ficha Forge`, zh: `${codigo} 是你的 Ficha Forge 验证码` }),
    text: `${t.titulo}\n\n${t.pedido} ${codigo}\n\n${aviso}\n\n${t.ignore}`,
    html: molde(t.titulo, [t.pedido, aviso], t.ignore, codigo, lang),
  };
}

const minutes = (n: number) => `${n} minute${n === 1 ? "" : "s"}`;

/** Aviso de segurança, sem código: avisa o dono quando a senha ou o e-mail da conta mudam. */
export function emailDeAviso(titulo: string, texto: string, lang: Lang = "pt") {
  const nota = pick(lang, {
    pt: "Se não foi você, crie uma senha nova agora em Entrar → Esqueci minha senha, ou responda este e-mail.",
    en: "If this wasn't you, create a new password now via Sign in → Forgot your password?, or reply to this email.",
    es: "Si no fuiste tú, crea una contraseña nueva ahora en Iniciar sesión → ¿Olvidaste tu contraseña?, o responde este correo.", zh: "如果这不是你本人操作，请立即通过 登录 → 忘记密码？ 设置新密码，或回复此邮件。",
  });
  return {
    subject: `${titulo} · Ficha Forge`,
    text: `${titulo}\n\n${texto}\n\n${nota}`,
    html: molde(titulo, [texto], nota, undefined, lang),
  };
}

/** Manda o aviso depois de responder ao pedido, sem atrasar a tela; uma falha só vai para o log. */
export function avisaDepois(para: string, titulo: string, texto: string, lang: Lang = "pt") {
  if (!emailAtivo()) return;
  after(() => enviaEmail(para, emailDeAviso(titulo, texto, lang)).catch((err) => console.error(`Falha ao enviar o aviso "${titulo}":`, err)));
}
