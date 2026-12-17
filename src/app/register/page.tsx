"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { VerifyEmail } from "@/components/auth/VerifyEmail";
import { Button, Field, Input, Note } from "@/components/kit";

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
        setError(data.error ?? "Não foi possível criar a conta. Tente de novo em instantes.");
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
      title="Monte sua conta de aventureiro"
      subtitle="Grátis para começar e sem cartão. Leva menos de um minuto."
      footer={<>Já tem conta? <Link href="/login">Entre por aqui</Link></>}
    >
      <form onSubmit={handleSubmit} className="au__form">
        {error && <Note tone="bad">{error}</Note>}
        <Field label="Como devemos chamar você?" htmlFor="reg-nome">
          <Input
            id="reg-nome"
            type="text"
            placeholder="Seu nome ou apelido"
            value={form.name}
            onChange={set("name")}
            autoComplete="name"
            required
          />
        </Field>
        <Field label="E-mail" htmlFor="reg-email" hint="Enviaremos um código para confirmar este endereço.">
          <Input
            id="reg-email"
            type="email"
            placeholder="voce@exemplo.com"
            value={form.email}
            onChange={set("email")}
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Senha" htmlFor="reg-senha" hint="Use pelo menos 8 caracteres.">
          <Input
            id="reg-senha"
            type="password"
            placeholder="Crie uma senha"
            value={form.password}
            onChange={set("password")}
            autoComplete="new-password"
            required
          />
        </Field>
        <Button type="submit" variant="brand" size="lg" block disabled={loading}>
          {loading ? "Forjando a conta…" : "Criar conta"}
        </Button>
        <p className="k-small">
          Ao criar a conta, você aceita os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.
        </p>
      </form>
    </AuthShell>
  );
}
