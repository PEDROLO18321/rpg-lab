import type { ReactNode } from "react";
import { OrdemLicenseFooter } from "@/components/ui/FanNotices";

// A Licença da Comunidade de Ordem Paranormal exige o aviso de conteúdo não
// oficial em todo material derivado; aqui ele fica no rodapé de cada página.
export default function OrdemLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <OrdemLicenseFooter />
    </>
  );
}
