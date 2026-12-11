import type { ReactNode } from "react";
import { RtgHomebrewFooter } from "@/components/ui/FanNotices";

// Toda página de Cyberpunk RED usa material da R. Talsorian sob a Homebrew
// Content Policy, que exige o aviso legal num lugar fácil de ver.
export default function CyberpunkLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <RtgHomebrewFooter />
    </>
  );
}
