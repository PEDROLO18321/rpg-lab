"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Dices } from "lucide-react";
import { Dialog } from "@/components/kit";
import "./dice-tray.css";

// A bandeja lê o histórico do localStorage logo no primeiro render: monta só no
// navegador (e só quando aberta) para não divergir da página do servidor.
const DiceTray = dynamic(() => import("./DiceTray"), {
  ssr: false,
  loading: () => <div className="dt-loading" aria-hidden />,
});

const noopSubscribe = () => () => {};

/** Botão flutuante que abre a bandeja de dados num diálogo. */
export function DiceTrayLazy() {
  const [open, setOpen] = useState(false);
  // Portal no body: um ancestral com transform (animação de entrada) prenderia o
  // `position: fixed` do botão ao bloco da página em vez da janela.
  const inBrowser = useSyncExternalStore(noopSubscribe, () => true, () => false);

  if (!inBrowser) return null;
  return (
    <>
      {createPortal(
        <button type="button" className="dt-fab" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <Dices aria-hidden />
          <span>Rolar dados</span>
        </button>,
        document.body,
      )}
      <Dialog open={open} onClose={() => setOpen(false)} title="Bandeja de dados" size="lg">
        <DiceTray />
      </Dialog>
    </>
  );
}
