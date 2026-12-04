"use client";

// Bolinha ao lado da ficha vinculada: abre, pede o valor e põe o personagem na
// iniciativa. Se ele já está lá, mostra o valor atual e o próximo envio o troca.
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { placeInInitiative, type InitiativeApi } from "./initiative";
import "./party.css";

interface Props {
  api: InitiativeApi;
  system: string;
  accent: string;
  /** Sem `id` é um NPC, que pode entrar na iniciativa mais de uma vez. */
  sheet: { id?: string; name: string; combatant: Record<string, unknown> };
  /** Valor sugerido ao abrir; sem ele, vale o da ficha. */
  suggest?: () => number;
}

export function AddToInitiative({ api, system, accent, sheet, suggest }: Props) {
  const [step, setStep] = useState<"closed" | "open" | "value">("closed");
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Cthulhu ordena por Destreza e Ordem chama a coluna de `init`.
  const field = system === "cthulhu" ? "dex" : system === "ordem" ? "init" : "initiative";
  const { combatants } = api.campaign;
  const current = sheet.id && combatants.find((c) => c.characterId === sheet.id);
  const currentValue = current ? current[field] : undefined;

  function close() {
    setStep("closed");
    setError("");
    buttonRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape" && step !== "closed") close();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (step === "closed") { setMessage(""); setStep("open"); return; }
    if (step === "open") {
      setValue(String(currentValue ?? suggest?.() ?? sheet.combatant[field] ?? ""));
      setStep("value");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const number = Number(value);
      if (current) {
        await placeInInitiative(api, field, current.id, number);
      } else {
        await api.addChild("combatants", {
          ...sheet.combatant, [field]: number,
          ...(sheet.id && { characterId: sheet.id }), name: sheet.name, isPlayer: !!sheet.id, conditions: [], order: combatants.length,
        });
      }
      setMessage(`${sheet.name} está na iniciativa com ${number}.`);
      close();
    } catch {
      setError("Não foi possível salvar. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  const action = current ? "Mudar iniciativa" : "Adicionar à iniciativa";

  return (
    <form
      className="to-init"
      data-step={step}
      style={{ "--to-init": accent } as React.CSSProperties}
      onSubmit={submit}
    >
      {step === "value" && (
        <input
          className="to-init__value"
          type="number"
          inputMode="numeric"
          required
          min={-99}
          max={999}
          step={1}
          autoFocus
          placeholder="Valor"
          aria-label={`Valor da iniciativa de ${sheet.name}`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
      <button
        ref={buttonRef}
        type="submit"
        className="to-init__btn"
        aria-expanded={step !== "closed"}
        aria-label={step === "value" ? undefined : `${action}: ${sheet.name}`}
        onKeyDown={onKeyDown}
        title={step === "closed" ? action : undefined}
      >
        {step !== "value" && (
          <span className="to-init__ball">{currentValue ?? <Icon name={message ? "check" : "sword"} size={20} />}</span>
        )}
        {step !== "closed" && <span className="to-init__text">{step === "open" ? action : busy ? "Salvando…" : "Salvar"}</span>}
      </button>
      {step !== "closed" && (
        <button type="button" className="to-init__close" aria-label="Cancelar" onClick={close}>
          <Icon name="close" size={16} />
        </button>
      )}
      <span role="status" className="sr-only">{message}</span>
      {error && <span role="alert" className="to-init__error">{error}</span>}
    </form>
  );
}
