"use client";

import { useEffect, useState } from "react";
import { getProviders, signIn } from "next-auth/react";
import { useT } from "@/lib/i18n/client";

// Fica guardado entre as abas Entrar e Criar conta, para o botão não piscar.
let googleOn: boolean | undefined;

/** "Continuar com Google" e a divisória "ou". Só aparece quando o servidor tem
 *  as chaves do Google (src/lib/auth.ts); sem elas, não ocupa espaço nenhum. */
export function GoogleButton() {
  const t = useT();
  const [on, setOn] = useState(googleOn ?? false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (googleOn !== undefined) return;
    getProviders()
      .then((p) => { googleOn = !!p?.google; setOn(googleOn); })
      .catch(() => {});
  }, []);

  if (!on) return null;

  function go() {
    setBusy(true);
    // Volta para onde a pessoa queria ir; o Auth.js recusa destino de outro site.
    const redirectTo = new URLSearchParams(window.location.search).get("callbackUrl") ?? "/";
    signIn("google", { redirectTo });
  }

  return (
    <div className="au__alt">
      <button type="button" className="au__google" onClick={go} disabled={busy}>
        <svg viewBox="0 0 48 48" aria-hidden>
          <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
          <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
          <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
        {busy ? t({ pt: "Abrindo o Google…", en: "Opening Google…", es: "Abriendo Google…", zh: "正在打开 Google…" }) : t({ pt: "Continuar com Google", en: "Continue with Google", es: "Continuar con Google", zh: "使用 Google 继续" })}
      </button>
      <p className="au__or"><span>{t({ pt: "ou com e-mail", en: "or with email", es: "o con correo electrónico", zh: "或使用邮箱" })}</span></p>
    </div>
  );
}
