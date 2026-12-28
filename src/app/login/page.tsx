"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { Button, Field, Input, Note, Skeleton } from "@/components/kit";
import { isMaster } from "@/lib/access/features";
import { useT } from "@/lib/i18n/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const t = useT();
  const callbackUrl = params.get("callbackUrl") ?? "/";

  const urlError = params.get("error");
  const [form, setForm]   = useState({ email: "", password: "" });
  const [error, setError] = useState(urlError ? authError(t.lang, urlError) : "");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (result?.code === "email_not_verified") {
        setVerifying(true);
        return;
      }
      if (result?.error) {
        setError(authError(t.lang, result.code));
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  // O campo só aceita e-mail. A única exceção é a conta principal, que entra com o nome.
  const asMaster = isMaster(form.email.trim().toLowerCase()) && form.password !== "";

  if (verifying) {
    return <VerifyEmail email={form.email} password={form.password} callbackUrl={callbackUrl} onBack={() => setVerifying(false)} />;
  }

  return (
    <AuthShell
      mode="login"
      title={t({ pt: "Sua mesa está esperando", en: "Your table is waiting" })}
      subtitle={t({ pt: "Entre para abrir suas fichas e continuar de onde parou.", en: "Sign in to open your sheets and pick up where you left off." })}
      footer={<>{t({ pt: "Primeira vez por aqui?", en: "New here?" })} <Link href="/register">{t({ pt: "Crie sua conta grátis", en: "Create your free account" })}</Link></>}
    >
      <form onSubmit={handleSubmit} className="au__form" noValidate={asMaster}>
        {error && <Note tone="bad">{error}</Note>}
        <Field label={t({ pt: "E-mail", en: "Email" })} htmlFor="login-email">
          <Input
            id="login-email"
            type="email"
            placeholder={t({ pt: "voce@exemplo.com", en: "you@example.com" })}
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </Field>
        <Field
          label={t({ pt: "Senha", en: "Password" })}
          htmlFor="login-senha"
          hint={<Link href={form.email.includes("@") ? `/esqueci-senha?email=${encodeURIComponent(form.email.trim())}` : "/esqueci-senha"}>{t({ pt: "Esqueci minha senha", en: "Forgot your password?" })}</Link>}
        >
          <Input
            id="login-senha"
            type="password"
            placeholder={t({ pt: "Sua senha", en: "Your password" })}
            value={form.password}
            onChange={set("password")}
            autoComplete="current-password"
            required
          />
        </Field>
        <Button type="submit" variant="brand" size="lg" block disabled={loading}>
          {loading ? t({ pt: "Abrindo a porta…", en: "Opening the door…" }) : t({ pt: "Entrar", en: "Sign in" })}
        </Button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        // Sem fallback, o HTML servido não tem landmark nenhum e o "Pular para
        // o conteúdo" aponta para o vazio até a hidratação.
        <main id="conteudo" className="au" aria-busy="true">
          <div className="au__stage"><Skeleton h={360} style={{ borderRadius: 24 }} /></div>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
