"use client";

import type { ReactNode } from "react";
import { COMPLETE_BOOK } from "@/lib/dnd/complete";
import { BookContext } from "@/lib/dnd/bookContext";

/** Entrega as regras completas às telas, que são as mesmas da edição SRD. */
export function CompleteBook({ children }: { children: ReactNode }) {
  return <BookContext value={COMPLETE_BOOK}>{children}</BookContext>;
}
