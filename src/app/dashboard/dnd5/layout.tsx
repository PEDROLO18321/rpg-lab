import type { ReactNode } from "react";
import { FeatureGate } from "@/components/access/FeatureGate";
import { CompleteBook } from "./CompleteBook";

export default function Layout({ children }: { children: ReactNode }) {
  return <FeatureGate feature="dnd5"><CompleteBook>{children}</CompleteBook></FeatureGate>;
}
