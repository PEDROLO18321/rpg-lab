import { DoorOpen, Flame, KeyRound, Lightbulb, MapPin, Package, Search, Skull, Sword, Tent, TreePine, TriangleAlert, User, type LucideIcon } from "lucide-react";

// Só os símbolos que os marcadores e as peças da campanha usam; cada nome é a
// chave gravada em `Entry.icon`.
const ICONS = {
  user: User, sword: Sword, door: DoorOpen, box: Package, trap: TriangleAlert, flame: Flame,
  pine: TreePine, tent: Tent, key: KeyRound, skull: Skull, mapPin: MapPin, lightbulb: Lightbulb, search: Search,
} satisfies Record<string, LucideIcon>;

export type MapIcon = keyof typeof ICONS;

/** Rosto da peça: retrato, símbolo ou iniciais. */
export function Face({ name, portrait, icon }: { name: string; portrait?: string | null; icon?: MapIcon }) {
  // eslint-disable-next-line @next/next/no-img-element -- retrato é data-URL, que o next/image não otimiza
  if (portrait) return <img src={portrait} alt="" draggable={false} />;
  if (icon) {
    const Symbol = ICONS[icon];
    return <Symbol aria-hidden />;
  }
  const words = name.split(/\s+/).filter(Boolean);
  // "Goblin 2" vira G2: é o que separa um do outro no mapa.
  return <>{`${words[0]?.[0] ?? "?"}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase()}</>;
}
