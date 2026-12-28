import NextAuth, { CredentialsSignin } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { emailAtivo } from "@/lib/email";
import { confereCodigo, enviaCodigo } from "@/lib/emailCode";
import { registraTentativa, limpaTentativas } from "@/lib/rateLimit";
import { marcaDaSenha } from "@/lib/account";
import { getLang } from "@/lib/i18n/server";

class InvalidCredentials extends CredentialsSignin {
  code = "invalid_credentials";
}

class ExcessoDeTentativas extends CredentialsSignin {
  code = "too_many_attempts";
}

class EmailNaoConfirmado extends CredentialsSignin {
  code = "email_not_verified";
}

class CodigoErrado extends CredentialsSignin {
  code = "invalid_code";
}

class EmailNaoSaiu extends CredentialsSignin {
  code = "email_failed";
}

/** Entrar com o Google só liga quando as duas chaves existem. O Auth.js lê
 *  AUTH_GOOGLE_ID e AUTH_GOOGLE_SECRET sozinho; sem elas, o botão nem aparece. */
export const googleAtivo = () => !!process.env.AUTH_GOOGLE_ID && !!process.env.AUTH_GOOGLE_SECRET;

/** Dez tentativas por email a cada quinze minutos. */
const LIMITE_LOGIN = { max: 10, janelaSeg: 900 };

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email:    { label: "Email",  type: "email"    },
        password: { label: "Senha",  type: "password" },
        code:     { label: "Código", type: "text"     },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // Emails são gravados em minúsculas no cadastro — normaliza na busca
        // para que a caixa digitada no login não impeça o acesso.
        const email = (credentials.email as string).toLowerCase().trim();

        // Medido antes de existir: 20 senhas erradas seguidas passavam sem um
        // único bloqueio. A chave é o email, não o IP — um ataque distribuído
        // troca de endereço, mas continua mirando a mesma conta.
        const porta = registraTentativa(`login:${email}`, LIMITE_LOGIN);
        if (!porta.permitido) throw new ExcessoDeTentativas();

        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !user.password) throw new InvalidCredentials();

        const valid = await bcrypt.compare(
          credentials.password as string,
          user.password,
        );
        if (!valid) throw new InvalidCredentials();

        // Senha certa, e-mail ainda não confirmado: sem código, manda um; com
        // código, confere. Só quem sabe a senha chega até aqui.
        if (emailAtivo() && !user.emailVerified) {
          if (!credentials.code) {
            try {
              await enviaCodigo(email, { lang: await getLang() });
            } catch (err) {
              console.error("Falha ao enviar o código por e-mail:", err);
              throw new EmailNaoSaiu();
            }
            throw new EmailNaoConfirmado();
          }
          const resultado = await confereCodigo(email, String(credentials.code));
          if (resultado === "bloqueado") throw new ExcessoDeTentativas();
          if (resultado === "errado") throw new CodigoErrado();
          await prisma.user.update({ where: { id: user.id }, data: { emailVerified: new Date() } });
        }

        // Acertou: zera a contagem, senão um usuário que erra nove vezes e
        // acerta na décima continuaria perto do bloqueio pelo resto da janela.
        limpaTentativas(`login:${email}`);
        return user;
      },
    }),
    // Quem já tem conta com o mesmo e-mail entra nela pelo Google, como nos sites
    // grandes. É seguro porque o callback signIn exige e-mail confirmado pelo Google.
    ...(googleAtivo() ? [Google({ allowDangerousEmailAccountLinking: true })] : []),
  ],
  callbacks: {
    signIn({ account, profile }) {
      if (account?.provider === "google") return profile?.email_verified === true;
      return true;
    },
    // Toda leitura da sessão confere a conta: se ela foi excluída ou a senha
    // mudou, o login cai (vale para os outros aparelhos depois de trocar a senha).
    async jwt({ token, user }) {
      if (user?.id) {
        const conta = await prisma.user.findUnique({ where: { id: user.id }, select: { password: true } });
        token.id = user.id;
        token.pw = marcaDaSenha(conta?.password);
        return token;
      }
      if (!token.id) return token;
      const conta = await prisma.user.findUnique({ where: { id: token.id as string }, select: { password: true } });
      if (!conta) return null;
      // Logins feitos antes desta conferência não têm a marca: seguem até sair.
      if (token.pw !== undefined && token.pw !== marcaDaSenha(conta.password)) return null;
      return token;
    },
    session({ session, token }) {
      if (token?.id) session.user.id = token.id as string;
      return session;
    },
  },
  events: {
    // O Google provou que a pessoa é dona do e-mail: a conta fica confirmada.
    // Com a confirmação por código ligada, conta não confirmada pode ter sido
    // criada por outra pessoa com esse e-mail; então a senha dela deixa de valer.
    // Sem envio de e-mail, ninguém é confirmado, e a senha continua.
    async signIn({ user, account }) {
      if (account?.provider !== "google" || !user.id) return;
      await prisma.user.updateMany({
        where: { id: user.id, emailVerified: null },
        data: emailAtivo() ? { emailVerified: new Date(), password: null } : { emailVerified: new Date() },
      });
    },
  },
});
