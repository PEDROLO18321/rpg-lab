import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SYSTEM_ART, SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import type { PlaySystem } from "@/components/play/theme";

// Os sistemas públicos em cartões, cada um levando ao seu guia.

const GENRE: Record<PlaySystem, string> = {
  dnd: "Fantasia heroica",
  dnd5: "Fantasia heroica",
  cthulhu: "Horror investigativo",
  ordem: "Investigação paranormal",
  tormenta: "Heróis, deuses e magia",
  cyberpunk: "Futuro sombrio",
  starwars: "Aventura espacial",
};

export function SystemShelf() {
  return (
    <nav id="sistemas" className="lp-wrap lp-shelf" aria-label="Guias dos sistemas">
      {SYSTEM_ORDER.map((id, i) => (
        <Link key={id} href={`/system/${id}`} className="lp-book" style={systemVars(id)}>
          <Image src={SYSTEM_ART[id]} alt="" fill priority={i < 2} sizes="(max-width: 860px) 50vw, 240px" />
          <span className="lp-book__label">
            <span>{GENRE[id]}</span>
            <strong>{SYSTEM_NAME[id]}</strong>
          </span>
          <ArrowUpRight className="lp-book__go" aria-hidden />
        </Link>
      ))}
    </nav>
  );
}
