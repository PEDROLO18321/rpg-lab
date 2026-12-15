"use client";

// O tabuleiro: câmera (arrastar, roda e pinça), peças, desenhos e régua. Só
// desenha e traduz gestos; quem guarda e salva é a TableClient.
import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { Maximize, Minus, Plus } from "lucide-react";
import { clamp, distanceLabel, inside, MAX_POINTS, type MapBoard, type MapToken, type Point } from "@/lib/map/board";
import type { Entry } from "./content";
import { Face } from "./Face";

/** Lado do quadrado, em pixels, com zoom de 100%. */
const CELL = 64;
export const DRAG_TYPE = "application/x-rpglab-mapa";

export type Tool = "move" | "draw" | "room" | "erase" | "measure";
export interface BoardHandle { center: () => Point }

interface Camera extends Point { zoom: number }

interface Props {
  ref: Ref<BoardHandle>;
  board: MapBoard;
  image: string | null;
  entries: Map<string, Entry>;
  /** Metros por quadrado. */
  meters: number;
  tool: Tool;
  color: string;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onChange: (board: MapBoard) => void;
  onDropEntry: (ref: string, at: Point) => void;
}

type Gesture =
  | { type: "pan"; from: Point; camera: Camera; moved: boolean }
  | { type: "pinch"; gap: number; middle: Point; camera: Camera }
  | { type: "token"; token: MapToken; from: Point; start: Point; moved: boolean }
  | { type: "draw" | "room" | "measure"; start: Point }
  | { type: "erase" };

/** O que aparece enquanto o dedo ou o mouse ainda está abaixado. */
interface Live { token?: Point & { id: string }; points?: number[]; ruler?: [Point, Point] }

const zoomAt = (c: Camera, at: Point, zoom: number): Camera => {
  const next = clamp(zoom, 0.15, 3);
  return { zoom: next, x: at.x - ((at.x - c.x) * next) / c.zoom, y: at.y - ((at.y - c.y) * next) / c.zoom };
};

function fitCamera(el: HTMLElement, cols: number, rows: number): Camera {
  // A barra de ferramentas flutua embaixo: o mapa se enquadra acima dela.
  const w = el.clientWidth;
  const h = el.clientHeight - 64;
  const zoom = clamp(Math.min((w - 16) / (cols * CELL), (h - 24) / (rows * CELL)), 0.15, 1.5);
  return { zoom, x: (w - cols * CELL * zoom) / 2, y: (h - rows * CELL * zoom) / 2 };
}

/** Sala: retângulo preso às linhas da grade. Sem altura ou largura, vira uma parede. */
function roomPoints(a: Point, b: Point) {
  const [x1, y1, x2, y2] = [a.x, a.y, b.x, b.y].map(Math.round);
  return x1 === x2 || y1 === y2 ? [x1, y1, x2, y2] : [x1, y1, x2, y1, x2, y2, x1, y2, x1, y1];
}

