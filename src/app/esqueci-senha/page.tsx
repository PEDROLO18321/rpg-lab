"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { CODE_LENGTH, CodeField } from "@/components/auth/CodeField";
import { Button, Field, Input, Note, Skeleton } from "@/components/kit";

const RESEND_SECONDS = 60;

async function post(url: string, body: unknown): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, error: data.error };
  } catch {
    return { ok: false };
  }
}

const FALHA = "Algo deu errado do nosso lado. Tente de novo em instantes.";

// Esqueci minha senha: 1) e-mail; 2) código de 6 dígitos e a senha nova. Ao
// salvar, já entra na conta. Também serve para quem só entrava pelo Google
// criar uma senha.
function ForgotForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait === 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    const r = await post("/api/auth/senha/codigo", { email });
    setLoading(false);
    if (!r.ok) return setError(r.error ?? FALHA);
    if (step === "code") setNotice("Mandamos um código novo. O anterior deixou de valer.");
    setStep("code");
    setWait(RESEND_SECONDS);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const r = await post("/api/auth/senha/nova", { email, code, password });
      if (!r.ok) {
        setError(r.error ?? FALHA);
        return;
      }
      const login = await signIn("credentials", { email, password, redirect: false });
      router.push(login?.error ? "/login" : "/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (step === "email") {
    return (
      <AuthShell
        title="Esqueceu a senha?"
        subtitle="Digite o e-mail da conta. Mandamos um código de 6 dígitos para você criar uma senha nova."
        footer={<>Lembrou? <Link href="/login">Voltar para entrar</Link></>}
      >
        <form onSubmit={sendCode} className="au__form">
          {error && <Note tone="bad">{error}</Note>}
          <Field label="E-mail" htmlFor="esq-email">
            <Input id="esq-email" type="email" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
          </Field>
          <Button type="submit" variant="brand" size="lg" block disabled={loading}>
            {loading ? "Enviando…" : "Enviar código"}
          </Button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Crie uma senha nova"
      subtitle={<>Se existe uma conta com <b>{email}</b>, mandamos seis dígitos para lá. Não chegou? Olhe a caixa de spam.</>}
      footer={<>Digitou o e-mail errado? <button type="button" onClick={() => { setStep("email"); setCode(""); setError(""); setNotice(""); }}>Voltar e corrigir</button></>}
    >
      <form onSubmit={save} className="au__form">
        {notice && <Note tone="good">{notice}</Note>}
        {error && <Note tone="bad">{error}</Note>}
        <CodeField value={code} onChange={setCode} busy={loading} />
        <Field label="Senha nova" htmlFor="esq-senha" hint="Use pelo menos 8 caracteres.">
          <Input id="esq-senha" type="password" placeholder="Crie uma senha" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
        </Field>
        <Button type="submit" variant="brand" size="lg" block disabled={code.length < CODE_LENGTH || password.length < 8 || loading}>
          {loading ? "Salvando…" : "Salvar senha e entrar"}
        </Button>
        <Button variant="ghost" block onClick={() => sendCode()} disabled={wait > 0 || loading}>
          {wait > 0 ? `Pedir outro código em ${wait}s` : "Pedir outro código"}
        </Button>
      </form>
    </AuthShell>
  );
}

export default function ForgotPage() {
  return (
    <Suspense
      fallback={
        <main id="conteudo" className="au" aria-busy="true">
          <div className="au__stage"><Skeleton h={360} style={{ borderRadius: 24 }} /></div>
        </main>
      }
    >
      <ForgotForm />
    </Suspense>
  );
}
