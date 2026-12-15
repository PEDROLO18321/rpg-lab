"use client";

import { useState } from "react";
import { safeFileName } from "@/lib/characterTransfer";
import { Download } from "lucide-react";
import { Button } from "@/components/kit";
import { useSheetAccess } from "@/components/party/SheetAccess";

interface Props {
  exportUrl: string;
  characterName: string;
  systemSlug: string;
}

export function ExportJsonButton({ exportUrl, characterName, systemSlug }: Props) {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const editor = useSheetAccess()?.editor;

  async function handleClick() {
    setState("loading");
    try {
      const res = await fetch(exportUrl);
      if (!res.ok) throw new Error("Falha ao exportar");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeFileName(characterName)}.${systemSlug}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setState("idle");
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 2000);
    }
  }

  if (editor) return null; // só o dono exporta
  return (
    <Button size="sm" icon={<Download />} onClick={handleClick} disabled={state === "loading"}>
      {state === "loading" ? "Preparando…" : state === "error" ? "Falhou. Tentar de novo" : "Exportar"}
    </Button>
  );
}
