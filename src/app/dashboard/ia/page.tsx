import { ALL_SYSTEMS } from "@/components/play/theme";
import { requireFeature } from "@/lib/access/viewer";
import { IaClient } from "./IaClient";

export const metadata = { title: "Oráculo · Ficha Forge" };

export default async function IaPage() {
  const viewer = await requireFeature("oraculo");
  return <IaClient systems={ALL_SYSTEMS.filter(viewer.can)} />;
}
