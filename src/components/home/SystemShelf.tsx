import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SYSTEM_ART, SYSTEM_ORDER, systemName } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import type { PlaySystem } from "@/components/play/theme";
import type { Texto } from "@/lib/i18n";
import { getT } from "@/lib/i18n/server";

// Os sistemas públicos em cartões, cada um levando ao seu guia.

const GENRE: Record<PlaySystem, Texto> = {
  dnd: { pt: "Fantasia heroica", en: "Heroic fantasy", es: "Fantasía heroica", zh: "英雄奇幻" },
  dnd5: { pt: "Fantasia heroica", en: "Heroic fantasy", es: "Fantasía heroica", zh: "英雄奇幻" },
  cthulhu: { pt: "Horror investigativo", en: "Investigative horror", es: "Horror de investigación", zh: "调查恐怖" },
  ordem: { pt: "Investigação paranormal", en: "Paranormal investigation", es: "Investigación paranormal", zh: "超自然调查" },
  tormenta: { pt: "Heróis, deuses e magia", en: "Heroes, gods and magic", es: "Héroes, dioses y magia", zh: "英雄、神祇与魔法" },
  cyberpunk: { pt: "Futuro sombrio", en: "Dark future", es: "Futuro oscuro", zh: "黑暗未来" },
  starwars: { pt: "Aventura espacial", en: "Space adventure", es: "Aventura espacial", zh: "太空冒险" },
};

export async function SystemShelf() {
  const t = await getT();
  return (
    <nav id="sistemas" className="lp-wrap lp-shelf" aria-label={t({ pt: "Guias dos sistemas", en: "System guides", es: "Guías de los sistemas", zh: "系统指南" })}>
      {SYSTEM_ORDER.map((id, i) => (
        <Link key={id} href={`/system/${id}`} className="lp-book" style={systemVars(id)}>
          <Image src={SYSTEM_ART[id]} alt="" fill priority={i < 2} sizes="(max-width: 860px) 50vw, 240px" />
          <span className="lp-book__label">
            <span>{t(GENRE[id])}</span>
            <strong>{systemName(id, t.lang)}</strong>
          </span>
          <ArrowUpRight className="lp-book__go" aria-hidden />
        </Link>
      ))}
    </nav>
  );
}
