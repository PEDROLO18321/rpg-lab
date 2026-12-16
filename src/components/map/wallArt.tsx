import type { Area, MapWall, WallStyle } from "@/lib/map/board";
import { box, Box, Cut, Disc, Glint, INK, IRON, METAL, OAK, STONE, U, WOOD, GOLD, type Tone } from "./artKit";

// Paredes finas, em cima das linhas da grade. São pintadas em camadas (sombra,
// contorno, miolo) para os cantos se juntarem numa parede só.

/** Meia espessura da parede. */
const HALF = 8;

const LOOK: Record<Exclude<WallStyle, "porta">, { c: Tone; step: number }> = {
  pedra: { c: STONE, step: 32 }, madeira: { c: WOOD, step: 64 }, metal: { c: METAL, step: 64 },
};

const bar = ({ x, y, w, h }: Area, half: number) => box(x * U - half, y * U - half, w * U + half * 2, h * U + half * 2, 2);

function Body({ wall }: { wall: Area & { style: WallStyle } }) {
  if (wall.style === "porta") return null;
  const { c, step } = LOOK[wall.style];
  const { x, y, w, h } = { x: wall.x * U, y: wall.y * U, w: wall.w * U, h: wall.h * U };
  const joints = Array.from({ length: Math.max(0, (w || h) / step - 1) }, (_, i) => (i + 1) * step);
  return (
    <g>
      <path d={bar(wall, HALF - 1.6)} fill={c[1]} />
      {w ? <path d={`M${x - 6} ${y + 4.4}H${x + w + 6}`} stroke={c[2]} strokeWidth={4} /> : <path d={`M${x + 4.4} ${y - 6}V${y + h + 6}`} stroke={c[2]} strokeWidth={4} />}
      <Glint d={w ? `M${x - 3} ${y - 4}H${x + w + 3}` : `M${x - 4} ${y - 3}V${y + h + 3}`} c={c[0]} />
      <Cut d={joints.map((j) => (w ? `M${x + j} ${y - 6}v12` : `M${x - 6} ${y + j}h12`)).join("")} o={0.7} w={2} />
    </g>
  );
}

function Door({ wall }: { wall: Area }) {
  const long = (wall.w || wall.h) * U;
  return (
    <g transform={`translate(${wall.x * U} ${wall.y * U})${wall.h ? " rotate(90)" : ""}`}>
      <path d={box(0, -HALF, long, HALF * 2, 0)} fill={OAK[2]} stroke={INK} strokeWidth={2} />
      <Box x={7} y={-5} w={long - 14} h={10} r={2} c={WOOD} drop={false} />
      {long > U && <Cut d={`M${long / 2} -5v10`} o={1} w={2} />}
      {[14, long - 20].map((x) => <path key={x} d={box(x, -5.5, 5, 11, 1)} fill={IRON[1]} />)}
      {[-9, 9].map((y) => <Disc key={y} x={long > U ? long / 2 + 10 : long - 30} y={y} r={3.2} c={GOLD} drop={false} />)}
      <Box x={-5} y={-11} w={11} h={22} r={2.5} c={STONE} drop={false} /><Box x={long - 6} y={-11} w={11} h={22} r={2.5} c={STONE} drop={false} />
    </g>
  );
}

export function Walls({ walls, live, cols, rows }: { walls: MapWall[]; live: (Area & { style: WallStyle })[]; cols: number; rows: number }) {
  const all = [...walls, ...live];
  const solid = all.filter((w) => w.style !== "porta");
  const lines = (half: number) => solid.map((w) => bar(w, half)).join("");
  return (
    <svg className="mt-strokes mt-walls" viewBox={`0 0 ${cols * U} ${rows * U}`} aria-hidden>
      <path d={lines(HALF)} transform="translate(3 6)" fill="#0b0912" opacity={0.3} />
      <path d={lines(HALF)} fill={INK} />
      {solid.map((w, i) => <Body key={i} wall={w} />)}
      {all.filter((w) => w.style === "porta").map((w, i) => <Door key={i} wall={w} />)}
      {/* Só a borracha enxerga estas faixas; a porta fica por cima da parede. */}
      {[...walls].sort((a, b) => Number(a.style === "porta") - Number(b.style === "porta")).map((w) => <path key={w.id} data-erase={w.id} d={bar(w, HALF + 2)} fill="transparent" />)}
    </svg>
  );
}
