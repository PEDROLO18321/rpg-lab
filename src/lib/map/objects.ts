// ─── Objetos de cenário ──────────────────────────────────────────────────────
// O catálogo: nome, grupo e tamanho em quadrados. O desenho de cada um fica em
// `components/map/objectArt.tsx`, com a mesma chave.

export interface MapObject {
  name: string;
  group: string;
  w: number;
  h: number;
  /** "both" estica nos dois lados, "length" só no comprimento; sem isso, cresce por igual. */
  stretch?: "both" | "length";
  /** Faz parte do chão: fica embaixo dos outros objetos. */
  flat?: boolean;
}

const WALLS = "Paredes e passagens";
const NATURE = "Natureza";
const GROUND = "Chão e perigos";
const FURNITURE = "Móveis e objetos";
const PLACES = "Lugares";

export const OBJECTS = {
  "parede-pedra": { name: "Parede de pedra", group: WALLS, w: 3, h: 1, stretch: "both" },
  "parede-madeira": { name: "Parede de madeira", group: WALLS, w: 3, h: 1, stretch: "both" },
  porta: { name: "Porta", group: WALLS, w: 1, h: 1, stretch: "length" },
  grade: { name: "Grade de ferro", group: WALLS, w: 2, h: 1, stretch: "length" },
  cerca: { name: "Cerca", group: WALLS, w: 3, h: 1, stretch: "length" },
  coluna: { name: "Coluna", group: WALLS, w: 1, h: 1 },
  escada: { name: "Escada", group: WALLS, w: 2, h: 2, stretch: "both" },

  arvore: { name: "Árvore", group: NATURE, w: 2, h: 2 },
  pinheiro: { name: "Pinheiro", group: NATURE, w: 2, h: 2 },
  arbusto: { name: "Arbusto", group: NATURE, w: 1, h: 1 },
  pedra: { name: "Pedra", group: NATURE, w: 1, h: 1 },
  rochedo: { name: "Rochedo", group: NATURE, w: 2, h: 2 },
  tronco: { name: "Tronco caído", group: NATURE, w: 2, h: 1, stretch: "length" },
  cogumelos: { name: "Cogumelos", group: NATURE, w: 1, h: 1 },

  buraco: { name: "Buraco", group: GROUND, w: 2, h: 2, stretch: "both", flat: true },
  agua: { name: "Lago", group: GROUND, w: 3, h: 2, stretch: "both", flat: true },
  lava: { name: "Lava", group: GROUND, w: 3, h: 2, stretch: "both", flat: true },
  espinhos: { name: "Espinhos", group: GROUND, w: 1, h: 1, stretch: "both", flat: true },
  teia: { name: "Teia", group: GROUND, w: 2, h: 2, flat: true },
  ossos: { name: "Ossos", group: GROUND, w: 1, h: 1, flat: true },
  ponte: { name: "Ponte", group: GROUND, w: 3, h: 2, stretch: "both", flat: true },
  tapete: { name: "Tapete", group: GROUND, w: 3, h: 2, stretch: "both", flat: true },

  bau: { name: "Baú", group: FURNITURE, w: 1, h: 1 },
  barril: { name: "Barril", group: FURNITURE, w: 1, h: 1 },
  caixote: { name: "Caixote", group: FURNITURE, w: 1, h: 1 },
  mesa: { name: "Mesa", group: FURNITURE, w: 2, h: 1, stretch: "both" },
  "mesa-redonda": { name: "Mesa redonda", group: FURNITURE, w: 2, h: 2 },
  cadeira: { name: "Cadeira", group: FURNITURE, w: 1, h: 1 },
  cama: { name: "Cama", group: FURNITURE, w: 1, h: 2 },
  estante: { name: "Estante", group: FURNITURE, w: 2, h: 1, stretch: "length" },
  caldeirao: { name: "Caldeirão", group: FURNITURE, w: 1, h: 1 },

  fogueira: { name: "Fogueira", group: PLACES, w: 1, h: 1 },
  tenda: { name: "Tenda", group: PLACES, w: 2, h: 2 },
  poco: { name: "Poço", group: PLACES, w: 2, h: 2 },
  altar: { name: "Altar", group: PLACES, w: 2, h: 1 },
  estatua: { name: "Estátua", group: PLACES, w: 1, h: 1 },
  carroca: { name: "Carroça", group: PLACES, w: 3, h: 2 },
  carro: { name: "Carro", group: PLACES, w: 4, h: 2 },
} as const satisfies Record<string, MapObject>;

export type ObjectId = keyof typeof OBJECTS;

/** Lado máximo de um objeto, em quadrados. */
export const MAX_SIDE = 20;

/** "object:porta" → "porta"; qualquer outra origem, null. */
export function objectId(ref: string): ObjectId | null {
  const id = ref.startsWith("object:") ? ref.slice(7) : "";
  return Object.hasOwn(OBJECTS, id) ? (id as ObjectId) : null;
}

/** `turn` são os quartos de volta, que trocam o espaço ocupado; `tilt`, o resto do ângulo, só inclina o desenho. */
interface Placed { x: number; y: number; size: number; h: number; turn: number; tilt: number }

/** Largura e altura do desenho antes do giro. */
export const artSides = (t: Pick<Placed, "size" | "h" | "turn">) => (t.turn % 2 ? { w: t.h, h: t.size } : { w: t.size, h: t.h });

/** Ângulo completo, em graus. */
export const angleOf = (t: Pick<Placed, "turn" | "tilt">) => (t.turn * 90 + t.tilt + 360) % 360;

/** Gira até o ângulo pedido, em torno do centro e sem sair da grade. */
export function turnTo(t: Placed, angle: number): Placed {
  const quarter = Math.round(angle / 90);
  const turn = ((quarter % 4) + 4) % 4;
  const tilt = angle - quarter * 90;
  if (turn % 2 === t.turn % 2) return { x: t.x, y: t.y, size: t.size, h: t.h, turn, tilt };
  // Arredonda para o mesmo lado na ida e na volta: girar quatro vezes não desloca.
  const shift = Math.trunc((t.size - t.h) / 2);
  return { x: t.x + shift, y: t.y - shift, size: t.h, h: t.size, turn, tilt };
}