export function Board({ ref, board, image, entries, meters, tool, color, selected, onSelect, onChange, onDropEntry }: Props) {
  const view = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const [camera, setCamera] = useState<Camera | null>(null);
  const [live, setLive] = useState<Live>({});
  const { cols, rows } = board;

  // Enquadra ao abrir e quando o mapa muda de tamanho.
  useEffect(() => {
    const el = view.current!;
    const observer = new ResizeObserver(() => { observer.disconnect(); setCamera(fitCamera(el, cols, rows)); });
    observer.observe(el);
    return () => observer.disconnect();
  }, [cols, rows]);

  // Precisa de `passive: false` para a página não rolar junto.
  useEffect(() => {
    const el = view.current!;
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const box = el.getBoundingClientRect();
      const at = { x: e.clientX - box.left, y: e.clientY - box.top };
      setCamera((c) => c && zoomAt(c, at, c.zoom * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0016)));
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useImperativeHandle(ref, () => ({
    center: () => {
      const el = view.current;
      if (!el || !camera) return { x: cols / 2, y: rows / 2 };
      return { x: (el.clientWidth / 2 - camera.x) / (CELL * camera.zoom), y: (el.clientHeight / 2 - camera.y) / (CELL * camera.zoom) };
    },
  }), [camera, cols, rows]);

  const local = (e: { clientX: number; clientY: number }): Point => {
    const box = view.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const toSquare = (p: Point): Point => {
    const c = camera ?? { x: 0, y: 0, zoom: 1 };
    return { x: (p.x - c.x) / (CELL * c.zoom), y: (p.y - c.y) / (CELL * c.zoom) };
  };
  const zoomBy = (factor: number) => {
    const el = view.current!;
    setCamera((c) => c && zoomAt(c, { x: el.clientWidth / 2, y: el.clientHeight / 2 }, c.zoom * factor));
  };
  const moveToken = (token: MapToken, to: Point) =>
    onChange({ ...board, tokens: board.tokens.map((t) => (t.id === token.id ? { ...t, ...inside(to, t.size, board) } : t)) });

  function eraseAt(e: PointerEvent) {
    const id = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.getAttribute("data-stroke")).find(Boolean);
    if (id) onChange({ ...board, strokes: board.strokes.filter((s) => s.id !== id) });
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!camera || e.button === 2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const at = local(e);
    pointers.current.set(e.pointerId, at);

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { type: "pinch", gap: Math.hypot(a.x - b.x, a.y - b.y), middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, camera };
      setLive({});
      return;
    }
    if (pointers.current.size > 2) return;

    const square = toSquare(at);
    const id = (e.target as Element).closest("[data-token]")?.getAttribute("data-token");
    const token = board.tokens.find((t) => t.id === id);

    if (e.button === 1 || (tool === "move" && !token)) {
      gesture.current = { type: "pan", from: at, camera, moved: e.button === 1 };
    } else if (tool === "move" && token) {
      onSelect(token.id);
      gesture.current = { type: "token", token, from: at, start: square, moved: false };
    } else if (tool === "erase") {
      gesture.current = { type: "erase" };
      eraseAt(e);
    } else if (tool !== "move") {
      gesture.current = { type: tool, start: square };
      setLive(tool === "draw" ? { points: [square.x, square.y] } : {});
    }
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || !pointers.current.has(e.pointerId)) return;
    const at = local(e);
    pointers.current.set(e.pointerId, at);
    const square = toSquare(at);

    if (g.type === "pinch") {
      const [a, b] = [...pointers.current.values()];
      if (!b) return;
      const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const next = zoomAt(g.camera, g.middle, g.camera.zoom * (Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, g.gap)));
      setCamera({ ...next, x: next.x + middle.x - g.middle.x, y: next.y + middle.y - g.middle.y });
    } else if (g.type === "pan" || g.type === "token") {
      g.moved ||= Math.hypot(at.x - g.from.x, at.y - g.from.y) > 4;
      if (!g.moved) return;
      if (g.type === "pan") {
        setCamera({ ...g.camera, x: g.camera.x + at.x - g.from.x, y: g.camera.y + at.y - g.from.y });
      } else {
        const { token } = g;
        const half = token.size / 2;
        const to = { x: token.x + square.x - g.start.x, y: token.y + square.y - g.start.y };
        const target = inside(to, token.size, board);
        setLive({ token: { id: token.id, ...to }, ruler: [{ x: token.x + half, y: token.y + half }, { x: target.x + half, y: target.y + half }] });
      }
    } else if (g.type === "erase") {
      eraseAt(e);
    } else if (g.type === "measure") {
      setLive({ ruler: [g.start, square] });
    } else if (g.type === "room") {
      setLive({ points: roomPoints(g.start, square) });
    } else {
      setLive((l) => {
        const p = l.points ?? [];
        const near = Math.hypot(square.x - p[p.length - 2], square.y - p[p.length - 1]) < 0.08;
        return near || p.length >= MAX_POINTS ? l : { points: [...p, square.x, square.y] };
      });
    }
  }

  function onPointerEnd(e: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(e.pointerId)) return;
    const g = gesture.current;
    gesture.current = null;
    if (!g || e.type === "pointercancel") { setLive({}); return; }

    if (g.type === "measure") return; // a medida fica até a próxima
    if (g.type === "pan" && !g.moved) onSelect(null);
    if (g.type === "token" && g.moved && live.token) moveToken(g.token, live.token);
    if ((g.type === "draw" || g.type === "room") && live.points && live.points.length >= 4) {
      const points = live.points.map((n) => Math.round(n * 100) / 100);
      onChange({ ...board, strokes: [...board.strokes, { id: crypto.randomUUID(), color, points }] });
    }
    setLive({});
  }

  function onTokenKey(e: KeyboardEvent, token: MapToken) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) moveToken(token, { x: token.x + step[0], y: token.y + step[1] });
    else if (e.key === "Delete" || e.key === "Backspace") {
      onChange({ ...board, tokens: board.tokens.filter((t) => t.id !== token.id) });
    } else if (e.key === "Enter" || e.key === " ") onSelect(token.id);
    else return;
    e.preventDefault();
  }

  function onDrop(e: DragEvent) {
    const entry = e.dataTransfer.getData(DRAG_TYPE);
    if (!entry) return;
    e.preventDefault();
    onDropEntry(entry, toSquare(local(e)));
  }

  const zoom = camera?.zoom ?? 1;
  const ruler = tool === "measure" || live.token ? live.ruler : undefined;

  return (
    <div className="mt-board">
      <div
        ref={view} className="mt-view" data-tool={tool}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
        onDragOver={(e) => { if (e.dataTransfer.types.includes(DRAG_TYPE)) e.preventDefault(); }} onDrop={onDrop}
      >
        <div
          className="mt-world" hidden={!camera}
          style={{
            width: cols * CELL, height: rows * CELL,
            transform: `translate(${camera?.x ?? 0}px, ${camera?.y ?? 0}px) scale(${zoom})`,
            backgroundImage: `url(/mapa/${board.terrain}.webp)`,
            // Textos crescem quando o mapa está longe, para continuar legíveis.
            "--label": clamp(1 / zoom, 0.8, 2.4),
          } as CSSProperties}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- mapa enviado, em data-URL */}
          {image && <img className="mt-world__image" src={image} alt="" draggable={false} />}
          {board.grid && <div className="mt-world__grid" aria-hidden />}

          <svg className="mt-strokes" viewBox={`0 0 ${cols} ${rows}`} aria-hidden>
            {board.strokes.map((s) => (
              <polyline key={s.id} data-stroke={s.id} points={s.points.join(" ")} stroke={s.color} />
            ))}
            {live.points && <polyline points={live.points.join(" ")} stroke={color} />}
          </svg>

          {board.tokens.map((t) => {
            const entry = entries.get(t.ref);
            const at = live.token?.id === t.id ? live.token : t;
            // Ficha vinculada manda a vida ao vivo; as outras peças têm a própria.
            const { hp, hpMax } = t.kind === "hero" && entry?.hpMax ? entry : t;
            const down = !!hpMax && (hp ?? 0) <= 0;
            return (
              <div
                key={t.id} role="button" tabIndex={0} data-token={t.id} data-kind={t.kind} data-down={down || undefined}
                aria-pressed={selected === t.id} aria-label={`${t.name}${hpMax ? `, ${hp} de ${hpMax} de vida` : ""}`}
                className="mt-token" onKeyDown={(e) => onTokenKey(e, t)}
                style={{ left: at.x * CELL, top: at.y * CELL, width: t.size * CELL, height: t.size * CELL, "--token": t.color, "--size": t.size } as CSSProperties}
              >
                <span className="mt-token__face"><Face name={t.name} portrait={entry?.portrait} icon={entry?.icon} /></span>
                {!!hpMax && <span className="mt-token__life"><i style={{ width: `${clamp(((hp ?? 0) / hpMax) * 100, 0, 100)}%` }} /></span>}
                <span className="mt-token__name">{t.name}</span>
              </div>
            );
          })}

          {ruler && (
            <>
              <svg className="mt-strokes mt-ruler" viewBox={`0 0 ${cols} ${rows}`} aria-hidden>
                <line x1={ruler[0].x} y1={ruler[0].y} x2={ruler[1].x} y2={ruler[1].y} />
              </svg>
              <output className="mt-ruler__label" style={{ left: ruler[1].x * CELL, top: ruler[1].y * CELL }}>
                {distanceLabel(ruler[0], ruler[1], meters)}
              </output>
            </>
          )}
        </div>
      </div>

      <div className="mt-float mt-zoom" role="group" aria-label="Zoom">
        <button type="button" className="mt-tool mt-tool--sm" aria-label="Afastar" title="Afastar" onClick={() => zoomBy(1 / 1.25)}><Minus aria-hidden /></button>
        <output aria-label="Zoom atual">{Math.round(zoom * 100)}%</output>
        <button type="button" className="mt-tool mt-tool--sm" aria-label="Aproximar" title="Aproximar" onClick={() => zoomBy(1.25)}><Plus aria-hidden /></button>
        <button type="button" className="mt-tool mt-tool--sm" aria-label="Enquadrar o mapa" title="Enquadrar o mapa" onClick={() => setCamera(fitCamera(view.current!, cols, rows))}><Maximize aria-hidden /></button>
      </div>
    </div>
  );
}
