"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { Button, Note } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import { CODE_LENGTH as LENGTH, CodeField } from "./CodeField";

const RESEND_SECONDS = 60;

/**
 * Tela do código de 6 dígitos, aberta pelo cadastro e pelo login. O código é
 * conferido no próprio login, por isso a senha recém-digitada vem junto.
 */
export function VerifyEmail({ email, password, callbackUrl, onBack }: {
  email: string;
  password: string;
  callbackUrl: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const t = useT();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait === 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify(value: string) {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const result = await signIn("credentials", { email, password, code: value, redirect: false });
      if (result?.error) {
        setError(authError(t.lang, result.code));
        setCode("");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError(authError(t.lang));
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    setNotice("");
    setWait(RESEND_SECONDS);
    // Entrar sem código faz o servidor mandar outro.
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.code === "email_not_verified") setNotice(t({ pt: "Mandamos um código novo. O anterior deixou de valer.", en: "We've sent a new code. The previous one no longer works.", es: "Te enviamos un código nuevo. El anterior ya no sirve.", zh: "新验证码已发送，之前的验证码已失效。" }));
    else setError(authError(t.lang, result?.code));
  }

  return (
    <AuthShell
      title={t({ pt: "Falta só um código", en: "Just one code to go", es: "Solo falta un código", zh: "只差一个验证码" })}
      subtitle={t.lang === "en"
        ? <>We&apos;ve sent six digits to <b>{email}</b>. Not there? Check your spam folder.</>
        : t.lang === "es"
        ? <>Enviamos seis dígitos a <b>{email}</b>. ¿No llegó? Revisa la carpeta de spam.</>
        : t.lang === "zh"
        ? <>我们已向 <b>{email}</b> 发送 6 位验证码。没收到？请检查垃圾邮件文件夹。</>
        : <>Enviamos seis dígitos para <b>{email}</b>. Não chegou? Olhe a caixa de spam.</>}
      footer={<>{t({ pt: "Digitou o e-mail errado?", en: "Wrong email address?", es: "¿Escribiste mal el correo?", zh: "邮箱填错了？" })} <button type="button" onClick={onBack}>{t({ pt: "Voltar e corrigir", en: "Go back and fix it", es: "Volver y corregirlo", zh: "返回修改" })}</button></>}
    >
      <form onSubmit={(e) => { e.preventDefault(); verify(code); }} className="au__form">
        {notice && <Note tone="good">{notice}</Note>}
        {error && <Note tone="bad">{error}</Note>}

        <CodeField value={code} onChange={setCode} onComplete={verify} busy={loading} />

        <Button type="submit" variant="brand" size="lg" block disabled={code.length < LENGTH || loading}>
          {loading ? t({ pt: "Conferindo…", en: "Checking…", es: "Verificando…", zh: "正在验证…" }) : t({ pt: "Confirmar código", en: "Confirm code", es: "Confirmar código", zh: "确认验证码" })}
        </Button>
        <Button variant="ghost" block onClick={resend} disabled={wait > 0 || loading}>
          {wait > 0 ? t({ pt: `Pedir outro código em ${wait}s`, en: `Request another code in ${wait}s`, es: `Pide otro código en ${wait} s`, zh: `${wait} 秒后可重新获取验证码` }) : t({ pt: "Pedir outro código", en: "Request another code", es: "Pedir otro código", zh: "重新获取验证码" })}
        </Button>
      </form>
    </AuthShell>
  );
}
