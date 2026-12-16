// Livro de regras de uma edição: o que raças, classes, antecedentes, talentos,
// magias e monstros oferecem. A "5ª Edição (SRD)" usa o SRD_BOOK; a edição
// completa (dnd5) usa o COMPLETE_BOOK, em ./complete. As telas leem o livro do
// contexto (bookContext.tsx) e as rotas, de bookFor (bookFor.ts).
import { RACES, type Race } from "./races";
import { CLASSES, type DndClass } from "./classes";
import { BACKGROUNDS, type Background } from "./backgrounds";
import { FEATS, RACE_LEVEL_FEATURES, type Feat, type LevelFeature } from "./leveling";
import type { Spell } from "./spells";
import type { Monster } from "./monsters";

export interface DndBook {
  races: Race[];
  classes: DndClass[];
  backgrounds: Background[];
  feats: Feat[];
  raceFeatures: Record<string, Record<number, LevelFeature[]>>;
  /** Só o que vai além de SPELLS e MONSTERS, que são grandes e carregam à parte. */
  extraSpells: Spell[];
  extraMonsters: Monster[];
}

export const SRD_BOOK: DndBook = {
  races: RACES,
  classes: CLASSES,
  backgrounds: BACKGROUNDS,
  feats: FEATS,
  raceFeatures: RACE_LEVEL_FEATURES,
  extraSpells: [],
  extraMonsters: [],
};
