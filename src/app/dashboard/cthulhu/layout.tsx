import type { ReactNode } from "react";
import { ChaosiumFanFooter } from "@/components/ui/FanNotices";

// Toda página de Call of Cthulhu usa material da Chaosium sob a Fan Material
// Policy, que exige o aviso legível em cada página que usa esse material.
export default function CthulhuLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ChaosiumFanFooter />
    </>
  );
}
