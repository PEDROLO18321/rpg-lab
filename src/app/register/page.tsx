"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { Button, Field, Input, Note } from "@/components/kit";
import { useT } from "@/lib/i18n/client";

export default function RegisterPage() {
  const router = useRouter();
  const t = useT();
  const [form, setForm]       = useState({ name: "", email: "", password: "" });
  const [error, setError]     = useState("");
  const [verifying, setVerifying] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? t({ pt: "Não foi possível criar a conta. Tente de novo em instantes.", en: "We couldn't create your account. Please try again shortly.", es: "No pudimos crear tu cuenta. Inténtalo de nuevo en un momento.", zh: "无法创建你的账户，请稍后再试。" }));
        return;
      }

      // Entra direto. Com o email ainda por confirmar, o servidor manda o código.
      const result = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      if (result?.code === "email_not_verified") {
        setVerifying(true);
        return;
      }
      if (result?.error) {
        setError(authError(t.lang, result.code));
        return;
      }
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (verifying) {
    return <VerifyEmail email={form.email} password={form.password} callbackUrl="/" onBack={() => setVerifying(false)} />;
  }

  return (
    <AuthShell
      mode="register"
      title={t({ pt: "Monte sua conta de aventureiro", en: "Set up your adventurer account", es: "Crea tu cuenta de aventurero", zh: "创建你的冒险者账户" })}
      subtitle={t({ pt: "Grátis para começar e sem cartão. Leva menos de um minuto.", en: "Free to start, no card needed. It takes less than a minute.", es: "Gratis para empezar, sin tarjeta. Toma menos de un minuto.", zh: "免费开始，无需银行卡，不到一分钟即可完成。" })}
      footer={<>{t({ pt: "Já tem conta?", en: "Already have an account?", es: "¿Ya tienes una cuenta?", zh: "已有账户？" })} <Link href="/login">{t({ pt: "Entre por aqui", en: "Sign in here", es: "Inicia sesión aquí", zh: "在此登录" })}</Link></>}
    >
      <form onSubmit={handleSubmit} className="au__form">
        {error && <Note tone="bad">{error}</Note>}
        <Field label={t({ pt: "Como devemos chamar você?", en: "What should we call you?", es: "¿Cómo te llamamos?", zh: "我们该怎么称呼你？" })} htmlFor="reg-nome">
          <Input
            id="reg-nome"
            type="text"
            placeholder={t({ pt: "Seu nome ou apelido", en: "Your name or nickname", es: "Tu nombre o apodo", zh: "你的名字或昵称" })}
            value={form.name}
            onChange={set("name")}
            autoComplete="name"
            required
          />
        </Field>
        <Field label={t({ pt: "E-mail", en: "Email", es: "Correo electrónico", zh: "邮箱" })} htmlFor="reg-email" hint={t({ pt: "Enviaremos um código para confirmar este endereço.", en: "We'll send a code to confirm this address.", es: "Te enviaremos un código para confirmar esta dirección.", zh: "我们会发送验证码来确认这个邮箱。" })}>
          <Input
            id="reg-email"
            type="email"
            placeholder={t({ pt: "voce@exemplo.com", en: "you@example.com", es: "tu@ejemplo.com", zh: "you@example.com" })}
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </Field>
        <Field label={t({ pt: "Senha", en: "Password", es: "Contraseña", zh: "密码" })} htmlFor="reg-senha" hint={t({ pt: "Use pelo menos 8 caracteres.", en: "Use at least 8 characters.", es: "Usa al menos 8 caracteres.", zh: "至少 8 个字符。" })}>
          <Input
            id="reg-senha"
            type="password"
            placeholder={t({ pt: "Crie uma senha", en: "Create a password", es: "Crea una contraseña", zh: "设置密码" })}
            value={form.password}
            onChange={set("password")}
            autoComplete="new-password"
            required
          />
        </Field>
        <Button type="submit" variant="brand" size="lg" block disabled={loading}>
          {loading ? t({ pt: "Forjando a conta…", en: "Forging your account…", es: "Forjando tu cuenta…", zh: "正在锻造你的账户…" }) : t({ pt: "Criar conta", en: "Create account", es: "Crear cuenta", zh: "注册" })}
        </Button>
        <p className="k-small">
          {t.lang === "en"
            ? <>By creating an account, you agree to the <Link href="/termos">Terms of Use</Link> and the <Link href="/privacidade">Privacy Policy</Link>.</>
            : t.lang === "es"
            ? <>Al crear la cuenta, aceptas los <Link href="/termos">Términos de uso</Link> y la <Link href="/privacidade">Política de privacidad</Link>.</>
            : t.lang === "zh"
            ? <>注册即表示你同意<Link href="/termos">使用条款</Link>和<Link href="/privacidade">隐私政策</Link>。</>
            : <>Ao criar a conta, você aceita os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.</>}
        </p>
      </form>
    </AuthShell>
  );
}
