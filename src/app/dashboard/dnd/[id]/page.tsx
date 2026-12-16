import { DndSheetPage } from "./DndSheetPage";

export default function CharacterSheetPage({ params }: { params: Promise<{ id: string }> }) {
  return <DndSheetPage params={params} edition="dnd" />;
}
