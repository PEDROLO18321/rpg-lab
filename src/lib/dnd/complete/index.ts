// Edição completa (dnd5): o SRD mais o conteúdo desta pasta. Acesso restrito;
// nada daqui pode ser importado pelas telas da "5ª Edição (SRD)".
import { SRD_BOOK, type DndBook } from "../book";
import { EXTRA_BACKGROUNDS } from "./backgrounds";
import { EXTRA_FEATS } from "./feats";
import { EXTRA_MONSTERS } from "./monsters";
import { EXTRA_RACE_FEATURES, EXTRA_SUBRACES } from "./races";
import { EXTRA_SPELLS } from "./spells";
import { EXTRA_SUBCLASSES } from "./subclasses";

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "pt-BR");

export const COMPLETE_BOOK: DndBook = {
  races: SRD_BOOK.races.map((r) => ({ ...r, subraces: [...r.subraces, ...(EXTRA_SUBRACES[r.id] ?? [])] })),
  classes: SRD_BOOK.classes.map((c) => ({ ...c, subclasses: [...c.subclasses, ...(EXTRA_SUBCLASSES[c.id] ?? [])] })),
  backgrounds: [...SRD_BOOK.backgrounds, ...EXTRA_BACKGROUNDS].sort(byName),
  feats: [...SRD_BOOK.feats, ...EXTRA_FEATS].sort(byName),
  raceFeatures: { ...SRD_BOOK.raceFeatures, ...EXTRA_RACE_FEATURES },
  extraSpells: EXTRA_SPELLS,
  extraMonsters: EXTRA_MONSTERS,
};
