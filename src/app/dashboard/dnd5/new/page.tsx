import { requireFeature } from "@/lib/access/viewer";
import { NewCharacterEntry } from "../../dnd/new/NewCharacterEntry";

export default async function NewCharacterPage() {
  await requireFeature("dnd5");
  return <NewCharacterEntry />;
}
