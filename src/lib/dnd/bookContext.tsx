"use client";

import { createContext, useContext } from "react";
import { SRD_BOOK, type DndBook } from "./book";

/** Sem provedor, vale o SRD; o layout de /dashboard/dnd5 fornece o completo. */
export const BookContext = createContext<DndBook>(SRD_BOOK);

export const useBook = () => useContext(BookContext);
