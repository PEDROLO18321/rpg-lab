// O traço dos desenhos do mapa. Tudo segue a mesma regra: visto de cima, contorno
// escuro de uma espessura só, três tons por material (luz, base e sombra), luz do
// alto à esquerda e a mesma sombra no chão. Um quadrado da grade vale 64 unidades.

export const U = 64;

/** Luz, base e sombra de um material. */
export type Tone = readonly [string, string, string];

export const INK = "#1d1a26";
export const STONE: Tone = ["#c3c9d4", "#969dac", "#6c7384"];
export const SLATE: Tone = ["#8b92a3", "#666d7e", "#474d5c"];
export const MARBLE: Tone = ["#ffffff", "#dde2ea", "#a9b1c0"];
export const WOOD: Tone = ["#dba468", "#b57a45", "#85552e"];
export const OAK: Tone = ["#a87449", "#805332", "#5b3921"];
export const METAL: Tone = ["#d5dce8", "#97a1b3", "#626c7e"];
export const IRON: Tone = ["#7d8596", "#4d5464", "#31364a"];
export const GOLD: Tone = ["#ffe596", "#efb945", "#b57f22"];
export const RED: Tone = ["#ec7a70", "#c8474a", "#8f2d38"];
export const BLUE: Tone = ["#7db3e0", "#4681b8", "#2e5a88"];
export const GREEN: Tone = ["#7ccf7a", "#469c55", "#2b6b40"];
export const LEAF: Tone = ["#9ad265", "#66ab4c", "#3d7a3e"];
export const PINE: Tone = ["#7cc09a", "#46906f", "#2a6351"];
export const CREAM: Tone = ["#fffaf0", "#f0e2bf", "#c9b184"];
export const DIRT: Tone = ["#b8946a", "#8c6b49", "#614731"];
export const SAND: Tone = ["#f3dda8", "#dcc081", "#b0925a"];
export const WATER: Tone = ["#9be0ee", "#51b2d2", "#3089b2"];
export const LAVA: Tone = ["#ffe173", "#ffa033", "#e2521f"];

// ── Contas e contornos ───────────────────────────────────────────────────────

/** Acaso com semente: o mesmo objeto sai sempre igual. */
export const rnd = (seed: number) => { const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const f = (n: number) => Math.round(n * 10) / 10;
export const times = <T,>(n: number, make: (i: number) => T) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => make(i));

export type P = readonly [number, number];
const TURN = Math.PI * 2;
/** Ponto no círculo; `part` vai de 0 a 1 e dá a volta inteira. */
export const onCircle = (cx: number, cy: number, r: number, part: number): P => [cx + Math.cos(part * TURN) * r, cy + Math.sin(part * TURN) * r];

const xy = ([x, y]: P) => `${f(x)} ${f(y)}`;
export const poly = (points: P[]) => `M${points.map(xy).join("L")}Z`;
export const circle = (cx: number, cy: number, r: number, ry = r) =>
  `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(ry)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(ry)} 0 1 0 ${f(-r * 2)} 0Z`;
export function box(x: number, y: number, w: number, h: number, r = 4) {
  const c = Math.max(0, Math.min(r, w / 2, h / 2));
  const a = (dx: number, dy: number) => `a${f(c)} ${f(c)} 0 0 1 ${f(dx)} ${f(dy)}`;
  return `M${f(x + c)} ${f(y)}h${f(w - 2 * c)}${a(c, c)}v${f(h - 2 * c)}${a(-c, c)}h${f(2 * c - w)}${a(-c, -c)}v${f(2 * c - h)}${a(c, -c)}Z`;
}
/** Roda de gomos iguais: copa, arbusto, saco. */
export const scallop = (cx: number, cy: number, r: number, n: number, part = 0) => {
  const lobe = f(r * Math.sin(Math.PI / n) * 1.12);
  const points = times(n, (i) => xy(onCircle(cx, cy, r, part + i / n)));
  return `M${points[0]}${times(n, (i) => `A${lobe} ${lobe} 0 0 1 ${points[(i + 1) % n]}`).join("")}Z`;
};
/** Estrela regular: pinheiro, chama, emblema. */
export const star = (cx: number, cy: number, r: number, inner: number, n: number, part = -0.25) =>
  poly(times(n * 2, (i) => onCircle(cx, cy, i % 2 ? r * inner : r, part + i / (n * 2))));
/** Riscos de tábua num tampo redondo. */
export const chords = (c: number, r: number, offsets: number[]) =>
  offsets.map((d) => { const l = Math.sqrt(r ** 2 - d ** 2); return `M${f(c - l)} ${c + d}H${f(c + l)}`; }).join("");

