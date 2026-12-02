"use client";

import dynamic from "next/dynamic";
import "./dice-tray.css";

// A mesa lê o histórico do localStorage logo no primeiro render: monta só no
// navegador para não divergir da página que veio do servidor.
const DiceTray = dynamic(() => import("./DiceTray"), {
  ssr: false,
  loading: () => <div className="dt-placeholder" aria-hidden />,
});

export function DiceTrayLazy() {
  return <DiceTray />;
}
