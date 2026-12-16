"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Dices } from "lucide-react";
import { Button, Dialog } from "@/components/kit";
import "./dice-tray.css";

// A bandeja lê o histórico do localStorage logo no primeiro render: monta só no
// navegador (e só quando aberta) para não divergir da página do servidor.
const DiceTray = dynamic(() => import("./DiceTray"), {
  ssr: false,
  loading: () => <div className="dt-loading" aria-hidden />,
});

/** Botão que abre a bandeja de dados num diálogo. */
export function DiceTrayLazy() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="lg" icon={<Dices />} onClick={() => setOpen(true)} aria-haspopup="dialog">Rolar dados</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Bandeja de dados" size="lg">
        <DiceTray />
      </Dialog>
    </>
  );
}