/** Contorno de terreno (buraco, lago): cantos bem redondos e beira levemente torta. */
export function ground(w: number, h: number, inset: number) {
  const n = Math.max(16, Math.round((w + h) / 12));
  const bend = (v: number) => Math.sign(v) * Math.abs(v) ** 0.6;
  const points = times(n, (i): P => {
    const a = (i / n) * TURN;
    // A mesma ondulação em todas as camadas: as faixas ficam da mesma largura.
    const edge = inset + rnd(i + 5) * 5;
    return [w / 2 + bend(Math.cos(a)) * Math.max(2, w / 2 - edge), h / 2 + bend(Math.sin(a)) * Math.max(2, h / 2 - edge)];
  });
  const middle = (a: P, b: P) => xy([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  return `M${middle(points[n - 1], points[0])}${points.map((p, i) => `Q${xy(p)} ${middle(p, points[(i + 1) % n])}`).join("")}Z`;
}

/** Pontos espalhados por igual dentro de uma área, sem se encostar. */
export function spots(w: number, h: number, step: number, margin: number): P[] {
  const cols = Math.max(1, Math.round((w - margin * 2) / step)), rows = Math.max(1, Math.round((h - margin * 2) / step));
  return times(cols * rows, (i): P => {
    const c = i % cols, r = Math.floor(i / cols);
    return [
      margin + ((c + 0.5 + (rnd(i + 3) - 0.5) * 0.5) * (w - margin * 2)) / cols,
      margin + ((r + 0.5 + (rnd(i + 40) - 0.5) * 0.5) * (h - margin * 2)) / rows,
    ];
  });
}

// ── Traço ────────────────────────────────────────────────────────────────────

/** Sombra no chão. Quem gira o desenho desvira `--sx` e `--sy`, e a luz não muda de lugar. */
export const Drop = ({ d }: { d: string }) => <path d={d} fill="#0b0912" opacity={0.3} style={{ transform: "translate(var(--sx, 2px), var(--sy, 5px))" }} />;
/** Risco fino por dentro: junta, dobra, emenda. */
export const Cut = ({ d, o = 0.5, w = 1.6 }: { d: string; o?: number; w?: number }) => <path d={d} fill="none" stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
/** Fio de luz. */
export const Glint = ({ d, c = "#fff", o = 1, w = 2 }: { d: string; c?: string; o?: number; w?: number }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
/** Haste: corda, varal, cabo. */
export const Rod = ({ d, c, w = 5 }: { d: string; c: Tone; w?: number }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + 4} /><path d={d} stroke={c[1]} strokeWidth={w} /></g>
);
/** Área chapada com contorno, para o que é plano. */
export const Flat = ({ d, fill, line = 2.4 }: { d: string; fill: string; line?: number }) => <path d={d} fill={fill} stroke={INK} strokeWidth={line} strokeLinejoin="round" />;

/** Bloco: tampo claro, quina de baixo na sombra. */
export function Box({ x, y, w, h, r = 4, c, drop = true }: { x: number; y: number; w: number; h: number; r?: number; c: Tone; drop?: boolean }) {
  const d = box(x, y, w, h, r);
  const edge = Math.min(4, h / 4);
  const thin = Math.min(w, h) < 12;
  return (
    <g>
      {drop && <Drop d={d} />}
      <Flat d={d} fill={c[2]} />
      <path d={box(x + 1.2, y + 1.2, w - 2.4, h - 2.4 - edge, r - 1)} fill={c[1]} />
      {thin ? <Glint d={w > h ? `M${f(x + 4)} ${f(y + 3)}H${f(x + w - 4)}` : `M${f(x + 3)} ${f(y + 4)}V${f(y + h - 5)}`} c={c[0]} w={1.6} />
        : <Glint d={`M${f(x + 4)} ${f(y + h - edge - 6)}V${f(y + 4 + r * 0.6)}q0${f(-r * 0.6)} ${f(r * 0.6)}${f(-r * 0.6)}H${f(x + w - 7)}`} c={c[0]} />}
    </g>
  );
}

/** Peça redonda vista de cima. */
export function Disc({ x, y, r, c, drop = true }: { x: number; y: number; r: number; c: Tone; drop?: boolean }) {
  const d = circle(x, y, r);
  const small = r < 7;
  const [a, b] = [onCircle(x, y, r * 0.72, 0.5), onCircle(x, y, r * 0.72, 0.74)].map(xy);
  return (
    <g>
      {drop && <Drop d={d} />}
      <Flat d={d} fill={c[2]} line={small ? 1.8 : 2.4} />
      <path d={circle(x - r * 0.05, y - r * 0.08, r * 0.86)} fill={c[1]} />
      <Glint d={`M${a}A${f(r * 0.72)} ${f(r * 0.72)} 0 0 1 ${b}`} c={c[0]} w={small ? 1.2 : 2.2} />
    </g>
  );
}

/** Forma livre com volume: o miolo é a mesma forma, menor e puxada para a luz. */
export function Solid({ d, x, y, c, k = 0.9, drop = true }: { d: string; x: number; y: number; c: Tone; k?: number; drop?: boolean }) {
  return (
    <g>
      {drop && <Drop d={d} />}
      <Flat d={d} fill={c[2]} />
      <path d={d} transform={`translate(${f(x * (1 - k) - 1)} ${f(y * (1 - k) - 1.8)}) scale(${k})`} fill={c[1]} />
    </g>
  );
}

/** Pedra, degrau ou livro: um bloco pequeno dentro de outro desenho. */
export const Tile = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: Tone }) => (
  <g>
    <path d={box(x, y, w, h, 2.5)} fill={c[2]} /><path d={box(x, y, w, h - 3, 2.5)} fill={c[1]} />
    <Glint d={`M${f(x + 3)} ${f(y + 2)}H${f(x + w - 3)}`} c={c[0]} w={1.6} o={0.8} />
  </g>
);

