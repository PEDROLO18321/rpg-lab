import { memo, type ReactNode } from "react";
import { OBJECTS, type MapObject, type ObjectId } from "@/lib/map/objects";
import {
  BLUE, Box, box, Candle, chords, circle, CREAM, Cut, DIRT, Disc, Drop, f, Flat, Glint, GOLD, GREEN, ground, INK, IRON, LAVA, LEAF,
  MARBLE, METAL, Mug, OAK, onCircle, PINE, Planks, Plate, poly, RED, rnd, Rock, Rod, SAND, scallop, SLATE, Solid, spots, star, STONE,
  Tile, times, U, WATER, WOOD, type P, type Tone,
} from "./artKit";

// Os objetos de cenário, todos no traço do `artKit`. Os que esticam são montados
// na medida pedida: uma parede maior ganha mais pedras, não pedras maiores.

type Art = (w: number, h: number) => ReactNode;

/** Blocos de pedra em fiadas, sempre ao longo do lado maior. */
function Stones({ w, h }: { w: number; h: number }) {
  const across = w >= h;
  const long = across ? w : h;
  const rows = (across ? h : w) / 32;
  const blocks = times(rows, (r) => {
    const cuts = [0];
    for (let at = r % 2 ? 24 : 48; at < long - 12; at += 48) cuts.push(at);
    return cuts.map((from, i) => ({ from, to: cuts[i + 1] ?? long, row: r }));
  }).flat();
  return blocks.map(({ from, to, row }) => {
    const [a, b, len] = [from + 1.4, row * 32 + 1.4, to - from - 2.8];
    const c = rnd(from + row * 7.3) > 0.66 ? (["#b1b7c4", "#858c9c", "#5f6677"] as const) : STONE;
    return across ? <Tile key={`${from}-${row}`} x={a} y={b} w={len} h={29.2} c={c} /> : <Tile key={`${from}-${row}`} x={b} y={a} w={29.2} h={len} c={c} />;
  });
}

/** Copa vista de cima: três andares, cada um menor e mais perto da luz. */
function Crown({ x, y, r, c, n }: { x: number; y: number; r: number; c: Tone; n: number }) {
  return (
    <g>
      <Drop d={scallop(x, y, r, n)} />
      <Flat d={scallop(x, y, r, n)} fill={c[2]} />
      <path d={scallop(x - r * 0.06, y - r * 0.09, r * 0.74, n - 2, 0.03)} fill={c[1]} stroke={INK} strokeWidth={1.4} strokeOpacity={0.35} />
      <path d={scallop(x - r * 0.15, y - r * 0.2, r * 0.42, Math.max(5, n - 5), 0.06)} fill={c[0]} stroke={INK} strokeWidth={1.2} strokeOpacity={0.25} />
    </g>
  );
}

/** Losangos iguais ao longo do lado maior. */
function diamonds(w: number, h: number) {
  const across = w >= h;
  const n = Math.max(1, Math.round(across ? w / h : h / w));
  const along = (i: number, side: number) => 14 + ((i + 0.5) * (side - 28)) / n;
  return { r: Math.min(across ? h : w, (across ? w : h) / n) / 2 - 21, at: times(n, (i): P => (across ? [along(i, w), h / 2] : [w / 2, along(i, h)])) };
}

