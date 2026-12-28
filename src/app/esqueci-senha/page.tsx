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

const FALHA: Texto = { pt: "Algo deu errado do nosso lado. Tente de novo em instantes.", en: "Something went wrong on our side. Please try again shortly.", es: "Algo salió mal de nuestro lado. Inténtalo de nuevo en un momento.", zh: "我们这边出了点问题，请稍后再试。" };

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
    if (step === "code") setNotice(t({ pt: "Mandamos um código novo. O anterior deixou de valer.", en: "We've sent a new code. The previous one no longer works.", es: "Te enviamos un código nuevo. El anterior ya no sirve.", zh: "新验证码已发送，之前的验证码已失效。" }));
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
        title={t({ pt: "Esqueceu a senha?", en: "Forgot your password?", es: "¿Olvidaste tu contraseña?", zh: "忘记密码？" })}
        subtitle={t({ pt: "Digite o e-mail da conta. Mandamos um código de 6 dígitos para você criar uma senha nova.", en: "Enter your account email. We'll send you a 6-digit code to create a new password.", es: "Escribe el correo electrónico de tu cuenta. Te enviaremos un código de 6 dígitos para crear una contraseña nueva.", zh: "输入你账户的邮箱，我们会发送 6 位验证码，用于设置新密码。" })}
        footer={<>{t({ pt: "Lembrou?", en: "Remembered it?", es: "¿Ya la recordaste?", zh: "想起来了？" })} <Link href="/login">{t({ pt: "Voltar para entrar", en: "Back to sign in", es: "Volver a iniciar sesión", zh: "返回登录" })}</Link></>}
      >
        <form onSubmit={sendCode} className="au__form">
          {error && <Note tone="bad">{error}</Note>}
          <Field label={t({ pt: "E-mail", en: "Email", es: "Correo electrónico", zh: "邮箱" })} htmlFor="esq-email">
            <Input id="esq-email" type="email" placeholder={t({ pt: "voce@exemplo.com", en: "you@example.com", es: "tu@ejemplo.com", zh: "you@example.com" })} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus />
          </Field>
          <Button type="submit" variant="brand" size="lg" block disabled={loading}>
            {loading ? t({ pt: "Enviando…", en: "Sending…", es: "Enviando…", zh: "正在发送…" }) : t({ pt: "Enviar código", en: "Send code", es: "Enviar código", zh: "发送验证码" })}
          </Button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t({ pt: "Crie uma senha nova", en: "Create a new password", es: "Crea una contraseña nueva", zh: "设置新密码" })}
      subtitle={t.lang === "en"
        ? <>If there&apos;s an account with <b>{email}</b>, we&apos;ve sent six digits there. Not there? Check your spam folder.</>
        : t.lang === "es"
        ? <>Si existe una cuenta con <b>{email}</b>, enviamos seis dígitos allí. ¿No llegó? Revisa la carpeta de spam.</>
        : t.lang === "zh"
        ? <>如果存在使用 <b>{email}</b> 的账户，我们已向其发送 6 位验证码。没收到？请检查垃圾邮件文件夹。</>
        : <>Se existe uma conta com <b>{email}</b>, mandamos seis dígitos para lá. Não chegou? Olhe a caixa de spam.</>}
      footer={<>{t({ pt: "Digitou o e-mail errado?", en: "Wrong email address?", es: "¿Escribiste mal el correo?", zh: "邮箱填错了？" })} <button type="button" onClick={() => { setStep("email"); setCode(""); setError(""); setNotice(""); }}>{t({ pt: "Voltar e corrigir", en: "Go back and fix it", es: "Volver y corregirlo", zh: "返回修改" })}</button></>}
    >
      <form onSubmit={save} className="au__form">
        {notice && <Note tone="good">{notice}</Note>}
        {error && <Note tone="bad">{error}</Note>}
        <CodeField value={code} onChange={setCode} busy={loading} />
        <Field label={t({ pt: "Senha nova", en: "New password", es: "Contraseña nueva", zh: "新密码" })} htmlFor="esq-senha" hint={t({ pt: "Use pelo menos 8 caracteres.", en: "Use at least 8 characters.", es: "Usa al menos 8 caracteres.", zh: "至少 8 个字符。" })}>
          <Input id="esq-senha" type="password" placeholder={t({ pt: "Crie uma senha", en: "Create a password", es: "Crea una contraseña", zh: "设置密码" })} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
        </Field>
        <Button type="submit" variant="brand" size="lg" block disabled={code.length < CODE_LENGTH || password.length < 8 || loading}>
          {loading ? t({ pt: "Salvando…", en: "Saving…", es: "Guardando…", zh: "正在保存…" }) : t({ pt: "Salvar senha e entrar", en: "Save password and sign in", es: "Guardar contraseña e iniciar sesión", zh: "保存密码并登录" })}
        </Button>
        <Button variant="ghost" block onClick={() => sendCode()} disabled={wait > 0 || loading}>
          {wait > 0 ? t({ pt: `Pedir outro código em ${wait}s`, en: `Request another code in ${wait}s`, es: `Pide otro código en ${wait} s`, zh: `${wait} 秒后可重新获取验证码` }) : t({ pt: "Pedir outro código", en: "Request another code", es: "Pedir otro código", zh: "重新获取验证码" })}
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
