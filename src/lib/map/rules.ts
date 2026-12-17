import type { SystemKey } from "@/lib/campaign/registry";

/**
 * Sistemas sem Mapa tático. A Fan Material Policy da Chaosium não permite mesa
 * virtual, então o servidor não lista, não abre e não grava nada de Call of
 * Cthulhu no Mapa. As cenas antigas continuam no banco, só não são servidas.
 */
export const NO_MAP: ReadonlySet<SystemKey> = new Set<SystemKey>(["cthulhu"]);
