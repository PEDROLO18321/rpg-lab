"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/kit";

/** Excluir em dois toques: o primeiro arma, o segundo apaga; sair do botão desarma. */
export function ConfirmButton({ label, confirmLabel = "Confirmar exclusão", icon, onConfirm }: {
  label: string; confirmLabel?: string; icon?: ReactNode; onConfirm: () => void;
}) {
  const [armed, setArmed] = useState(false);
  return (
    <Button variant="danger" size="sm" icon={icon} onClick={() => (armed ? onConfirm() : setArmed(true))} onBlur={() => setArmed(false)}>
      {armed ? confirmLabel : label}
    </Button>
  );
}
