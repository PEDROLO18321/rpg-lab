"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Carregando from "@/components/ui/Carregando";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "Email ou senha incorretos.",
  Default: "Ocorreu um erro. Tente novamente.",
};

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/";

  const urlError = params.get("error");
  const [form, setForm]   = useState({ email: "", password: "" });
  const [error, setError] = useState(urlError ? (ERROR_MESSAGES[urlError] ?? ERROR_MESSAGES.Default) : "");
  const [loading, setLoading] = useState(false);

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

      if (result?.error) {
        setError(ERROR_MESSAGES[result.code ?? ""] ?? ERROR_MESSAGES.Default);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } finally {
      setLoading(false);
    }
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
