import type { StaticImageData } from "next/image";
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";
import { LOCKED } from "@/lib/access/features";
import type { Lang } from "@/lib/i18n";

import dndImg       from "@/assets/systems/D&D.webp";
import tormentaImg  from "@/assets/systems/FantasiaEpica.webp";
import cthulhuImg   from "@/assets/systems/CallofCthulhu.webp";
// Arte autoral do Pedro, sem IA: a licença de Ordem Paranormal não aceita arte de IA em produto pago.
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
  tormenta: "Fantasia Épica",
  cyberpunk: "Cyberpunk RED",
  starwars: "Star Wars: Além da Fronteira",
};

/** Nomes em inglês; Ordem Paranormal mantém o nome original. */
export const SYSTEM_NAME_EN: Record<PlaySystem, string> = {
  dnd: "5th Edition (SRD)",
  dnd5: "D&D 5",
  cthulhu: "Call of Cthulhu",
  ordem: "Ordem Paranormal",
  tormenta: "Epic Fantasy",
  cyberpunk: "Cyberpunk RED",
  starwars: "Star Wars: Beyond the Frontier",
};

/** Nome do sistema no idioma da tela. */
export const systemName = (id: PlaySystem, lang: Lang) => (lang === "en" ? SYSTEM_NAME_EN : SYSTEM_NAME)[id];

/** Sistemas das telas públicas: todos, menos os que dependem de liberação. */
export const SYSTEM_ORDER = ALL_SYSTEMS.filter((s) => !LOCKED.has(s));
