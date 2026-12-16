import { usePathname } from "next/navigation";
import { SYSTEM_NAME } from "@/components/ui/systemArt";

// "5ª Edição (SRD)" e a edição completa (dnd5) são sistemas separados, com fichas,
// mesas e permissão próprias, que dividem as mesmas telas. A rota diz qual é.
export function useDndEdition() {
  const id = usePathname().startsWith("/dashboard/dnd5") ? "dnd5" : "dnd";
  return { id, name: SYSTEM_NAME[id], base: `/dashboard/${id}` } as const;
}
