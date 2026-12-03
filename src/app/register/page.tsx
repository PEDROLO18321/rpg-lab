"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";

export default function RegisterPage() {
  const router = useRouter();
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
        setError(data.error ?? "Erro ao criar conta.");
        return;
      }

      // Entra direto. Com o email ainda por confirmar, o servidor manda o código.
      const result = await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      if (result?.code === "email_not_verified") {
        setVerifying(true);
        return;
      }
      if (result?.error) {
        setError(authError(result.code));
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (verifying) {
    return <VerifyEmail email={form.email} password={form.password} callbackUrl="/dashboard" onBack={() => setVerifying(false)} />;
  }

  return (
    <AuthShell
      title="Criar conta"
      subtitle="Comece gratuitamente. Sem cartão de crédito."
      footer={<>Já tem uma conta? <Link href="/login">Entrar</Link></>}
    >
      <form onSubmit={handleSubmit} className="auth__form">
        {error && (
          <div role="alert" className="ui-alert"><Icon name="alert" size={16} />{error}</div>
        )}
        <TextField
          label="Nome"
          type="text"
          placeholder="Seu nome"
          value={form.name}
          onChange={set("name")}
          autoComplete="name"
          required
        />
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
          placeholder="Mínimo 8 caracteres"
          value={form.password}
          onChange={set("password")}
          autoComplete="new-password"
          required
        />
        <Button type="submit" size="lg" block loading={loading}>
          {loading ? "Criando conta…" : "Criar conta"}
        </Button>
      </form>
    </AuthShell>
  );
}