const ART: Record<ObjectId, Art> = {
  // ── Paredes e passagens ────────────────────────────────────────────────────
  "parede-pedra": (w, h) => <><Drop d={box(0, 0, w, h, 3)} /><Flat d={box(0, 0, w, h, 3)} fill={INK} /><Stones w={w} h={h} /></>,

  "parede-madeira": (w, h) => {
    const across = w >= h;
    const long = across ? w : h;
    const posts = Math.max(2, Math.round(long / (U * 1.5)) + 1);
    return (
      <>
        <Planks x={0} y={0} w={w} h={h} c={OAK} r={2} />
        {times(posts, (i) => {
          const at = f((i / (posts - 1)) * (long - 14));
          return across ? <Box key={i} x={at} y={-2} w={14} h={h + 4} r={2} c={WOOD} drop={false} /> : <Box key={i} x={-2} y={at} w={w + 4} h={14} r={2} c={WOOD} drop={false} />;
        })}
      </>
    );
  },

  porta: (w) => (
    <>
      <Planks x={9} y={23} w={w - 18} h={18} size={9} c={WOOD} r={2} />
      {[17, w - 24].map((x) => <Box key={x} x={x} y={21} w={7} h={22} r={1.5} c={IRON} drop={false} />)}
      <Disc x={w / 2} y={19} r={3.6} c={GOLD} /><Disc x={w / 2} y={46} r={3.6} c={GOLD} />
      <Box x={0} y={10} w={12} h={44} r={2.5} c={STONE} /><Box x={w - 12} y={10} w={12} h={44} r={2.5} c={STONE} />
    </>
  ),

  grade: (w) => {
    const bars = Math.round((w - 24) / 13);
    return (
      <>
        <Box x={8} y={26} w={w - 16} h={12} r={1} c={IRON} />
        {times(bars, (i) => <Disc key={i} x={f(12 + ((i + 0.5) * (w - 24)) / bars)} y={32} r={5} c={METAL} drop={false} />)}
        <Box x={0} y={10} w={12} h={44} r={2.5} c={STONE} /><Box x={w - 12} y={10} w={12} h={44} r={2.5} c={STONE} />
      </>
    );
  },

  cerca: (w) => (
    <>
      <Planks x={0} y={25} w={w} h={15} size={7} c={WOOD} r={2} />
      {times(w / U, (i) => i * U + 32).map((x) => <g key={x}><Disc x={x} y={32} r={10} c={OAK} /><Cut d={circle(x, 31.5, 3.6)} /></g>)}
    </>
  ),

  coluna: () => <><Box x={5} y={5} w={54} h={54} r={5} c={SLATE} /><Disc x={32} y={31} r={21} c={MARBLE} /><Cut d={circle(31, 29.5, 10.5)} o={0.35} /></>,

  escada: (w, h) => {
    const steps = Math.round(w / 16);
    const wide = (w - 12) / steps;
    return (
      <>
        <Box x={0} y={0} w={w} h={h} r={4} c={SLATE} />
        <path d={box(5, 5, w - 10, h - 12, 2)} fill={INK} />
        {times(steps, (i) => {
          const x = f(6 + i * wide);
          return (
            <g key={i}>
              <rect x={x} y={6} width={f(wide - 1.6)} height={h - 14} fill={STONE[1]} /><rect x={x} y={6} width={2.6} height={h - 14} fill={STONE[0]} />
              <rect x={x} y={6} width={f(wide - 1.6)} height={h - 14} fill={INK} opacity={f((i / steps) * 0.75)} />
            </g>
          );
        })}
      </>
    );
  },

  // ── Natureza ───────────────────────────────────────────────────────────────
  arvore: () => (
    <>
      <Crown x={64} y={63} r={50} n={11} c={LEAF} />
      <Cut d="M92 74q7-1 9 5M78 96q6-4 11 0M36 92q-6-3-5-9M28 60q-5 3-4 9M86 36q7 1 8 7M66 78q7-2 10 3M42 70q6-3 10 2M78 56q6 0 8 5" o={0.3} />
      <Glint d="M42 42q4-6 11-7M58 48q4-3 8-1" c="#d3f0a0" w={2.4} o={0.8} />
    </>
  ),

  pinheiro: () => (
    <>
      <Drop d={star(64, 64, 58, 0.74, 14)} /><Flat d={star(64, 64, 58, 0.74, 14)} fill={PINE[2]} />
      <g stroke={INK} strokeWidth={1.4} strokeOpacity={0.35} strokeLinejoin="round">
        <path d={star(62, 61, 43, 0.72, 12, 0)} fill={PINE[1]} /><path d={star(60, 58, 27, 0.68, 10)} fill={PINE[0]} />
      </g>
      <path d={star(59, 56, 12, 0.6, 7, 0)} fill="#b7e6c4" />
    </>
  ),

  arbusto: () => (
    <>
      <Crown x={32} y={32} r={23} n={9} c={LEAF} />
      {([[46, 30], [38, 46], [20, 44], [42, 17], [15, 28]] as const).map(([x, y]) => <Disc key={x} x={x} y={y} r={3.4} c={RED} drop={false} />)}
    </>
  ),

  pedra: () => <><Rock x={30} y={31} r={24} seed={12} /><Rock x={51} y={50} r={8} seed={5} /></>,
  rochedo: () => <><Rock x={88} y={86} r={30} seed={21} /><Rock x={54} y={54} r={46} seed={8} /><Rock x={32} y={106} r={14} seed={33} /><Rock x={108} y={38} r={13} seed={14} /></>,

  tronco: (w) => (
    <>
      <Box x={f(w * 0.3)} y={6} w={12} h={18} r={3} c={OAK} /><Box x={f(w * 0.64)} y={40} w={12} h={18} r={3} c={OAK} />
      <Box x={5} y={16} w={w - 10} h={32} r={7} c={OAK} />
      <Box x={5} y={16} w={9} h={32} r={4} c={CREAM} drop={false} /><Box x={w - 14} y={16} w={9} h={32} r={4} c={CREAM} drop={false} />
      <Cut d={times(w / 26, (i) => `M${f(22 + rnd(i) * (w - 64))} ${f(23 + (i % 4) * 5.4)}h${f(12 + rnd(i + 9) * 10)}`).join("")} o={0.4} />
      <Flat d={scallop(w * 0.5, 22, 8, 6)} fill={LEAF[1]} line={1.6} /><Flat d={scallop(w * 0.5 + 13, 25, 5, 5)} fill={LEAF[0]} line={1.6} />
    </>
  ),

  cogumelos: () => ([[41, 40, 16], [20, 22, 13], [17, 47, 8], [46, 15, 7]] as const).map(([x, y, r], i) => (
    <g key={r}>
      <Disc x={x} y={y} r={r} c={RED} />
      {times(r > 10 ? 6 : 4, (k) => onCircle(x, y, k ? r * 0.58 : 0, k / (r > 10 ? 5 : 3) + i * 0.1)).map(([a, b], k) => <circle key={k} cx={f(a)} cy={f(b)} r={f(r * 0.15)} fill={CREAM[0]} />)}
    </g>
  )),

  // ── Chão e perigos ─────────────────────────────────────────────────────────
  buraco: (w, h) => (
    <>
      <Flat d={ground(w, h, 2)} fill={DIRT[1]} /><path d={ground(w, h, 5)} fill={DIRT[0]} /><path d={ground(w, h, 9)} fill={DIRT[2]} />
      <path d={ground(w, h, 15)} fill="#3a2a22" /><path d={ground(w, h, 22)} fill="#17111a" />
      <Cut d={times(8, (i) => { const [a, b] = [onCircle(0, 0, 1, i / 8 + 0.05), w / 2 - 8]; const y = h / 2 - 8; return `M${f(w / 2 + a[0] * b)} ${f(h / 2 + a[1] * y)}L${f(w / 2 + a[0] * (b - 8))} ${f(h / 2 + a[1] * (y - 8))}`; }).join("")} o={0.4} />
    </>
  ),

  agua: (w, h) => (
    <>
      <Flat d={ground(w, h, 1)} fill={SAND[1]} /><path d={ground(w, h, 4)} fill={SAND[0]} />
      <Flat d={ground(w, h, 9)} fill={WATER[0]} line={1.6} /><path d={ground(w, h, 13)} fill={WATER[1]} /><path d={ground(w, h, 26)} fill={WATER[2]} />
      <Glint d={spots(w, h, 46, 26).map(([x, y]) => `M${f(x - 9)} ${f(y)}q4.5-4 9 0t9 0`).join("")} c={WATER[0]} o={0.75} />
    </>
  ),

  lava: (w, h) => (
    <>
      <Flat d={ground(w, h, 1)} fill="#4b3238" /><path d={ground(w, h, 4)} fill="#6a4547" />
      <Flat d={ground(w, h, 9)} fill={LAVA[2]} line={1.6} /><path d={ground(w, h, 13)} fill={LAVA[1]} /><path d={ground(w, h, 27)} fill={LAVA[0]} />
      {spots(w, h, 44, 22).map(([x, y], i) => (i % 3 === 2
        ? <circle key={i} cx={f(x)} cy={f(y)} r={4} fill="#fff6cf" stroke={LAVA[2]} strokeWidth={1.6} />
        : <Solid key={i} d={scallop(x, y, 8 + rnd(i) * 3, 6, rnd(i))} x={x} y={y} c={["#8a6262", "#6a4547", "#4b3238"]} drop={false} k={0.8} />))}
    </>
  ),

  espinhos: (w, h) => {
    const cols = (w / U) * 3, rows = (h / U) * 3, r = 7;
    return (
      <>
        <Box x={2} y={2} w={w - 4} h={h - 4} r={5} c={SLATE} drop={false} /><path d={box(7, 7, w - 14, h - 14, 3)} fill={INK} />
        {times(cols * rows, (i) => {
          const x = 15 + (i % cols) * ((w - 30) / (cols - 1)), y = 15 + Math.floor(i / cols) * ((h - 30) / (rows - 1));
          const corner: P[] = [[-r, -r], [r, -r], [r, r], [-r, r]];
          return (
            <g key={i} transform={`translate(${f(x)} ${f(y)})`}>
              {["#ffffff", METAL[1], METAL[2], METAL[0]].map((fill, k) => <path key={fill} d={poly([corner[k], corner[(k + 1) % 4], [0, 0]])} fill={fill} />)}
            </g>
          );
        })}
      </>
    );
  },

  teia: () => {
    const n = 10;
    const ring = (r: number) => `M${onCircle(64, 64, r, 0).map(f).join(" ")}${times(n, (i) => `Q${onCircle(64, 64, r * 0.82, (i + 0.5) / n).map(f).join(" ")} ${onCircle(64, 64, r, (i + 1) / n).map(f).join(" ")}`).join("")}`;
    const web = times(n, (i) => `M64 64L${onCircle(64, 64, 60, i / n).map(f).join(" ")}`).join("") + [12, 24, 36, 48, 57].map(ring).join("");
    return (
      <>
        <Cut d={web} w={3.6} o={0.35} /><Glint d={web} c="#f2f5fb" w={1.8} />
        <Cut d="M78 50l-9-7-2-6M77 54H66l-4 3M78 58l-8 5-2 6M88 50l9-7 2-6M89 54h11l4 3M88 58l8 5 2 6" o={1} w={2.4} />
        <Disc x={83} y={54} r={7.5} c={IRON} /><Disc x={83} y={44} r={4.5} c={IRON} drop={false} /><circle cx={83} cy={55} r={2.2} fill={RED[1]} />
      </>
    );
  },

  ossos: () => (
    <>
      {([[19, 45, -28], [44, 46, 30], [48, 20, 78]] as const).map(([x, y, a]) => {
        const d = "M-11-2.2a3.6 3.6 0 1 0-3.2 2.2a3.6 3.6 0 1 0 3.2 2.2H11a3.6 3.6 0 1 0 3.2-2.2a3.6 3.6 0 1 0-3.2-2.2Z";
        return <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}><Flat d={d} fill={CREAM[1]} line={2} /><Glint d="M-10-0.5H9" c={CREAM[0]} w={1.4} /></g>;
      })}
      <Solid d="M14 22c0-10 6-15 14-15s14 5 14 15c0 5-2 7-4 9v6H18v-6c-2-2-4-4-4-9Z" x={28} y={20} c={CREAM} k={0.88} />
      <path d={circle(22.5, 23, 3.6, 4.2) + circle(33.5, 23, 3.6, 4.2) + poly([[28, 27], [26, 31], [30, 31]])} fill={INK} /><Cut d="M24.5 33.5V37M28 34V37M31.5 33.5V37" />
    </>
  ),

  ponte: (w, h) => {
    const n = Math.round(w / 16), wide = w / n, posts = Math.round(w / U) + 1;
    return (
      <>
        {times(n, (i) => <Box key={i} x={f(i * wide + 1)} y={6} w={f(wide - 2)} h={h - 12} r={2} c={i % 3 === 1 ? ["#cc9560", "#a66d3b", "#7a4c28"] : WOOD} />)}
        {[10, h - 12].map((y) => (
          <g key={y}><Rod d={`M4 ${y}H${w - 4}`} c={CREAM} w={2.4} />{times(posts, (i) => <Disc key={i} x={f(7 + (i * (w - 14)) / (posts - 1))} y={y} r={6.5} c={OAK} />)}</g>
        ))}
      </>
    );
  },

  tapete: (w, h) => {
    const { r, at } = diamonds(w, h);
    return (
      <>
        <Glint d={times((h - 12) / 7, (i) => `M7 ${f(9 + i * 7)}H1M${w - 7} ${f(9 + i * 7)}H${w - 1}`).join("")} c={CREAM[1]} w={2.4} />
        <Flat d={box(6, 4, w - 12, h - 8, 2)} fill={RED[2]} /><path d={box(10, 8, w - 20, h - 16, 1)} fill={GOLD[1]} /><path d={box(13, 11, w - 26, h - 22, 1)} fill={RED[1]} />
        <path d={box(18, 16, w - 36, h - 32, 1)} fill="none" stroke={BLUE[2]} strokeWidth={2.4} strokeDasharray="6 4" />
        {at.map(([x, y]) => {
          const d = (k: number) => poly([[x - r * k, y], [x, y - r * k], [x + r * k, y], [x, y + r * k]]);
          return <g key={`${x}-${y}`}><path d={d(1)} fill={GOLD[1]} /><path d={d(0.84)} fill={BLUE[2]} /><path d={d(0.5)} fill={GOLD[0]} /><path d={d(0.28)} fill={RED[1]} /></g>;
        })}
      </>
    );
  },

  // ── Móveis e objetos ───────────────────────────────────────────────────────
  bau: () => (
    <>
      <Planks x={5} y={10} w={54} h={44} size={13} c={WOOD} r={6} />
      {[13, 43].map((x) => <Box key={x} x={x} y={8.5} w={8} h={47} r={2} c={GOLD} drop={false} />)}
      <Box x={25.5} y={40} w={13} h={15} r={3} c={GOLD} drop={false} /><path d={circle(32, 46, 1.8) + box(31, 46, 2, 5, 0)} fill={INK} />
    </>
  ),

  barril: () => (
    <>
      <Disc x={32} y={31} r={26} c={METAL} /><Disc x={32} y={31} r={20} c={WOOD} drop={false} />
      <Cut d={chords(31, 18.5, [-9, 0, 9])} /><Disc x={40} y={36} r={3.6} c={OAK} drop={false} />
    </>
  ),

  caixote: () => (
    <>
      <Box x={5} y={5} w={54} h={54} r={3} c={WOOD} />
      <path d={box(13, 13, 38, 35, 1)} fill={OAK[1]} stroke={INK} strokeWidth={1.6} /><Cut d="M22.5 14v33M32 14v33M41.5 14v33" />
      <Flat d="M13 13h8l30 28v7h-8L13 20Z" fill={WOOD[1]} line={1.8} /><Glint d="M20.5 15l29 27" c={WOOD[0]} w={1.6} />
      {[9.5, 54.5].map((x) => [9.5, 52].map((y) => <circle key={x + y} cx={x} cy={y} r={1.6} fill={INK} />))}
    </>
  ),

  mesa: (w, h) => (
    <>
      <Planks x={4} y={5} w={w - 8} h={h - 10} size={18} c={WOOD} r={5} />
      <Plate x={f(w * 0.28)} y={f(h * 0.42)} />
      {(w > U || h > U) && <><Mug x={f(w * 0.72)} y={f(h * 0.36)} /><Candle x={f(w * 0.5)} y={f(h * 0.58)} /></>}
    </>
  ),

  "mesa-redonda": () => (
    <>
      <Disc x={64} y={63} r={56} c={OAK} /><Disc x={64} y={62} r={48} c={WOOD} drop={false} /><Cut d={chords(62, 43, [-27, -9, 9, 27])} />
      <Flat d="M46 50l29-7 9 25-30 8z" fill={CREAM[1]} line={1.8} /><Cut d="M53 56q7-5 11 1t12 1" w={1.8} /><Glint d="M69 62l6 6m0-6l-6 6" c={RED[1]} w={2.4} />
      <Plate x={40} y={88} /><Mug x={90} y={88} /><Mug x={38} y={38} /><Candle x={86} y={32} />
    </>
  ),

  cadeira: () => (
    <>
      <Box x={13} y={14} w={38} h={42} r={4} c={WOOD} /><Box x={18} y={22} w={28} h={28} r={5} c={RED} drop={false} />
      <Box x={10} y={8} w={44} h={12} r={4} c={OAK} />
    </>
  ),

  cama: () => (
    <>
      <Box x={4} y={4} w={56} h={118} r={4} c={OAK} /><Flat d={box(8, 9, 48, 108, 4)} fill={CREAM[1]} line={1.8} />
      <Box x={13} y={15} w={38} h={22} r={7} c={MARBLE} />
      <Box x={7} y={46} w={50} h={70} r={4} c={BLUE} drop={false} /><Cut d="M20 66v40M32 70v40M44 66v40" o={0.35} />
      <Box x={7} y={43} w={50} h={15} r={4} c={MARBLE} drop={false} />
      <Box x={2} y={2} w={60} h={10} r={3} c={WOOD} /><Box x={2} y={114} w={60} h={10} r={3} c={WOOD} />
    </>
  ),

  estante: (w) => {
    const covers = [RED, BLUE, GREEN, GOLD, PINE, WOOD];
    const n = Math.floor((w - 18) / 11), wide = (w - 18) / n;
    return (
      <>
        <Box x={2} y={10} w={w - 4} h={44} r={3} c={OAK} /><path d={box(7, 15, w - 14, 31, 2)} fill={INK} />
        {times(n, (i) => {
          const deep = 21 + rnd(i + 2) * 7, c = covers[Math.floor(rnd(i * 1.7 + 5) * covers.length)], x = 9 + i * wide;
          // De cima se vê a capa dos dois lados e as folhas no meio.
          return <g key={i}><path d={box(x + 0.6, 16.5, wide - 1.2, deep, 1.5)} fill={c[1]} /><path d={box(x + 2.8, 16.5, wide - 5.6, deep - 3, 0)} fill={CREAM[1]} /></g>;
        })}
      </>
    );
  },

  caldeirao: () => (
    <>
      <Box x={2} y={24} w={12} h={15} r={5} c={IRON} /><Box x={50} y={24} w={12} h={15} r={5} c={IRON} />
      <Disc x={32} y={31} r={25} c={IRON} /><Flat d={circle(32, 31, 18.5)} fill={GREEN[2]} /><path d={circle(32, 32.5, 16)} fill={GREEN[1]} /><path d={scallop(29, 29, 8, 6)} fill={GREEN[0]} />
      {([[40, 37, 3.6], [25, 40, 2.6], [39, 24, 2.8]] as const).map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#c9f5bd" stroke={INK} strokeWidth={1.3} />)}
    </>
  ),

  // ── Lugares ────────────────────────────────────────────────────────────────
  fogueira: () => (
    <>
      <path d={circle(32, 32, 46)} fill={LAVA[1]} opacity={0.13} /><path d={circle(32, 32, 36)} fill={LAVA[0]} opacity={0.14} /><path d={circle(32, 32, 23)} fill="#3a2e33" />
      {times(9, (i) => onCircle(32, 32, 24, i / 9)).map(([x, y], i) => <Disc key={i} x={f(x)} y={f(y)} r={7} c={i % 2 ? STONE : SLATE} />)}
      {[25, 85, 145].map((a) => <g key={a} transform={`rotate(${a} 32 32)`}><Box x={14} y={28} w={36} h={8} r={3} c={OAK} drop={false} /></g>)}
      <g strokeLinejoin="round"><path d={star(32, 32, 16, 0.6, 8)} fill={LAVA[2]} stroke={INK} strokeWidth={1.8} /><path d={star(32, 31, 11, 0.6, 7, 0)} fill={LAVA[1]} /><path d={star(32, 30.5, 6.5, 0.6, 6)} fill={LAVA[0]} /></g>
    </>
  ),

  tenda: () => (
    <>
      <Rod d="M14 16L4 6M114 16l10-10M14 112L4 122M114 112l10 10" c={CREAM} w={1.6} />
      {[4, 124].map((x) => [6, 122].map((y) => <Disc key={x + y} x={x} y={y} r={4} c={OAK} drop={false} />))}
      <Drop d={box(10, 12, 108, 104, 5)} />
      <Flat d="M64 8Q38 14 12 12Q16 64 12 116Q38 114 64 120Z" fill={SAND[0]} /><Flat d="M64 8Q90 14 116 12Q112 64 116 116Q90 114 64 120Z" fill={SAND[1]} />
      <path d="M26 14h10Q39 64 36 114H26Q29 64 26 14Z" fill={RED[0]} /><path d="M48 12q5-1 8-2v107q-3-1-8-2Z" fill={RED[0]} />
      <path d="M102 14H92Q89 64 92 114h10Q99 64 102 14Z" fill={RED[1]} /><path d="M80 12q-5-1-8-2v107q3-1 8-2Z" fill={RED[1]} />
      <Flat d="M64 84L84 116Q72 117 64 120Q56 117 44 116Z" fill={INK} /><Flat d="M64 84L52 116L42 115ZM64 84L76 116L86 115Z" fill={CREAM[1]} line={1.8} />
      <Box x={60.5} y={4} w={7} h={82} r={3} c={OAK} drop={false} />
    </>
  ),

  poco: () => (
    <>
      <Disc x={64} y={63} r={55} c={STONE} /><Cut d={times(14, (i) => { const [a, b] = [onCircle(64, 63, 34, i / 14), onCircle(64, 63, 53, i / 14)]; return `M${a.map(f).join(" ")}L${b.map(f).join(" ")}`; }).join("")} o={0.6} w={2} />
      <Flat d={circle(64, 63, 34)} fill={INK} /><path d={circle(64, 66, 29)} fill={WATER[2]} /><path d={circle(64, 69, 23)} fill={WATER[1]} /><Glint d="M44 80q5-4 10 0t10 0M52 46q4-3 8 0t8 0" c={WATER[0]} />
      <Box x={8} y={56} w={112} h={12} r={3} c={WOOD} /><Box x={4} y={51} w={13} h={22} r={3} c={OAK} /><Box x={111} y={51} w={13} h={22} r={3} c={OAK} />
      <Rod d="M56 56v11M62 56v11M68 56v11" c={CREAM} w={2.4} /><Rod d="M70 66q11 0 11 8" c={CREAM} w={1.8} />
      <Disc x={82} y={82} r={12} c={OAK} /><Flat d={circle(82, 82, 7.5)} fill={WATER[0]} line={1.6} />
    </>
  ),

  altar: () => (
    <>
      <Box x={2} y={4} w={124} h={56} r={4} c={SLATE} /><Box x={8} y={8} w={112} h={44} r={3} c={STONE} drop={false} />
      <Flat d="M42 3h44v58l-7.3-5-7.3 5-7.4-5-7.3 5-7.3-5-7.4 5Z" fill={RED[1]} /><path d="M46 4h3v52l-3 2ZM79 4h3v54l-3-2Z" fill={GOLD[1]} />
      <Disc x={64} y={29} r={12} c={GOLD} drop={false} /><path d={star(64, 29, 9, 0.45, 5)} fill={RED[2]} />
      <Candle x={22} y={19} /><Candle x={106} y={19} /><Candle x={22} y={41} /><Candle x={106} y={41} />
    </>
  ),

  estatua: () => (
    <>
      <Box x={3} y={3} w={58} h={58} r={6} c={SLATE} /><Cut d={box(9, 8, 46, 43, 4)} o={0.35} />
      <Solid d={box(11, 20, 42, 19, 9.5)} x={32} y={29} c={MARBLE} k={0.86} />
      <Flat d="M47 33h6v15l-3 6-3-6Z" fill={MARBLE[0]} line={1.8} /><Box x={43} y={30} w={14} h={5} r={2} c={MARBLE} drop={false} />
      <Disc x={16} y={38} r={10} c={STONE} /><Disc x={16} y={38} r={4} c={MARBLE} drop={false} />
      <Disc x={32} y={27} r={10} c={MARBLE} /><Cut d="M32 20v14M26 27h12" o={0.35} />
    </>
  ),

  carroca: () => (
    <>
      <Rod d="M126 44H182M126 86H182M180 40v50" c={WOOD} w={5} />
      {[6, 110].map((y) => <g key={y}><Box x={38} y={y} w={62} h={12} r={5} c={OAK} /><Box x={62} y={y - 1} w={14} h={14} r={3} c={METAL} drop={false} /></g>)}
      <Planks x={8} y={20} w={122} h={90} size={18} c={WOOD} /><path d={box(11, 23, 116, 82, 3)} fill="none" stroke={OAK[1]} strokeWidth={5} /><Cut d={box(14, 26, 110, 76, 2)} />
      {([[40, 46], [42, 82]] as const).map(([x, y]) => <g key={y}><Solid d={box(x - 19, y - 13, 38, 27, 12)} x={x} y={y} c={SAND} k={0.88} /><Cut d={`M${x - 12} ${y - 6}l7 5M${x + 12} ${y - 6}l-7 5M${x - 11} ${y + 7}l6-5M${x + 11} ${y + 7}l-6-5`} /><Disc x={x} y={y} r={4.5} c={RED} drop={false} /></g>)}
      <g transform="translate(70 30) scale(0.7)">{ART.caixote(U, U)}</g><Disc x={92} y={88} r={12} c={METAL} /><Disc x={92} y={88} r={8.5} c={WOOD} drop={false} />
    </>
  ),

  carro: () => {
    const body = "M10 42Q8 20 34 18Q130 10 214 18Q250 24 250 63Q250 102 214 108Q130 116 34 108Q8 106 10 84Z";
    return (
      <>
        {[42, 184].map((x) => [10, 102].map((y) => <Box key={x + y} x={x} y={y} w={36} h={14} r={4} c={IRON} />))}
        <Box x={150} y={7} w={9} h={14} r={3} c={RED} /><Box x={150} y={105} w={9} h={14} r={3} c={RED} />
        <Solid d={body} x={130} y={63} c={RED} k={0.95} /><Glint d="M32 25Q130 17 208 24" c={RED[0]} w={3} />
        <Cut d="M182 30Q212 30 240 42M182 96Q212 96 240 84" />
        <Flat d="M154 30Q180 38 182 63Q180 88 154 96Q164 63 154 30Z" fill={BLUE[2]} /><path d="M164 41Q173 48 174 59L166 52Z" fill={BLUE[0]} />
        <Flat d="M56 32Q34 38 34 63Q34 88 56 94Q48 63 56 32Z" fill={BLUE[2]} />
        <Flat d="M62 27Q104 22 146 27L141 35H68ZM62 99Q104 104 146 99L141 91H68Z" fill={BLUE[2]} line={1.8} /><Cut d="M104 25v10M104 91v10" o={1} w={3} />
        <Box x={61} y={37} w={86} h={52} r={9} c={RED} drop={false} />
        <Flat d="M230 29q11 6 13 17l-12-5zM230 97q11-6 13-17l-12 5z" fill={GOLD[0]} line={1.8} /><Flat d="M13 32l9-4v13l-10 3zM13 94l9 4V85l-10-3z" fill={RED[0]} line={1.8} />
      </>
    );
  },
};

/** Desenho de um objeto com `w` × `h` quadrados. */
export const ObjectArt = memo(function ObjectArt({ id, w, h }: { id: ObjectId; w: number; h: number }) {
  const base: MapObject = OBJECTS[id];
  // Quem não estica é sempre desenhado no tamanho original e ampliado por inteiro.
  const aw = (base.stretch ? w : base.w) * U;
  const ah = (base.stretch === "both" ? h : base.h) * U;
  return <svg className="mt-art" viewBox={`0 0 ${aw} ${ah}`} aria-hidden>{ART[id](aw, ah)}</svg>;
});
