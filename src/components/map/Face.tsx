import { Icon, type IconName } from "@/components/ui/Icon";

/** Rosto da peça: retrato, ícone ou iniciais. */
export function Face({ name, portrait, icon }: { name: string; portrait?: string | null; icon?: IconName }) {
  // eslint-disable-next-line @next/next/no-img-element -- retrato é data-URL, que o next/image não otimiza
  if (portrait) return <img src={portrait} alt="" draggable={false} />;
  if (icon) return <Icon name={icon} size={24} />;
  const words = name.split(/\s+/).filter(Boolean);
  // "Goblin 2" vira G2: é o que separa um do outro no mapa.
  return <>{`${words[0]?.[0] ?? "?"}${words.length > 1 ? words[words.length - 1][0] : ""}`.toUpperCase()}</>;
}
