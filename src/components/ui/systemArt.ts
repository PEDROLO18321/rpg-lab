import type { StaticImageData } from "next/image";
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";

import dndImg       from "@/assets/systems/D&D.webp";
import tormentaImg  from "@/assets/systems/Tormenta.webp";
import cthulhuImg   from "@/assets/systems/CallofCthulhu.webp";
import ordemImg     from "@/assets/systems/OrdemParanormal.webp";
import starwarsImg  from "@/assets/systems/StarWars.webp";
import cyberpunkImg from "@/assets/systems/Cyberpunk.webp";

// Arte e nome de cada sistema num lugar só: landing, /dashboard, /system/[id] e
// rodapé liam cada um a sua cópia.
export const SYSTEM_ART: Record<PlaySystem, StaticImageData> = {
  dnd: dndImg,
  dnd5: dndImg,
  tormenta: tormentaImg,
  cthulhu: cthulhuImg,
  ordem: ordemImg,
  starwars: starwarsImg,
  cyberpunk: cyberpunkImg,
};

export const SYSTEM_NAME: Record<PlaySystem, string> = {
  dnd: "5ª Edição (SRD)",
  dnd5: "D&D 5",
  cthulhu: "Call of Cthulhu",
  ordem: "Ordem Paranormal",
  tormenta: "Tormenta 20",
  cyberpunk: "Cyberpunk RED",
  starwars: "Star Wars: Além da Fronteira",
};

/** Sistemas das telas públicas: todos, menos o que depende de liberação. */
export const SYSTEM_ORDER = ALL_SYSTEMS.filter((s) => s !== "dnd5");
