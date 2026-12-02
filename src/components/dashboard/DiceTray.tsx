"use client";

import { useEffect, useRef, useState } from "react";
import { DieSvg } from "@/components/dice/DieSvg";
import { RollResultDie } from "@/components/three/DiceRollFx";
import { TUMBLE_MS } from "@/components/three/diceConstants";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { Icon } from "@/components/ui/Icon";
import {
  TRAY_SIDES, describeTerm, describeTerms, explainRolled, formatTerms, parseDice, poolToTerms, rollTerms,
  type RollOutcome, type Term,
} from "@/lib/dice/expression";
import "./dice-tray.css";

// Mesa de dados livre do painel: monta a bandeja clicando nos dados (ou escreve
// a expressão), rola com o mesmo dado 3D das fichas e guarda o histórico neste
// navegador. Carregada só no cliente (o histórico vem do localStorage).

type Advantage = "normal" | "advantage" | "disadvantage";
interface Entry extends RollOutcome { id: number; at: number; skin: PlaySystem }

const HISTORY_KEY = "rpglab.mesa-dados.historico";
const SKIN_KEY = "rpglab.mesa-dados.cor";
const HISTORY_MAX = 30;

const PRESETS: { label: string; hint: string; expr: string }[] = [
  { label: "d20", hint: "Teste comum", expr: "1d20" },
  { label: "2d6", hint: "Dano de arma", expr: "2d6" },
  { label: "4d6kh3", hint: "Gerar atributo", expr: "4d6kh3" },
  { label: "d%", hint: "Percentual", expr: "1d100" },
  { label: "3d6", hint: "Clássico", expr: "3d6" },
  { label: "8d6", hint: "Bola de fogo", expr: "8d6" },
];

