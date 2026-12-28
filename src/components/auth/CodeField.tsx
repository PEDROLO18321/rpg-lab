"use client";

import { useT } from "@/lib/i18n/client";
import "./auth.css";

export const CODE_LENGTH = 6;

/**
 * Caixa dos 6 dígitos. Um campo só por trás das seis casas: colar e o
 * preenchimento automático do celular funcionam. `onComplete` roda ao chegar
 * no sexto dígito.
 */
export function CodeField({ value, onChange, onComplete, busy, autoFocus = true }: {
  value: string;
  onChange: (digits: string) => void;
  onComplete?: (digits: string) => void;
  busy?: boolean;
  autoFocus?: boolean;
}) {
  const t = useT();
  function change(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, CODE_LENGTH);
    onChange(digits);
    if (digits.length === CODE_LENGTH && digits !== value && !busy) onComplete?.(digits);
  }
  return (
    <div className="au-code">
      <input
        aria-label={t({ pt: "Código de 6 dígitos", en: "6-digit code", es: "Código de 6 dígitos", zh: "6 位验证码" })}
        value={value}
        onChange={(e) => change(e.target.value)}
        inputMode="numeric"
        autoComplete="one-time-code"
        readOnly={busy}
        autoFocus={autoFocus}
      />
      {Array.from({ length: CODE_LENGTH }, (_, i) => (
        <span key={i} aria-hidden data-next={i === Math.min(value.length, CODE_LENGTH - 1) || undefined}>{value[i]}</span>
      ))}
    </div>
  );
}
