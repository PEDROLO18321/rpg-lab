"use client";

import { useState } from "react";
import { safeFileName } from "@/lib/characterTransfer";
import { Icon } from "@/components/ui/Icon";
import { useSheetAccess } from "@/components/party/SheetAccess";
import "@/components/sheet/sheet.css";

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
      if (!res.ok) throw new Error("Erro ao exportar");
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

  // Item do menu "Mais ações" do SheetHeader — a única casa deste botão.
  if (editor) return null; // só o dono exporta
  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={state === "loading"}
      className="sheet-menu__item"
      style={state === "error" ? { color: "#f87171" } : undefined}
    >
      <Icon name="download" size={16} />
      {state === "loading" ? "Gerando…" : state === "error" ? "Erro ao baixar" : "Baixar JSON"}
    </button>
  );
}
