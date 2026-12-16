// Gera os fundos do mapa (public/mapa/*.webp) no mesmo traço dos objetos:
// cores chapadas, três tons e nada de ruído. Uso: node scripts/gerar-pisos.mjs
// Cada imagem cobre 8 × 8 quadrados (512 unidades) e emenda consigo mesma.
import sharp from "sharp";

const SIZE = 512;
const rnd = (seed) => { const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const f = (n) => Math.round(n * 10) / 10;
const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const pick = (list, seed) => list[Math.floor(rnd(seed) * list.length)];

/** Repete o desenho em volta: o que sai de um lado entra pelo outro. */
const wrap = (art) => [-SIZE, 0, SIZE].map((x) => [-SIZE, 0, SIZE].map((y) => `<g transform="translate(${x} ${y})">${art}</g>`).join("")).join("");
const base = (fill) => `<rect width="${SIZE}" height="${SIZE}" fill="${fill}"/>`;
const line = (d, color, w = 2, o = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;

/** Um ponto por casa, fora do centro: espalha sem amontoar. */
const spread = (cells, seed) => times(cells * cells, (i) => {
  const step = SIZE / cells;
  return [((i % cells) + 0.15 + rnd(seed + i) * 0.7) * step, (Math.floor(i / cells) + 0.15 + rnd(seed + i + 500) * 0.7) * step, seed + i * 3.3];
});
function blob(x, y, r, seed, flat = 0.75) {
  const n = 9;
  const p = times(n, (i) => { const a = (i / n) * Math.PI * 2, k = r * (0.75 + rnd(seed + i) * 0.5); return [x + Math.cos(a) * k, y + Math.sin(a) * k * flat]; });
  const mid = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  return `M${mid(p[n - 1], p[0])}${p.map((q, i) => `Q${f(q[0])} ${f(q[1])} ${mid(q, p[(i + 1) % n])}`).join("")}Z`;
}
const patches = (cells, seed, r, fill, o = 1) => wrap(`<path d="${spread(cells, seed).map(([x, y, s]) => blob(x, y, r * (0.7 + rnd(s) * 0.6), s)).join("")}" fill="${fill}" opacity="${o}"/>`);
const pebbles = (cells, seed, r, [light, mid, dark]) => wrap(spread(cells, seed).filter(([, , s]) => rnd(s + 9) > 0.45).map(([x, y, s]) =>
  `<path d="${blob(x, y + 1.5, r, s, 0.85)}" fill="${dark}"/><path d="${blob(x, y, r * 0.9, s, 0.85)}" fill="${mid}"/><circle cx="${f(x - r * 0.25)}" cy="${f(y - r * 0.25)}" r="${f(r * 0.25)}" fill="${light}"/>`).join(""));

/** Laje: sombra embaixo, fio de luz em cima. */
const slab = (x, y, w, h, [light, mid, dark], gap = 1.5, r = 4) =>
  `<rect x="${x + gap}" y="${y + gap}" width="${w - gap * 2}" height="${h - gap * 2}" rx="${r}" fill="${dark}"/><rect x="${x + gap}" y="${y + gap}" width="${w - gap * 2}" height="${h - gap * 2 - 3}" rx="${r}" fill="${mid}"/>${line(`M${x + gap + 5} ${y + gap + 2.5}H${x + w - gap - 5}`, light, 1.6, 0.7)}`;

const FLOORS = {
  masmorra: () => base("#2a2c38") + times(64, (i) => {
    const tone = pick([["#767e90", "#585f70", "#434958"], ["#707889", "#535a6a", "#3f4553"], ["#7c8496", "#5e6577", "#484f5f"]], i * 1.9);
    const x = (i % 8) * 64, y = Math.floor(i / 8) * 64;
    const crack = rnd(i + 70) > 0.82 ? line(`M${x + 40} ${y + 6}l-6 10l7 8l-4 9`, "#343947", 2) : "";
    return slab(x, y, 64, 64, tone) + crack;
  }).join(""),

  calcada: () => base("#8d8a86") + times(16, (r) => times(8, (c) => {
    const x = c * 64 + (r % 2) * 32, y = r * 32;
    const art = (dx) => slab(x + dx, y, 64, 32, pick([["#e4e0d8", "#cbc6bc", "#aca79d"], ["#dcd8cf", "#c2bdb3", "#a5a096"], ["#e9e5de", "#d2cdc4", "#b3aea4"]], r * 8 + c * 1.3), 1.3, 3);
    return art(0) + (x + 64 > SIZE ? art(-SIZE) : "");
  }).join("")).join(""),

  ladrilho: () => base("#3b3e4c") + times(64, (i) => {
    const x = i % 8, y = Math.floor(i / 8);
    return slab(x * 64, y * 64, 64, 64, (x + y) % 2 ? ["#f7f4ee", "#e0dbd0", "#c0baae"] : ["#7d879b", "#606a7e", "#4a5366"], 1, 1.5);
  }).join(""),

  madeira: () => base("#4c2f1d") + times(16, (r) => {
    const y = r * 32, cut = Math.floor(rnd(r + 4) * 4) * 128 + (r % 2) * 64;
    return [0, 256].map((from, k) => {
      const x = (cut + from) % SIZE, tone = pick([["#bb8453", "#976039", "#784829"], ["#b27b4b", "#8d5933", "#704325"], ["#c48d5b", "#a0683f", "#80502e"]], r * 2.3 + k * 7);
      const art = (dx) => slab(x + dx, y, 256, 32, tone, 0.9, 1.5) + line(`M${x + dx + 30 + rnd(r + k) * 60} ${y + 12}h34M${x + dx + 140 + rnd(r + k + 5) * 50} ${y + 21}h26`, "#4c2f1d", 1.6, 0.35) + `<circle cx="${x + dx + 8}" cy="${y + 15}" r="1.8" fill="#4c2f1d"/><circle cx="${x + dx + 248}" cy="${y + 15}" r="1.8" fill="#4c2f1d"/>`;
      return art(0) + (x + 256 > SIZE ? art(-SIZE) : "");
    }).join("");
  }).join(""),

  grama: () => base("#5f9a4b") + patches(4, 3, 46, "#68a552") + patches(4, 41, 34, "#558d45")
    + wrap(line(spread(9, 7).map(([x, y]) => `M${f(x - 5)} ${f(y - 5)}l3 6M${f(x + 1)} ${f(y - 7)}v8M${f(x + 7)} ${f(y - 5)}l-3 6`).join(""), "#447a3b", 2.2, 0.75))
    + wrap(line(spread(6, 90).map(([x, y]) => `M${f(x - 4)} ${f(y - 4)}l2 5M${f(x + 3)} ${f(y - 5)}l-1 6`).join(""), "#8cc468", 2.2, 0.8))
    + wrap(spread(4, 130).filter(([, , s]) => rnd(s) > 0.5).map(([x, y]) => `<g fill="#f7f1dc">${times(5, (k) => `<circle cx="${f(x + Math.cos(k * 1.257) * 3.2)}" cy="${f(y + Math.sin(k * 1.257) * 3.2)}" r="2.1"/>`).join("")}</g><circle cx="${f(x)}" cy="${f(y)}" r="1.9" fill="#efb945"/>`).join("")),

  terra: () => base("#8d6b4a") + patches(4, 5, 48, "#977552") + patches(4, 60, 32, "#806043")
    + wrap(line(spread(6, 21).map(([x, y]) => `M${f(x)} ${f(y)}q7-3 14 0`).join(""), "#6d5038", 2.2, 0.7)) + pebbles(6, 33, 5.5, ["#cfc3b4", "#ab9c8b", "#6d5038"]),

  areia: () => base("#dfc489") + patches(3, 8, 62, "#e6ce97") + patches(3, 70, 44, "#d5b97c")
    + wrap(line(spread(6, 14).map(([x, y, s]) => `M${f(x - 20)} ${f(y)}q10-${f(5 + rnd(s) * 4)} 20 0t20 0`).join(""), "#c0a266", 2.4, 0.8)) + pebbles(4, 44, 3.5, ["#fff5dc", "#cbb083", "#a98c57"]),

  neve: () => base("#e6eef6") + patches(4, 2, 50, "#f3f8fc") + patches(4, 55, 34, "#d6e2ee")
    + wrap(line(spread(5, 17).map(([x, y]) => `M${f(x - 13)} ${f(y)}q13-8 26 0`).join(""), "#bccddf", 2.4, 0.9)) + wrap(line(spread(5, 77).map(([x, y]) => `M${f(x - 3)} ${f(y)}h6M${f(x)} ${f(y - 3)}v6`).join(""), "#ffffff", 2)),

  agua: () => base("#3f97c0") + patches(4, 6, 52, "#48a4cc") + patches(4, 80, 36, "#378ab3")
    + wrap(line(spread(6, 19).map(([x, y]) => `M${f(x - 14)} ${f(y)}q7-6 14 0t14 0`).join(""), "#a6e1ee", 2.4, 0.75)),

  pantano: () => base("#5e6b42") + patches(4, 9, 46, "#6a774a") + patches(4, 64, 42, "#3f5a4e") + patches(4, 64, 32, "#4c6d5d")
    + wrap(line(spread(7, 24).map(([x, y]) => `M${f(x - 4)} ${f(y - 8)}l2 9M${f(x + 1)} ${f(y - 11)}v12M${f(x + 6)} ${f(y - 8)}l-2 9`).join(""), "#93a45f", 2.2, 0.8))
    + wrap(spread(5, 91).filter(([, , s]) => rnd(s) > 0.6).map(([x, y]) => `<path d="M${f(x)} ${f(y)}l7-5a8.5 7 0 1 1 1 5Z" transform="rotate(${f(x)} ${f(x)} ${f(y)})" fill="#86a955" stroke="#35482f" stroke-width="1.6"/>`).join("")),

  asfalto: () => base("#4b4f5c") + patches(3, 4, 64, "#515562") + patches(3, 50, 46, "#454956")
    + wrap(line(spread(3, 12).map(([x, y]) => `M${f(x)} ${f(y)}l12 14l-5 13l14 12l2 16M${f(x + 7)} ${f(y + 27)}l-14 8`).join(""), "#343844", 2.4))
    + wrap(spread(11, 31).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.1 + rnd(s))}" fill="${rnd(s + 2) > 0.5 ? "#6d7180" : "#3a3e4a"}"/>`).join("")),

  metal: () => base("#2e3446") + times(16, (i) => {
    const x = (i % 4) * 128, y = Math.floor(i / 4) * 128, tone = pick([["#93a3b8", "#6b7a90", "#526074"], ["#8a9aaf", "#647388", "#4c596c"]], i * 2.7);
    const screws = [12, 116].map((a) => [12, 113].map((b) => `<circle cx="${x + a}" cy="${y + b}" r="3.2" fill="#3d475a"/><circle cx="${x + a - 0.6}" cy="${y + b - 0.8}" r="1.7" fill="#a8b6c9"/>`).join("")).join("");
    const inside = i % 5 === 2
      ? `<rect x="${x + 34}" y="${y + 34}" width="60" height="58" rx="5" fill="#2e3446"/>` + times(5, (k) => line(`M${x + 41} ${y + 43 + k * 10}h46`, "#7f8fa5", 4)).join("")
      : line(`M${x + 26} ${y + 100}L${x + 100} ${y + 26}`, "#a8b6c9", 2, i % 3 ? 0 : 0.35);
    return slab(x, y, 128, 128, tone, 1.5, 5) + screws + inside;
  }).join(""),
};

for (const [name, draw] of Object.entries(FLOORS)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ${SIZE} ${SIZE}">${draw()}</svg>`;
  const { size } = await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(`public/mapa/${name}.webp`);
  console.log(`${name}.webp`, `${Math.round(size / 1024)} kB`);
}
