"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { Button, Note } from "@/components/kit";

const LENGTH = 6;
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
        setError(authError(result.code));
        setCode("");
        return;
      }
      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError(authError());
    } finally {
      setLoading(false);
    }
  }

  function change(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, LENGTH);
    setCode(digits);
    if (digits.length === LENGTH && digits !== code && !loading) verify(digits);
  }

  async function resend() {
    setError("");
    setNotice("");
    setWait(RESEND_SECONDS);
    // Entrar sem código faz o servidor mandar outro.
    const result = await signIn("credentials", { email, password, redirect: false });
    if (result?.code === "email_not_verified") setNotice("Mandamos um código novo. O anterior deixou de valer.");
    else setError(authError(result?.code));
  }

  return (
    <AuthShell
      title="Falta só um código"
      subtitle={<>Enviamos seis dígitos para <b>{email}</b>. Não chegou? Olhe a caixa de spam.</>}
      footer={<>Digitou o e-mail errado? <button type="button" onClick={onBack}>Voltar e corrigir</button></>}
    >
      <form onSubmit={(e) => { e.preventDefault(); verify(code); }} className="au__form">
        {notice && <Note tone="good">{notice}</Note>}
        {error && <Note tone="bad">{error}</Note>}

        {/* Um campo só por trás das seis casas: colar e o preenchimento automático do celular funcionam. */}
        <div className="au-code">
          <input
            aria-label="Código de 6 dígitos"
            value={code}
            onChange={(e) => change(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            readOnly={loading}
            autoFocus
          />
          {Array.from({ length: LENGTH }, (_, i) => (
            <span key={i} aria-hidden data-next={i === Math.min(code.length, LENGTH - 1) || undefined}>{code[i]}</span>
          ))}
        </div>

        <Button type="submit" variant="brand" size="lg" block disabled={code.length < LENGTH || loading}>
          {loading ? "Conferindo…" : "Confirmar código"}
        </Button>
        <Button variant="ghost" block onClick={resend} disabled={wait > 0 || loading}>
          {wait > 0 ? `Pedir outro código em ${wait}s` : "Pedir outro código"}
        </Button>
      </form>
    </AuthShell>
  );
}
