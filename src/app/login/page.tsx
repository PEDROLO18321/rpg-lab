"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Carregando from "@/components/ui/Carregando";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";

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

  if (verifying) {
    return <VerifyEmail email={form.email} password={form.password} callbackUrl={callbackUrl} onBack={() => setVerifying(false)} />;
  }

  return (
    <AuthShell
      title="Bem-vindo de volta"
      subtitle="Entre para acessar suas fichas."
      footer={<>Não tem uma conta? <Link href="/register">Criar conta grátis</Link></>}
    >
      <form onSubmit={handleSubmit} className="auth__form">
        {error && (
          <div role="alert" className="ui-alert"><Icon name="alert" size={16} />{error}</div>
        )}
        <TextField
          label="Email"
          type="email"
          placeholder="seu@email.com"
          value={form.email}
          onChange={set("email")}
          autoComplete="email"
          required
        />
        <TextField
          label="Senha"
          type="password"
          placeholder="Sua senha"
          value={form.password}
          onChange={set("password")}
          autoComplete="current-password"
          required
        />
        <Button type="submit" size="lg" block loading={loading}>
          {loading ? "Entrando…" : "Entrar"}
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
        <main id="conteudo" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Carregando />
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