const EXAMPLES: [string, string][] = [
  ["2d6+3", "dois d6 somados, mais 3"],
  ["4d6kh3", "quatro d6, fica com os 3 maiores"],
  ["2d20kl1", "dois d20, vale o menor (desvantagem)"],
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
    // Armazenamento bloqueado (aba anônima etc.): a mesa funciona sem guardar.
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
      setError("Coloque ao menos um dado na bandeja.");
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
    <section className="dt" style={systemVars(skin)} aria-labelledby="dt-title">
      <header className="dt-head">
        <div>
          <span className="dt-kicker">Mesa de dados</span>
          <h2 id="dt-title" className="dt-title">Role à <em>vontade</em></h2>
          <p className="dt-lead">Escolha os dados na bandeja (ou escreva a rolagem), confira em &quot;Vai rolar&quot; e role. O resultado mostra de onde veio cada ponto. O histórico fica salvo neste navegador.</p>
        </div>
        <div className="dt-skins" role="group" aria-label="Cor dos dados">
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
      </header>

      <div className="dt-grid">
        {/* ── Bandeja ── */}
        <div className="dt-panel dt-tray">
          <div className="dt-stepk"><span>1</span>Escolha os dados <small>clique para pôr, − para tirar</small></div>
          {usingExpr && (
            <p className="dt-override">
              Está valendo a rolagem escrita abaixo.{" "}
              <button type="button" className="dt-link" onClick={() => { setExpr(""); setError(null); }}>Usar a bandeja</button>
            </p>
          )}
          <div className="dt-dice" role="group" aria-label="Adicionar dados" data-off={usingExpr || undefined}>
            {TRAY_SIDES.map((s) => {
              const n = pool[s] ?? 0;
              return (
                <div key={s} className="dt-die" data-on={n > 0 || undefined}>
                  <button
                    type="button"
                    className="dt-die__add"
                    onClick={() => addDie(s, 1)}
                    aria-label={`Adicionar ${s === 100 ? "d%" : `d${s}`}`}
                  >
                    <DieSvg sides={s} active={n > 0} size={46} accent={theme.accent} accentLight={theme.accentLight} accentDim={theme.accentDim} />
                    {n > 0 && <span className="dt-die__n">{n}</span>}
                  </button>
                  <button
                    type="button"
                    className="dt-die__minus"
                    onClick={() => addDie(s, -1)}
                    disabled={n === 0}
                    aria-label={`Tirar ${s === 100 ? "d%" : `d${s}`}`}
                  >
                    −
                  </button>
                </div>
              );
            })}
          </div>

          <div className="dt-stepk"><span>2</span>Ajuste <small>modificador e regra do d20</small></div>
          <div className="dt-row" data-off={usingExpr || undefined}>
            <span className="dt-row__k">Modificador <small>somado no fim</small></span>
            <div className="dt-step">
              <button type="button" onClick={() => setMod((m) => Math.max(-50, m - 1))} aria-label="Diminuir modificador">−</button>
              <output aria-live="polite">{mod > 0 ? `+${mod}` : mod}</output>
              <button type="button" onClick={() => setMod((m) => Math.min(50, m + 1))} aria-label="Aumentar modificador">+</button>
            </div>
          </div>

          <div className="dt-row" data-off={!singleD20 || usingExpr || undefined} title={singleD20 ? undefined : "Vale quando há exatamente um d20 na bandeja"}>
            <span className="dt-row__k">Um d20 <small>{!singleD20 ? "vale com exatamente 1 d20" : adv === "advantage" ? "rola 2 d20, vale o maior" : adv === "disadvantage" ? "rola 2 d20, vale o menor" : "rola 1 d20"}</small></span>
            <div className="dt-seg" role="group" aria-label="Vantagem">
              {(["normal", "advantage", "disadvantage"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  className="dt-seg__btn"
                  aria-pressed={adv === a}
                  disabled={!singleD20}
                  onClick={() => setAdv(a)}
                >
                  {a === "normal" ? "Normal" : a === "advantage" ? "Vantagem" : "Desvantagem"}
                </button>
              ))}
            </div>
          </div>

          <label className="dt-expr">
            <span className="dt-row__k">Ou escreva a rolagem</span>
            <input
              className="ui-input"
              value={expr}
              placeholder={poolCount ? formatTerms(poolTerms) : "2d6+1d8+3"}
              onChange={(e) => { setExpr(e.target.value); setError(null); }}
              onKeyDown={(e) => { if (e.key === "Enter") rollNow(); }}
              aria-describedby="dt-expr-help"
              spellCheck={false}
            />
          </label>
          <details id="dt-expr-help" className="dt-help">
            <summary>Como escrever</summary>
            <ul>
              {EXAMPLES.map(([code, text]) => (
                <li key={code}>
                  <button type="button" className="dt-ex" onClick={() => { setExpr(code); setError(null); }}><code>{code}</code></button>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </details>
          {error && <p className="dt-error" role="alert"><Icon name="alert" size={16} />{error}</p>}

          <div className="dt-will">
            <div className="dt-stepk"><span>3</span>Vai rolar <small>{usingExpr ? "rolagem escrita" : "da bandeja"}</small></div>
            <p className="dt-will__text" data-empty={!activeTerms || undefined}>
              {activeTerms ? describeTerms(activeTerms) : usingExpr ? "rolagem escrita inválida — confira o texto" : "nenhum dado ainda"}
            </p>
          </div>

          <div className="dt-actions">
            <button type="button" className="dt-roll" onClick={rollNow}>
              <Icon name="dice" size={20} />
              Rolar <span>{label}</span>
            </button>
            <button type="button" className="dt-clear" onClick={() => { setPool({}); setMod(0); setAdv("normal"); setExpr(""); setError(null); }}>
              Limpar
            </button>
          </div>
        </div>

        {/* ── Mesa ── */}
        <div className="dt-panel dt-stage" aria-live="polite">
          <div className="dt-stage__die">
            <RollResultDie
              key={skin}
              sides={sides}
              size={176}
              roll={current ? { id: current.id, label: current.formula, dice: sides, total: current.total, isCrit: current.crit, isFumble: current.fumble } : null}
              color={theme.accent}
              edgeColor={theme.accentLight}
              emissive={theme.dieEmissive}
              resultColor={theme.dieResult}
              fallback={<DieSvg sides={sides} active size={176} accent={theme.accent} accentLight={theme.accentLight} accentDim={theme.accentDim} result={current?.total ?? null} />}
            />
          </div>
          {current ? (
            <div key={current.id} className="dt-result" style={{ "--reveal": `${TUMBLE_MS}ms` } as React.CSSProperties}>
              <p className="dt-result__k">Resultado de <code>{current.formula}</code></p>
              {(current.crit || current.fumble) && (
                <p className="dt-result__flag" data-crit={current.crit || undefined} data-fumble={current.fumble || undefined}>
                  {current.crit ? "Crítico! 20 natural" : "Falha crítica: 1 natural"}
                </p>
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
            <p className="dt-stage__idle">Escolha os dados e clique em Rolar. Aqui aparece o total e de onde ele veio, dado por dado.</p>
          )}
          <p className="dt-presets__k">Atalhos · rolam na hora</p>
          <div className="dt-presets" role="group" aria-label="Atalhos">
            {PRESETS.map((p) => (
              <button key={p.expr} type="button" className="dt-preset" onClick={() => rollExpr(p.expr)}>
                <b>{p.label}</b>
                <span>{p.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Histórico ── */}
        <div className="dt-panel dt-hist">
          <div className="dt-hist__head">
            <p className="dt-label">Histórico</p>
            {history.length > 0 && (
              <button type="button" className="dt-link" onClick={() => { setHistory([]); setCurrent(null); }}>
                Limpar
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="dt-hist__empty">Nenhuma rolagem ainda.</p>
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
                    <Icon name="reset" size={16} />
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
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
