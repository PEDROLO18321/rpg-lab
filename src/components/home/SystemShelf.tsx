"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SYSTEM_ART, SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import type { PlaySystem } from "@/components/play/theme";
import { useReducedMotion } from "@/components/three/usePerformanceTier";

// Estante: um painel de arte por sistema público, um aberto por vez. O aberto avança sozinho; o
// mouse ou o foco abre outro e, ao sair, a estante volta para onde estava.

const TURN_MS = 4000;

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
  const [turn, setTurn] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const paused = reduced || held !== null;

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setTurn((n) => (n + 1) % SYSTEM_ORDER.length), TURN_MS);
    return () => clearInterval(t);
  }, [paused]);

  const open = held ?? turn;
  return (
    <nav
      id="sistemas"
      className="lp-wrap lp-shelf"
      aria-label="Guias dos sistemas"
      onPointerLeave={() => setHeld(null)}
      onBlur={() => setHeld(null)}
    >
      {SYSTEM_ORDER.map((id, i) => (
        <Link
          key={id}
          href={`/system/${id}`}
          className="lp-book"
          data-open={i === open || undefined}
          onPointerEnter={() => setHeld(i)}
          onFocus={() => setHeld(i)}
        >
          <Image src={SYSTEM_ART[id]} alt="" fill priority={i === 0} sizes="(max-width: 860px) 50vw, 820px" />
          <span className="lp-book__label">
            <strong>{SYSTEM_NAME[id]}</strong>
            <span>{GENRE[id]}</span>
          </span>
        </Link>
      ))}
    </nav>
  );
}
