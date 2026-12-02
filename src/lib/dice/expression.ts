// ─── Expressões de dados ─────────────────────────────────────────────────────
// Lê e rola o que se escreve na mesa: "2d6+1d8+3", "d20", "4d6kh3" (rola 4,
// fica com os 3 maiores), "2d20kl1" (desvantagem), "d%" (= d100). Funções puras
// com o sorteio injetável, para os testes serem determinísticos.

export const TRAY_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;

export interface DiceTerm {
  kind: "dice";
  sign: 1 | -1;
  count: number;
  sides: number;
  /** Mantém só os N maiores ("kh") ou menores ("kl"). */
  keep?: { mode: "high" | "low"; n: number };
}
export interface ConstTerm { kind: "const"; sign: 1 | -1; value: number }
export type Term = DiceTerm | ConstTerm;

export interface RolledDie { value: number; sides: number; kept: boolean }
export interface RolledTerm { term: Term; dice: RolledDie[]; subtotal: number }
export interface RollOutcome {
  formula: string;
  terms: RolledTerm[];
  total: number;
  /** d20 natural 20 / 1 em uma rolagem de um d20 só (com ou sem vantagem). */
  crit: boolean;
  fumble: boolean;
}

export const MAX_DICE = 100;
export const MAX_SIDES = 1000;

/** Interpreta a expressão; lança Error com mensagem em português se for inválida. */
export function parseDice(input: string): Term[] {
  // "2d6 3" não pode virar "2d63" ao tirar os espaços.
  if (/[\dd%]\s+[\dd]/i.test(input.trim())) throw new Error(`Não entendi "${input.trim()}". Separe os termos com + ou −.`);
  const src = input.toLowerCase().replace(/\s+/g, "").replace(/−/g, "-").replace(/d%/g, "d100");
  if (!src) throw new Error("Escreva uma rolagem, como 2d6+3.");
  const re = /([+-]?)(?:(\d*)d(\d+)(?:k([hl])(\d+))?|(\d+))/gy;
  const terms: Term[] = [];
  let pos = 0;
  while (pos < src.length) {
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m || m[0] === "" || (terms.length > 0 && !m[1])) {
      throw new Error(`Não entendi "${input.trim()}". Use algo como 2d6+1d8+3 ou 4d6kh3.`);
    }
    const sign: 1 | -1 = m[1] === "-" ? -1 : 1;
    if (m[3] !== undefined) {
      const count = m[2] ? parseInt(m[2], 10) : 1;
      const sides = parseInt(m[3], 10);
      if (count < 1 || count > MAX_DICE) throw new Error(`Entre 1 e ${MAX_DICE} dados por termo.`);
      if (sides < 2 || sides > MAX_SIDES) throw new Error(`Dados de 2 a ${MAX_SIDES} faces.`);
      const term: DiceTerm = { kind: "dice", sign, count, sides };
      if (m[4]) {
        const n = parseInt(m[5], 10);
        if (n < 1 || n > count) throw new Error(`Manter ${n} de ${count} dados não dá.`);
        term.keep = { mode: m[4] === "h" ? "high" : "low", n };
      }
      terms.push(term);
    } else {
      terms.push({ kind: "const", sign, value: parseInt(m[6], 10) });
    }
    pos = re.lastIndex;
  }
  if (!terms.some((t) => t.kind === "dice")) throw new Error("A rolagem precisa de pelo menos um dado.");
  return terms;
}

/** Texto canônico ("2d6 + 1d8 + 3"). */
export function formatTerms(terms: Term[]): string {
  return terms
    .map((t, i) => {
      const body = t.kind === "const"
        ? String(t.value)
        : `${t.count}d${t.sides === 100 ? "%" : t.sides}${t.keep ? `k${t.keep.mode === "high" ? "h" : "l"}${t.keep.n}` : ""}`;
      if (i === 0) return t.sign < 0 ? `-${body}` : body;
      return `${t.sign < 0 ? " − " : " + "}${body}`;
    })
    .join("");
}

export type Rng = (sides: number) => number;
export const defaultRng: Rng = (sides) => Math.floor(Math.random() * sides) + 1;

