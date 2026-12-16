import { COMPLETE_BOOK } from "./complete";
import { SRD_BOOK, type DndBook } from "./book";

/** Livro da edição, pelo slug do sistema da ficha. Só no servidor: carrega as duas edições. */
export const bookFor = (slug: string | null | undefined): DndBook => (slug === "dnd5" ? COMPLETE_BOOK : SRD_BOOK);
