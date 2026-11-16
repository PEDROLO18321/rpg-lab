"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { Icon } from "./Icon";
import "./ui.css";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label: string;
  error?: string;
  hint?: string;
}

// Rótulo + campo + erro numa peça só: o `htmlFor`, o `aria-invalid` e o
// `aria-describedby` ficam sempre ligados, em vez de cada tela religar à mão.
// Campo de senha ganha o botão de mostrar/ocultar sem prop extra.
// (O nome não é "Field" porque já existe ui/Field.tsx, que só amarra label a
// um filho qualquer.)
export function TextField({ label, error, hint, type = "text", ...input }: TextFieldProps) {
  const id = useId();
  const msgId = `${id}-msg`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="ui-field">
      <label htmlFor={id} className="ui-field__label">{label}</label>
      <div className="ui-field__control">
        <input
          id={id}
          type={isPassword && revealed ? "text" : type}
          className={`ui-input${isPassword ? " ui-input--reveal" : ""}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? msgId : undefined}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            className="ui-field__reveal"
            onClick={() => setRevealed((v) => !v)}
            aria-pressed={revealed}
            aria-label={revealed ? "Ocultar senha" : "Mostrar senha"}
          >
            <Icon name={revealed ? "eyeOff" : "eye"} size={20} />
          </button>
        )}
      </div>
      {error ? (
        <p id={msgId} role="alert" className="ui-field__error"><Icon name="alert" size={16} />{error}</p>
      ) : hint ? (
        <p id={msgId} className="ui-field__hint">{hint}</p>
      ) : null}
    </div>
  );
}
