"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { authError } from "@/components/auth/errors";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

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
    if (result?.code === "email_not_verified") setNotice("Enviamos um código novo. O anterior não vale mais.");
    else setError(authError(result?.code));
  }

  return (
    <AuthShell
      title="Confirme seu email"
      subtitle={<>Enviamos um código de 6 dígitos para <b>{email}</b>. Se não achar, veja o spam.</>}
      footer={<>Email errado? <button type="button" onClick={onBack}>Voltar</button></>}
    >
      <form onSubmit={(e) => { e.preventDefault(); verify(code); }} className="auth__form">
        {notice && <div role="status" className="ui-alert ui-alert--success"><Icon name="check" size={16} />{notice}</div>}
        {error && <div role="alert" className="ui-alert"><Icon name="alert" size={16} />{error}</div>}

        {/* Um campo só por trás das seis casas: colar e o preenchimento automático do celular funcionam. */}
        <div className="auth-code">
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

        <Button type="submit" size="lg" block loading={loading} disabled={code.length < LENGTH}>
          {loading ? "Conferindo…" : "Confirmar"}
        </Button>
        <Button variant="ghost" block onClick={resend} disabled={wait > 0 || loading}>
          {wait > 0 ? `Reenviar código em ${wait}s` : "Reenviar código"}
        </Button>
      </form>
    </AuthShell>
  );
}
