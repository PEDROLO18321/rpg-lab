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

/** Nomes em espanhol; Ordem Paranormal mantém o nome original. */
export const SYSTEM_NAME_ES: Record<PlaySystem, string> = {
  dnd: "5.ª Edición (SRD)",
  dnd5: "D&D 5",
  cthulhu: "Call of Cthulhu",
  ordem: "Ordem Paranormal",
  tormenta: "Fantasía Épica",
  cyberpunk: "Cyberpunk RED",
  starwars: "Star Wars: Más allá de la Frontera",
};

/** Nomes em chinês simplificado; Ordem Paranormal mantém o nome original. */
export const SYSTEM_NAME_ZH: Record<PlaySystem, string> = {
  dnd: "第五版（SRD）",
  dnd5: "D&D 5",
  cthulhu: "克苏鲁的呼唤",
  ordem: "Ordem Paranormal",
  tormenta: "史诗奇幻",
  cyberpunk: "赛博朋克 RED",
  starwars: "星球大战：边境之外",
};

/** Nome do sistema no idioma da tela. */
const SYSTEM_NAMES: Partial<Record<Lang, Record<PlaySystem, string>>> = { pt: SYSTEM_NAME, en: SYSTEM_NAME_EN, es: SYSTEM_NAME_ES, zh: SYSTEM_NAME_ZH };
export const systemName = (id: PlaySystem, lang: Lang) => (SYSTEM_NAMES[lang] ?? SYSTEM_NAME_EN)[id];

/** Sistemas das telas públicas: todos, menos os que dependem de liberação. */
export const SYSTEM_ORDER = ALL_SYSTEMS.filter((s) => !LOCKED.has(s));