export function rollTerms(terms: Term[], rng: Rng = defaultRng): RollOutcome {
  const rolled: RolledTerm[] = terms.map((term) => {
    if (term.kind === "const") return { term, dice: [], subtotal: term.sign * term.value };
    const values = Array.from({ length: term.count }, () => rng(term.sides));
    const keptIdx = new Set<number>();
    if (term.keep) {
      const order = values.map((v, i) => [v, i] as const).sort((a, b) => (term.keep!.mode === "high" ? b[0] - a[0] : a[0] - b[0]));
      order.slice(0, term.keep.n).forEach(([, i]) => keptIdx.add(i));
    } else {
      values.forEach((_, i) => keptIdx.add(i));
    }
    const dice = values.map((value, i) => ({ value, sides: term.sides, kept: keptIdx.has(i) }));
    const sum = dice.filter((d) => d.kept).reduce((a, d) => a + d.value, 0);
    return { term, dice, subtotal: term.sign * sum };
  });

  const diceTerms = rolled.filter((r) => r.term.kind === "dice");
  const single20 = diceTerms.length === 1
    && (diceTerms[0].term as DiceTerm).sides === 20
    && diceTerms[0].dice.filter((d) => d.kept).length === 1;
  const natural = single20 ? diceTerms[0].dice.find((d) => d.kept)!.value : 0;

  return {
    formula: formatTerms(terms),
    terms: rolled,
    total: rolled.reduce((a, r) => a + r.subtotal, 0),
    crit: single20 && natural === 20,
    fumble: single20 && natural === 1,
  };
}

/** Atalho: interpreta e rola. */
export function rollExpression(input: string, rng: Rng = defaultRng): RollOutcome {
  return rollTerms(parseDice(input), rng);
}

// ── Em português, para quem não lê notação de dados ──────────────────────────

const dieName = (sides: number) => (sides === 100 ? "d% (1 a 100)" : `d${sides}`);
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** "4 d6, fica com os 3 maiores", "vantagem: 2 d20, fica com o maior", "+3". */
export function describeTerm(t: Term): string {
  if (t.kind === "const") return `${t.sign < 0 ? "−" : "+"}${t.value} de modificador`;
  const base = `${t.count} ${dieName(t.sides)}`;
  if (!t.keep) return `${t.sign < 0 ? "menos " : ""}${base}${t.count > 1 ? ", somados" : ""}`;
  if (t.sides === 20 && t.count === 2 && t.keep.n === 1) {
    return t.keep.mode === "high" ? "vantagem: 2 d20, vale o maior" : "desvantagem: 2 d20, vale o menor";
  }
  const which = t.keep.mode === "high" ? plural(t.keep.n, "o maior", `os ${t.keep.n} maiores`) : plural(t.keep.n, "o menor", `os ${t.keep.n} menores`);
  return `${base}, fica com ${which}`;
}

/** A rolagem inteira em uma frase: "2 d6, somados · +3 de modificador". */
export function describeTerms(terms: Term[]): string {
  return terms.map(describeTerm).join(" · ");
}

/** Linha de explicação do resultado de um termo: "6 + 6 + 6 = 18 (descartado: 5)". */
export function explainRolled(r: RolledTerm): string {
  if (r.term.kind === "const") return `${r.subtotal > 0 ? "+" : ""}${r.subtotal}`;
  const kept = r.dice.filter((d) => d.kept).map((d) => d.value);
  const dropped = r.dice.filter((d) => !d.kept).map((d) => d.value);
  const sum = kept.length > 1 ? `${kept.join(" + ")} = ${Math.abs(r.subtotal)}` : String(Math.abs(r.subtotal));
  return `${r.term.sign < 0 ? "− " : ""}${sum}${dropped.length ? ` (descartado: ${dropped.join(", ")})` : ""}`;
}

/** Monta a expressão a partir da bandeja (contagem por face + modificador + vantagem). */
export function poolToTerms(pool: Partial<Record<number, number>>, mod: number, advantage: "normal" | "advantage" | "disadvantage"): Term[] {
  const terms: Term[] = [];
  for (const sides of TRAY_SIDES) {
    const count = pool[sides] ?? 0;
    if (count <= 0) continue;
    if (sides === 20 && advantage !== "normal" && count === 1) {
      terms.push({ kind: "dice", sign: 1, count: 2, sides: 20, keep: { mode: advantage === "advantage" ? "high" : "low", n: 1 } });
    } else {
      terms.push({ kind: "dice", sign: 1, count, sides });
    }
  }
  if (mod !== 0) terms.push({ kind: "const", sign: mod < 0 ? -1 : 1, value: Math.abs(mod) });
  return terms;
}
