import nodemailer from "nodemailer";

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
    .sendMail({ from: { name: "RPG Lab", address: process.env.EMAIL_USER! }, to: para, subject, text, html });
}

/**
 * E-mail com o código de confirmação. Não leva o nome digitado no cadastro: quem
 * cadastra o e-mail de outra pessoa poderia usar o campo para mandar texto a ela.
 */
export function emailDoCodigo(codigo: string, minutos: number) {
  const aviso = `O código vale por ${minutos} minutos. Não passe este código para ninguém: a equipe do RPG Lab nunca vai pedir.`;
  const ignore = "Se você não criou uma conta no RPG Lab, ignore este e-mail.";
  return {
    subject: `${codigo} é o seu código do RPG Lab`,
    text: `Confirme seu e-mail\n\nDigite este código no site para ativar sua conta: ${codigo}\n\n${aviso}\n\n${ignore}`,
    html: `<!doctype html>
<html lang="pt-BR">
<body style="margin:0;padding:32px 16px;background:#080b12;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#111622;border:1px solid #4d3f1d;border-radius:16px;">
      <tr><td style="padding:32px 32px 0;text-align:center;font-family:Georgia,serif;font-size:20px;font-weight:bold;color:#e8b84b;">RPG Lab</td></tr>
      <tr><td style="padding:20px 32px 0;text-align:center;font-size:24px;font-weight:bold;color:#f1f3f7;">Confirme seu e-mail</td></tr>
      <tr><td style="padding:10px 32px 0;text-align:center;font-size:15px;line-height:1.6;color:#aab4c4;">Digite este código no site para ativar sua conta:</td></tr>
      <tr><td style="padding:24px 32px;">
        <div style="padding:18px 0;background:#1a2130;border:1px solid #4d3f1d;border-radius:12px;text-align:center;font-family:'Courier New',monospace;font-size:36px;font-weight:bold;letter-spacing:10px;text-indent:10px;color:#e8b84b;">${codigo}</div>
      </td></tr>
      <tr><td style="padding:0 32px;text-align:center;font-size:14px;line-height:1.6;color:#aab4c4;">${aviso}</td></tr>
      <tr><td style="padding:20px 32px 32px;text-align:center;font-size:13px;line-height:1.6;color:#8896aa;">${ignore}</td></tr>
    </table>
  </td></tr></table>
</body>
</html>`,
  };
}
