"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { CODE_LENGTH, CodeField } from "@/components/auth/CodeField";
import { Button, Field, Input, Note, Skeleton } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import type { Texto } from "@/lib/i18n";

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

const FALHA: Texto = { pt: "Algo deu errado do nosso lado. Tente de novo em instantes.", en: "Something went wrong on our side. Please try again shortly." };

// Esqueci minha senha: 1) e-mail; 2) código de 6 dígitos e a senha nova. Ao
// salvar, já entra na conta. Também serve para quem só entrava pelo Google
// criar uma senha.
function ForgotForm() {
  const router = useRouter();
  const params = useSearchParams();
  const t = useT();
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
    if (!r.ok) return setError(r.error ?? t(FALHA));
    if (step === "code") setNotice(t({ pt: "Mandamos um código novo. O anterior deixou de valer.", en: "We've sent a new code. The previous one no longer works." }));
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
        setError(r.error ?? t(FALHA));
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
        title={t({ pt: "Esqueceu a senha?", en: "Forgot your password?" })}
        subtitle={t({ pt: "Digite o e-mail da conta. Mandamos um código de 6 dígitos para você criar uma senha nova.", en: "Enter your account email. We'll send you a 6-digit code to create a new password." })}
        footer={<>{t({ pt: "Lembrou?", en: "Remembered it?" })} <Link href="/login">{t({ pt: "Voltar para entrar", en: "Back to sign in" })}</Link></>}
      >
        <form onSubmit={sendCode} className="au__form">
          {error && <Note tone="bad">{error}</Note>}
          <Field label={t({ pt: "E-mail", en: "Email" })} htmlFor="esq-email">
            <Input id="esq-email" type="email" placeholder={t({ pt: "voce@exemplo.com", en: "you@example.com" })} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
          </Field>
          <Button type="submit" variant="brand" size="lg" block disabled={loading}>
            {loading ? t({ pt: "Enviando…", en: "Sending…" }) : t({ pt: "Enviar código", en: "Send code" })}
          </Button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t({ pt: "Crie uma senha nova", en: "Create a new password" })}
      subtitle={t.lang === "en"
        ? <>If there&apos;s an account with <b>{email}</b>, we&apos;ve sent six digits there. Not there? Check your spam folder.</>
        : <>Se existe uma conta com <b>{email}</b>, mandamos seis dígitos para lá. Não chegou? Olhe a caixa de spam.</>}
      footer={<>{t({ pt: "Digitou o e-mail errado?", en: "Wrong email address?" })} <button type="button" onClick={() => { setStep("email"); setCode(""); setError(""); setNotice(""); }}>{t({ pt: "Voltar e corrigir", en: "Go back and fix it" })}</button></>}
    >
      <form onSubmit={save} className="au__form">
        {notice && <Note tone="good">{notice}</Note>}
        {error && <Note tone="bad">{error}</Note>}
        <CodeField value={code} onChange={setCode} busy={loading} />
        <Field label={t({ pt: "Senha nova", en: "New password" })} htmlFor="esq-senha" hint={t({ pt: "Use pelo menos 8 caracteres.", en: "Use at least 8 characters." })}>
          <Input id="esq-senha" type="password" placeholder={t({ pt: "Crie uma senha", en: "Create a password" })} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
        </Field>
        <Button type="submit" variant="brand" size="lg" block disabled={code.length < CODE_LENGTH || password.length < 8 || loading}>
          {loading ? t({ pt: "Salvando…", en: "Saving…" }) : t({ pt: "Salvar senha e entrar", en: "Save password and sign in" })}
        </Button>
        <Button variant="ghost" block onClick={() => sendCode()} disabled={wait > 0 || loading}>
          {wait > 0 ? t({ pt: `Pedir outro código em ${wait}s`, en: `Request another code in ${wait}s` }) : t({ pt: "Pedir outro código", en: "Request another code" })}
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
