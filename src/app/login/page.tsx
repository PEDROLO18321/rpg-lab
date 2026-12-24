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

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/";

  const urlError = params.get("error");
  const [form, setForm]   = useState({ email: "", password: "" });
  const [error, setError] = useState(urlError ? authError(urlError) : "");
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
        setError(authError(result.code));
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
      title="Sua mesa está esperando"
      subtitle="Entre para abrir suas fichas e continuar de onde parou."
      footer={<>Primeira vez por aqui? <Link href="/register">Crie sua conta grátis</Link></>}
    >
      <form onSubmit={handleSubmit} className="au__form" noValidate={asMaster}>
        {error && <Note tone="bad">{error}</Note>}
        <Field label="E-mail" htmlFor="login-email">
          <Input
            id="login-email"
            type="email"
            placeholder="voce@exemplo.com"
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </Field>
        <Field
          label="Senha"
          htmlFor="login-senha"
          hint={<Link href={form.email.includes("@") ? `/esqueci-senha?email=${encodeURIComponent(form.email.trim())}` : "/esqueci-senha"}>Esqueci minha senha</Link>}
        >
          <Input
            id="login-senha"
            type="password"
            placeholder="Sua senha"
            value={form.password}
            onChange={set("password")}
            autoComplete="current-password"
            required
          />
        </Field>
        <Button type="submit" variant="brand" size="lg" block disabled={loading}>
          {loading ? "Abrindo a porta…" : "Entrar"}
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
