"use client";

import { useEffect, useRef, useState } from "react";
import { Dices, Eraser, Minus, Plus, RotateCcw, TriangleAlert } from "lucide-react";
import { Badge, Button, Field, IconButton, Input, Segmented } from "@/components/kit";
import { DieSvg } from "@/components/dice/DieSvg";
import { RollResultDie } from "@/components/three/DiceRollFx";
import { TUMBLE_MS } from "@/components/three/diceConstants";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import {
  TRAY_SIDES, describeTerm, describeTerms, explainRolled, formatTerms, parseDice, poolToTerms, rollTerms,
  type RollOutcome, type Term,
} from "@/lib/dice/expression";
import "./dice-tray.css";

// Bandeja de dados livre: monte a jogada tocando nos dados (ou escreva a
// expressão), role com o mesmo dado 3D das fichas e consulte o histórico, que
// fica neste navegador. Carregada só no cliente (o histórico vem do localStorage).

type Advantage = "normal" | "advantage" | "disadvantage";
interface Entry extends RollOutcome { id: number; at: number; skin: PlaySystem }

const HISTORY_KEY = "rpglab.mesa-dados.historico";
const SKIN_KEY = "rpglab.mesa-dados.cor";
const HISTORY_MAX = 30;

const PRESETS: { label: string; hint: string; expr: string }[] = [
  { label: "d20", hint: "Teste", expr: "1d20" },
  { label: "2d6", hint: "Dano", expr: "2d6" },
  { label: "4d6kh3", hint: "Atributo", expr: "4d6kh3" },
  { label: "d%", hint: "Percentual", expr: "1d100" },
  { label: "3d6", hint: "Clássico", expr: "3d6" },
  { label: "8d6", hint: "Explosão", expr: "8d6" },
];

const EXAMPLES: [string, string][] = [
  ["2d6+3", "dois d6 somados, mais 3"],
  ["4d6kh3", "quatro d6, valem os 3 maiores"],
  ["2d20kl1", "dois d20, vale o menor"],
  ["d%", "um dado de 1 a 100"],
];

/** Hora da rolagem (só em handler de clique). */
const stamp = () => Date.now();

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Armazenamento bloqueado (aba anônima etc.): a bandeja funciona sem guardar.
  }
}

/** Face do dado que representa a rolagem no 3D: a maior presente. */
function mainSides(o: RollOutcome) {
  let best = 20;
  let found = false;
  for (const t of o.terms) {
    if (t.term.kind !== "dice") continue;
    if (!found || t.term.sides > best) best = t.term.sides;
    found = true;
  }
  return [4, 6, 8, 10, 12, 20, 100].includes(best) ? best : 20;
}

