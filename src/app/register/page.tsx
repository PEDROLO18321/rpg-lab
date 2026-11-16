"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm]       = useState({ name: "", email: "", password: "" });
  const [error, setError]     = useState("");
  const [success, setSuccess] = useState(false);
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

      setSuccess(true);
      setTimeout(() => router.push("/login"), 1500);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Criar conta"
      subtitle="Comece gratuitamente. Sem cartão de crédito."
      footer={<>Já tem uma conta? <Link href="/login">Entrar</Link></>}
    >
      <form onSubmit={handleSubmit} className="auth__form">
        {success && (
          <div role="status" className="ui-alert ui-alert--success"><Icon name="check" size={16} />Conta criada! Redirecionando para o login…</div>
        )}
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