/** Rocha de faces planas; cada face usa um dos três tons, conforme olha para a luz. */
export function Rock({ x, y, r, seed }: { x: number; y: number; r: number; seed: number }) {
  const n = 7;
  const at = (i: number, k: number, dx = 0, dy = 0): P => {
    const j = i % n;
    const [a, b] = onCircle(x, y, r * k * (0.9 + rnd(seed + j * 2.3) * 0.2), (j + rnd(seed + j) * 0.4) / n);
    return [a + dx, b + dy];
  };
  const top = (i: number) => at(i, 0.55, -r * 0.1, -r * 0.16);
  const outline = poly(times(n, (i) => at(i, 1)));
  const facets = times(n, (i) => {
    const a = ((i + 0.7) / n) * TURN;
    const lit = -(Math.cos(a) * 0.6 + Math.sin(a) * 0.8);
    return { d: poly([at(i, 1), at(i + 1, 1), top(i + 1), top(i)]), fill: lit > 0.45 ? "#aeb5c3" : lit > -0.35 ? STONE[1] : lit > -0.8 ? "#7f8797" : STONE[2] };
  });
  return (
    <g strokeLinejoin="round">
      <Drop d={outline} />
      <Flat d={outline} fill={STONE[2]} />
      {facets.map((s) => <path key={s.d} d={s.d} fill={s.fill} stroke={s.fill} strokeWidth={0.6} />)}
      <path d={poly(times(n, top))} fill={STONE[0]} />
      <path d={outline} fill="none" stroke={INK} strokeWidth={2.4} />
    </g>
  );
}

/** Tampo de tábuas. `across` deita as tábuas no comprimento. */
export function Planks({ x, y, w, h, c, size = 16, across = w >= h, r = 4, drop = true }: {
  x: number; y: number; w: number; h: number; c: Tone; size?: number; across?: boolean; r?: number; drop?: boolean;
}) {
  const count = Math.max(1, Math.round((across ? h : w) / size));
  const thick = (across ? h - 4 : w) / count;
  const long = across ? w : h - 4;
  const line = (a: number, b: number, len: number) => (across ? `M${f(x + a)} ${f(y + b)}h${f(len)}` : `M${f(x + b)} ${f(y + a)}v${f(len)}`);
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} r={r} c={c} drop={drop} />
      <Cut d={times(count - 1, (i) => line(2, (i + 1) * thick, long - 4)).join("")} />
      {/* Um veio curto por tábua a cada dois quadrados basta para parecer madeira. */}
      <Cut d={times(count, (i) => times(Math.max(1, long / 90), (k) => line(10 + k * 90 + rnd(i * 3 + k) * Math.max(0, Math.min(90, long) - 40), (i + 0.55) * thick, 14)).join("")).join("")} o={0.25} />
    </g>
  );
}

// ── Enfeites de mesa ─────────────────────────────────────────────────────────

export const Plate = ({ x, y }: { x: number; y: number }) => (
  <g><Disc x={x} y={y} r={10} c={MARBLE} /><Flat d={circle(x, y, 4.6)} fill={WOOD[1]} line={1.4} /></g>
);
export const Mug = ({ x, y }: { x: number; y: number }) => (
  <g><Rod d={`M${f(x + 6)} ${f(y - 3)}q6 0 6 3t-6 3`} c={OAK} w={1.6} /><Disc x={x} y={y} r={7} c={OAK} /><Flat d={circle(x, y, 4.2)} fill={GOLD[0]} line={1.2} /></g>
);
export const Candle = ({ x, y }: { x: number; y: number }) => (
  <g><path d={circle(x, y, 15)} fill="#ffc95c" opacity={0.22} /><Disc x={x} y={y} r={6} c={GOLD} /><circle cx={x} cy={y} r={3.2} fill={CREAM[0]} /><circle cx={x} cy={y} r={1.7} fill={LAVA[1]} /></g>
);