export default function DiceTray() {
  const [skin, setSkinState] = useState<PlaySystem>(() => {
    const s = readJson<string>(SKIN_KEY, "dnd");
    return (SYSTEM_ORDER as string[]).includes(s) ? (s as PlaySystem) : "dnd";
  });
  const [pool, setPool] = useState<Partial<Record<number, number>>>({ 20: 1 });
  const [mod, setMod] = useState(0);
  const [adv, setAdv] = useState<Advantage>("normal");
  const [expr, setExpr] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Entry[]>(() => readJson<Entry[]>(HISTORY_KEY, []));
  const [current, setCurrent] = useState<Entry | null>(null);
  const nextId = useRef(history.reduce((m, e) => Math.max(m, e.id), 0) + 1);

  useEffect(() => writeJson(HISTORY_KEY, history), [history]);

  const theme = PLAY_THEME[skin];
  const poolTerms = poolToTerms(pool, mod, adv);
  const poolCount = TRAY_SIDES.reduce((a, s) => a + (pool[s] ?? 0), 0);
  const singleD20 = (pool[20] ?? 0) === 1;

  function setSkin(s: PlaySystem) {
    setSkinState(s);
    writeJson(SKIN_KEY, s);
  }

  function addDie(sides: number, delta: number) {
    setPool((p) => {
      const n = Math.max(0, Math.min(20, (p[sides] ?? 0) + delta));
      const next = { ...p, [sides]: n };
      if (!n) delete next[sides];
      return next;
    });
    setExpr("");
    setError(null);
  }

  function doRoll(terms: Term[]) {
    const outcome = rollTerms(terms);
    const entry: Entry = { ...outcome, id: nextId.current++, at: stamp(), skin };
    setCurrent(entry);
    setHistory((h) => [entry, ...h].slice(0, HISTORY_MAX));
  }

  function rollNow() {
    if (expr.trim()) {
      try {
        const terms = parseDice(expr);
        setError(null);
        doRoll(terms);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Expressão inválida.");
      }
      return;
    }
    if (poolCount === 0) {
      setError("A bandeja está vazia. Toque em um dado para colocá-lo.");
      return;
    }
    setError(null);
    doRoll(poolTerms);
  }

  function rollExpr(text: string) {
    try {
      setExpr(text);
      setError(null);
      doRoll(parseDice(text));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Expressão inválida.");
    }
  }

  // O que o botão vai rolar agora: a expressão escrita, se houver, senão a bandeja.
  const usingExpr = expr.trim().length > 0;
  let activeTerms: Term[] | null = null;
  if (usingExpr) {
    try { activeTerms = parseDice(expr); } catch { activeTerms = null; }
  } else if (poolCount > 0) {
    activeTerms = poolTerms;
  }
  const label = activeTerms ? formatTerms(activeTerms) : usingExpr ? expr.trim() : "—";
  const sides = current ? mainSides(current) : 20;

  return (
    <div className="dt" style={systemVars(skin)}>
      <div className="dt-skins" role="group" aria-label="Cor dos dados">
        <span className="dt-skins__k">Cor dos dados</span>
        {SYSTEM_ORDER.map((s) => (
          <button
            key={s}
            type="button"
            className="dt-skin"
            aria-pressed={skin === s}
            aria-label={`Dados nas cores de ${SYSTEM_NAME[s]}`}
            title={SYSTEM_NAME[s]}
            style={{ "--sk": PLAY_THEME[s].accent, "--sk-l": PLAY_THEME[s].accentLight } as React.CSSProperties}
            onClick={() => setSkin(s)}
          />
        ))}
      </div>

      <div className="dt-grid">
        {/* ── Montagem ── */}
        <section className="dt-col" aria-label="Montar a jogada">
          <div className="dt-dice" role="group" aria-label="Dados da bandeja" data-off={usingExpr || undefined}>
            {TRAY_SIDES.map((s) => {
              const n = pool[s] ?? 0;
              const name = s === 100 ? "d%" : `d${s}`;
              return (
                <div key={s} className="dt-die" data-on={n > 0 || undefined}>
                  <button type="button" className="dt-die__add" onClick={() => addDie(s, 1)} aria-label={`Pôr um ${name} na bandeja`}>
                    <DieSvg sides={s} active={n > 0} size={44} accent={theme.accent} accentLight={theme.accentLight} accentDim={theme.accentDim} />
                    {n > 0 && <span className="dt-die__n">{n}</span>}
                  </button>
                  <button type="button" className="dt-die__minus" onClick={() => addDie(s, -1)} disabled={n === 0} aria-label={`Tirar um ${name} da bandeja`}>
                    <Minus size={14} aria-hidden />
                  </button>
                </div>
              );
            })}
          </div>

          {usingExpr && (
            <p className="dt-override">
              Vale o texto escrito abaixo.{" "}
              <button type="button" className="dt-link" onClick={() => { setExpr(""); setError(null); }}>Voltar à bandeja</button>
            </p>
          )}

          <div className="dt-line" data-off={usingExpr || undefined}>
            <span className="dt-line__k">Modificador</span>
            <div className="dt-step">
              <IconButton size="sm" label="Diminuir modificador" onClick={() => setMod((m) => Math.max(-50, m - 1))}><Minus /></IconButton>
              <output aria-live="polite">{mod > 0 ? `+${mod}` : mod}</output>
              <IconButton size="sm" label="Aumentar modificador" onClick={() => setMod((m) => Math.min(50, m + 1))}><Plus /></IconButton>
            </div>
          </div>

          <div className="dt-line" data-off={!singleD20 || usingExpr || undefined}>
            <span className="dt-line__k">
              d20 único
              <small>{!singleD20 ? "vale com exatamente um d20" : adv === "advantage" ? "rola 2, vale o maior" : adv === "disadvantage" ? "rola 2, vale o menor" : "rola 1"}</small>
            </span>
            {singleD20 && !usingExpr ? (
              <Segmented
                label="Vantagem ou desvantagem"
                value={adv}
                onChange={setAdv}
                options={[{ id: "normal", label: "Normal" }, { id: "advantage", label: "Vantagem" }, { id: "disadvantage", label: "Desvantagem" }]}
              />
            ) : (
              <Badge>indisponível</Badge>
            )}
          </div>

          <Field label="Ou escreva a jogada" htmlFor="dt-expr" hint={<ExamplesHint onPick={(code) => { setExpr(code); setError(null); }} />}>
            <Input
              id="dt-expr"
              value={expr}
              placeholder={poolCount ? formatTerms(poolTerms) : "2d6+1d8+3"}
              onChange={(e) => { setExpr(e.target.value); setError(null); }}
              onKeyDown={(e) => { if (e.key === "Enter") rollNow(); }}
              spellCheck={false}
              aria-invalid={error && usingExpr ? true : undefined}
            />
          </Field>

          {error && <p className="dt-error" role="alert"><TriangleAlert size={16} aria-hidden />{error}</p>}

          <p className="dt-will" data-empty={!activeTerms || undefined}>
            <span>Vai rolar</span>
            {activeTerms ? describeTerms(activeTerms) : usingExpr ? "texto inválido — confira a escrita" : "nada ainda"}
          </p>

          <div className="k-row">
            <Button variant="primary" size="lg" icon={<Dices aria-hidden />} onClick={rollNow} style={{ flex: 1 }}>
              Rolar {label}
            </Button>
            <Button variant="ghost" icon={<Eraser aria-hidden />} onClick={() => { setPool({}); setMod(0); setAdv("normal"); setExpr(""); setError(null); }}>
              Esvaziar
            </Button>
          </div>
        </section>

        {/* ── Resultado e histórico ── */}
        <section className="dt-col" aria-label="Resultado">
          <div className="dt-stage" aria-live="polite">
            <div className="dt-stage__die">
              <RollResultDie
                key={skin}
                sides={sides}
                size={160}
                roll={current ? { id: current.id, label: current.formula, dice: sides, total: current.total, isCrit: current.crit, isFumble: current.fumble } : null}
                color={theme.accent}
                edgeColor={theme.accentLight}
                emissive={theme.dieEmissive}
                resultColor={theme.dieResult}
                fallback={<DieSvg sides={sides} active size={160} accent={theme.accent} accentLight={theme.accentLight} accentDim={theme.accentDim} result={current?.total ?? null} />}
              />
            </div>
            {current ? (
              <div key={current.id} className="dt-result" style={{ "--reveal": `${TUMBLE_MS}ms` } as React.CSSProperties}>
                <p className="dt-result__k">{current.formula}</p>
                {(current.crit || current.fumble) && (
                  <Badge tone={current.crit ? "gold" : "bad"}>{current.crit ? "Crítico: 20 natural" : "Falha crítica: 1 natural"}</Badge>
                )}
                <Breakdown outcome={current} />
                <ul className="dt-explain">
                  {current.terms.map((t, i) => (
                    <li key={i}>
                      <span>{describeTerm(t.term)}</span>
                      <b>{explainRolled(t)}</b>
                    </li>
                  ))}
                  <li className="dt-explain__total">
                    <span>Total</span>
                    <b>{current.total}</b>
                  </li>
                </ul>
              </div>
            ) : (
              <p className="dt-stage__idle">Monte a jogada e role. O total aparece aqui, com a conta de cada dado.</p>
            )}
          </div>

          <div className="dt-presets" role="group" aria-label="Jogadas prontas">
            {PRESETS.map((p) => (
              <button key={p.expr} type="button" className="dt-preset" onClick={() => rollExpr(p.expr)}>
                <b>{p.label}</b>
                <span>{p.hint}</span>
              </button>
            ))}
          </div>

          <div className="dt-hist">
            <div className="k-row k-row--between">
              <h3 className="dt-hist__k">Últimas jogadas</h3>
              {history.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => { setHistory([]); setCurrent(null); }}>Apagar histórico</Button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="k-small">Nenhuma jogada ainda. O histórico fica guardado neste navegador.</p>
            ) : (
              <ol className="dt-hist__list">
                {history.map((h) => (
                  <li key={h.id}>
                    <button type="button" className="dt-hist__item" onClick={() => rollExpr(h.formula.replace(/ − /g, "-").replace(/ \+ /g, "+").replace(/d%/g, "d100"))} title="Rolar de novo">
                      <span className="dt-hist__total" data-crit={h.crit || undefined} data-fumble={h.fumble || undefined}>{h.total}</span>
                      <span className="dt-hist__text">
                        <b>{h.formula}</b>
                        <small>{diceText(h)} · {new Date(h.at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</small>
                      </span>
                      <RotateCcw size={16} aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function ExamplesHint({ onPick }: { onPick: (code: string) => void }) {
  return (
    <span className="dt-ex">
      Exemplos:{" "}
      {EXAMPLES.map(([code, text]) => (
        <button key={code} type="button" className="dt-ex__btn" title={text} onClick={() => onPick(code)}>
          <code>{code}</code>
        </button>
      ))}
    </span>
  );
}

function diceText(o: RollOutcome) {
  const vals = o.terms.flatMap((t) => t.dice.filter((d) => d.kept).map((d) => d.value));
  const shown = vals.slice(0, 8).join(", ");
  return vals.length > 8 ? `${shown}…` : shown;
}

function Breakdown({ outcome }: { outcome: RollOutcome }) {
  let i = 0;
  return (
    <div className="dt-break">
      {outcome.terms.map((t, ti) =>
        t.term.kind === "const" ? (
          <span key={ti} className="dt-chip dt-chip--mod">{t.subtotal > 0 ? `+${t.subtotal}` : t.subtotal}</span>
        ) : (
          t.dice.map((d, di) => (
            <span
              key={`${ti}-${di}`}
              className="dt-chip"
              data-max={(d.value === d.sides && d.kept) || undefined}
              data-min={(d.value === 1 && d.kept) || undefined}
              data-drop={!d.kept || undefined}
              style={{ "--i": i++ } as React.CSSProperties}
              title={`d${d.sides === 100 ? "%" : d.sides}`}
            >
              <small>d{d.sides === 100 ? "%" : d.sides}</small>
              {d.value}
            </span>
          ))
        ),
      )}
    </div>
  );
}
