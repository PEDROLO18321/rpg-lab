import type { ReactNode } from "react";
import { FeatureGate } from "@/components/access/FeatureGate";
import { OglFooter } from "@/components/ui/FanNotices";

// A Open Game License pede o aviso junto do conteúdo aberto que distribuímos.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <FeatureGate feature="tormenta">{children}</FeatureGate>
      <OglFooter />
    </>
  );
}
