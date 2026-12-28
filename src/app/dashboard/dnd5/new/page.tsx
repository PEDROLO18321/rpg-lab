import { requireFeature } from "@/lib/access/viewer";
import { NewCharacterEntry } from "../../dnd/new/NewCharacterEntry";
import { QuotaGate } from "@/components/dashboard/QuotaGate";

export default async function NewCharacterPage() {
  await requireFeature("dnd5");
  return <QuotaGate system="dnd5"><NewCharacterEntry /></QuotaGate>;
}
