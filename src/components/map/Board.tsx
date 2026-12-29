"use client";

// O tabuleiro: câmera (arrastar, roda e pinça), peças, desenhos e régua. Só
// desenha e traduz gestos; quem guarda e salva é a TableClient.
import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { Maximize, Minus, Plus, RotateCw } from "lucide-react";
import {
  addWalls, around, circleArea, clamp, distanceLabel, inside, MAX_POINTS, squareArea, wallAreas,
  type Area, type MapBoard, type MapFloor, type MapShape, type MapToken, type Point, type Terrain, type WallStyle,
} from "@/lib/map/board";
import { angleOf, artSides, objectId, OBJECTS, turnTo, type MapObject } from "@/lib/map/objects";
import type { Presence } from "@/lib/map/sync";
import type { Entry } from "./content";
import type { MyPresence } from "./useAutosave";
import { Face } from "./Face";
import { ObjectArt } from "./objectArt";
import { Walls } from "./wallArt";

/** Lado do quadrado, em pixels, com zoom de 100%. */
const CELL = 64;
export const DRAG_TYPE = "application/x-rpglab-mapa";

export type Tool = "move" | "floor" | "wall" | "square" | "circle" | "draw" | "erase" | "measure";
/** Material das ferramentas Piso e Parede. */
export interface Brush { terrain: Terrain; wall: WallStyle; /** Piso novo já nasce cercado. */ walled: boolean }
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
  /** Quadrados e círculos novos saem pintados por dentro. */
  filled: boolean;
  brush: Brush;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onChange: (board: MapBoard) => void;
  onDropEntry: (ref: string, at: Point) => void;
  /** Quem mais está na cena: cursor, gesto e peça na mão. */
  others: Presence[];
  /** Jogador de cada personagem: ref → nome. */
  players: Record<string, string>;
  /** Peça da vez na iniciativa. */
  turn: string | null;
  colorOf: (userId: string) => string;
  /** Esta pessoa pode arrastar a peça? */
  canMove: (token: MapToken) => boolean;
  /** Pode apagar peças pelo teclado. */
  editable: boolean;
  onPresence: (p: Partial<MyPresence>) => void;
}

type Gesture =
  | { type: "pan"; from: Point; camera: Camera; moved: boolean }
  | { type: "pinch"; gap: number; middle: Point; camera: Camera }
  | { type: "token"; token: MapToken; from: Point; start: Point; moved: boolean }
  | { type: "spin"; token: MapToken }
  | { type: "draw" | "floor" | "wall" | "square" | "circle" | "measure"; start: Point }
  | { type: "erase" };

/** O que aparece enquanto o dedo ou o mouse ainda está abaixado. */
interface Live {
  token?: Point & { id: string };
  spin?: { id: string; angle: number };
  points?: number[];
  shape?: Omit<MapShape, "id">;
  floor?: Area;
  walls?: Area[];
  ruler?: [Point, Point];
}

const zoomAt = (c: Camera, at: Point, zoom: number): Camera => {
  const next = clamp(zoom, 0.15, 3);
  return { zoom: next, x: at.x - ((at.x - c.x) * next) / c.zoom, y: at.y - ((at.y - c.y) * next) / c.zoom };
};

function fitCamera(el: HTMLElement, cols: number, rows: number): Camera {
  // As ferramentas e suas opções flutuam embaixo: o mapa se enquadra acima delas.
  const w = el.clientWidth;
  const h = el.clientHeight - 112;
  const zoom = clamp(Math.min((w - 16) / (cols * CELL), (h - 24) / (rows * CELL)), 0.15, 1.5);
  return { zoom, x: (w - cols * CELL * zoom) / 2, y: (h - rows * CELL * zoom) / 2 };
}

/** A textura acompanha a grade do mapa, e não a área: dois pisos iguais emendam. */
const Floor = ({ floor: { x, y, w, h, terrain }, id }: { floor: Omit<MapFloor, "id">; id?: string }) => (
  <div
    className="mt-floor" data-erase={id}
    style={{
      left: x * CELL, top: y * CELL, width: w * CELL, height: h * CELL,
      backgroundImage: `url(/mapa/${terrain}.webp)`, backgroundPosition: `${-x * CELL}px ${-y * CELL}px`,
    }}
  />
);

/** Giro do desenho; a sombra desvira, para a luz continuar vindo do mesmo lado. */
function spun(angle: number) {
  const a = (angle * Math.PI) / 180;
  return {
    transform: `translate(-50%, -50%) rotate(${angle}deg)`,
    "--sx": `${2 * Math.cos(a) + 5 * Math.sin(a)}px`, "--sy": `${5 * Math.cos(a) - 2 * Math.sin(a)}px`,
  } as CSSProperties;
}

function Shape({ shape: s, id }: { shape: Omit<MapShape, "id">; id?: string }) {
  const paint = { "data-erase": id, fill: s.filled ? s.color : "none", stroke: s.color };
  return s.kind === "circle"
    ? <ellipse cx={s.x + s.w / 2} cy={s.y + s.h / 2} rx={s.w / 2} ry={s.h / 2} {...paint} />
    : <rect x={s.x} y={s.y} width={s.w} height={s.h} {...paint} />;
}

export function Board({
  ref, board, image, entries, meters, tool, color, filled, brush, selected, onSelect, onChange, onDropEntry,
  others, players, turn, colorOf, canMove, editable, onPresence,
}: Props) {
  const view = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const [camera, setCamera] = useState<Camera | null>(null);
  const [live, setLive] = useState<Live>({});
  const { cols, rows } = board;
  /** Piso não se cerca com portas. */
  const solidWall = brush.wall === "porta" ? "pedra" : brush.wall;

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
    onChange({ ...board, tokens: board.tokens.map((t) => (t.id === token.id ? { ...t, ...inside(to, t.size, board, t.h) } : t)) });

  /** A borracha apaga o cenário inteiro; personagens e marcadores, não. */
  function eraseAt(e: PointerEvent) {
    const id = document.elementsFromPoint(e.clientX, e.clientY).map((el) => el.getAttribute("data-erase")).find(Boolean);
    const keep = (x: { id: string }) => x.id !== id;
    if (!id) return;
    onChange({
      ...board, strokes: board.strokes.filter(keep), shapes: board.shapes.filter(keep), tokens: board.tokens.filter(keep),
      floors: board.floors.filter(keep), walls: board.walls.filter(keep),
    });
  }

  function areaLive(kind: "floor" | "wall" | "square" | "circle", from: Point, to: Point): Live {
    if (kind === "wall") return { walls: wallAreas(from, to, board, brush.wall === "porta") };
    if (kind !== "floor") return shapeLive(kind, from, to);
    const floor = squareArea(from, to, board);
    return { floor, ...(brush.walled && { walls: around(floor) }) };
  }

  const shapeLive = (kind: MapShape["kind"], from: Point, to: Point): Live => {
    const area = (kind === "circle" ? circleArea : squareArea)(from, to, board);
    const middle = { x: area.x + area.w / 2, y: area.y + area.h / 2 };
    return {
      shape: { kind, color, filled, ...area },
      // O raio aparece medido: é o que se confere numa área de magia.
      ...(kind === "circle" && { ruler: [middle, { x: area.x + area.w, y: middle.y }] }),
    };
  };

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

    if (token && tool === "move" && canMove(token) && (e.target as Element).closest("[data-spin]")) {
      gesture.current = { type: "spin", token };
      onPresence({ action: "spin", tokenId: token.id });
    } else if (e.button === 1 || (tool === "move" && !token)) {
      gesture.current = { type: "pan", from: at, camera, moved: e.button === 1 };
    } else if (tool === "move" && token) {
      onSelect(token.id);
      // Peça de outro jogador: dá para ver o cartão, não para arrastar.
      gesture.current = canMove(token)
        ? { type: "token", token, from: at, start: square, moved: false }
        : { type: "pan", from: at, camera, moved: true };
    } else if (tool === "erase") {
      gesture.current = { type: "erase" };
      onPresence({ action: "erase" });
      eraseAt(e);
    } else if (tool !== "move") {
      gesture.current = { type: tool, start: square };
      onPresence({ action: tool });
      setLive(tool === "draw" ? { points: [square.x, square.y] } : tool === "measure" ? {} : areaLive(tool, square, square));
    }
  }

  /** O cursor vai junto na próxima volta da sincronia, mesmo sem gesto. */
  function onHover(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" || gesture.current) onPresence(toSquare(local(e)));
    onPointerMove(e);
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
        const middle = (p: Point) => ({ x: p.x + token.size / 2, y: p.y + token.h / 2 });
        const to = { x: token.x + square.x - g.start.x, y: token.y + square.y - g.start.y };
        onPresence({ action: "move", tokenId: token.id, drag: inside(to, token.size, board, token.h) });
        setLive({
          token: { id: token.id, ...to },
          ...(token.kind !== "object" && { ruler: [middle(token), middle(inside(to, token.size, board))] }),
        });
      }
    } else if (g.type === "erase") {
      eraseAt(e);
    } else if (g.type === "measure") {
      setLive({ ruler: [g.start, square] });
    } else if (g.type === "spin") {
      const { id, x, y, size, h } = g.token;
      const angle = (Math.atan2(square.y - y - h / 2, square.x - x - size / 2) * 180) / Math.PI + 90;
      setLive({ spin: { id, angle: (Math.round(angle / 15) * 15 + 360) % 360 } });
    } else if (g.type !== "draw") {
      setLive(areaLive(g.type, g.start, square));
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
    onPresence({ action: "", drag: null });
    if (!g || e.type === "pointercancel") { setLive({}); return; }

    if (g.type === "measure") return; // a medida fica até a próxima
    if (g.type === "pan" && !g.moved) onSelect(null);
    if (g.type === "token" && g.moved && live.token) moveToken(g.token, live.token);
    if (g.type === "spin" && live.spin) {
      const spin = turnTo(g.token, live.spin.angle);
      onChange({ ...board, tokens: board.tokens.map((t) => (t.id === g.token.id ? { ...t, ...spin, ...inside(spin, spin.size, board, spin.h) } : t)) });
    }
    if (g.type === "draw" && live.points && live.points.length >= 4) {
      const points = live.points.map((n) => Math.round(n * 100) / 100);
      onChange({ ...board, strokes: [...board.strokes, { id: crypto.randomUUID(), color, points }] });
    }
    if ((g.type === "square" || g.type === "circle") && live.shape) {
      onChange({ ...board, shapes: [...board.shapes, { id: crypto.randomUUID(), ...live.shape }] });
    }
    if (g.type === "floor" && live.floor) {
      const next = { ...board, floors: [...board.floors, { id: crypto.randomUUID(), terrain: brush.terrain, ...live.floor }] };
      onChange(brush.walled ? addWalls(next, around(live.floor), solidWall) : next);
    }
    if (g.type === "wall" && live.walls) onChange(addWalls(board, live.walls, brush.wall));
    setLive({});
  }

  function onTokenKey(e: KeyboardEvent, token: MapToken) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step && canMove(token)) moveToken(token, { x: token.x + step[0], y: token.y + step[1] });
    else if ((e.key === "Delete" || e.key === "Backspace") && editable) {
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
  const ruler = tool === "measure" || live.token || live.shape ? live.ruler : undefined;
  // Peça na mão de outra pessoa: mostra onde ela está agora e de quem é a mão.
  const held = new Map(others.filter((p) => p.tokenId && p.action).map((p) => [p.tokenId!, p]));
  const hand = (t: MapToken) => {
    const p = held.get(t.id);
    return p ? { "data-held": p.name, style: { "--who": colorOf(p.userId) } as CSSProperties } : {};
  };

  return (
    <div className="mt-board">
      <div
        ref={view} className="mt-view" data-tool={tool}
        onPointerDown={onPointerDown} onPointerMove={onHover} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
        onPointerLeave={() => { if (!gesture.current) onPresence({ x: null, y: null }); }}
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
          <div className="mt-floors">
            {board.floors.map((x) => <Floor key={x.id} id={x.id} floor={x} />)}
            {live.floor && <Floor floor={{ ...live.floor, terrain: brush.terrain }} />}
          </div>
          {/* Embaixo da grade, para os quadrados pintados continuarem contáveis. */}
          <svg className="mt-strokes mt-shapes" viewBox={`0 0 ${cols} ${rows}`} aria-hidden>
            {board.shapes.map((s) => <Shape key={s.id} id={s.id} shape={s} />)}
            {live.shape && <Shape shape={live.shape} />}
          </svg>
          {board.grid && <div className="mt-world__grid" aria-hidden />}
          <Walls walls={board.walls} live={(live.walls ?? []).map((a) => ({ ...a, style: live.floor ? solidWall : brush.wall }))} cols={cols} rows={rows} />

          <svg className="mt-strokes" viewBox={`0 0 ${cols} ${rows}`} aria-hidden>
            {board.strokes.map((s) => (
              <polyline key={s.id} data-erase={s.id} points={s.points.join(" ")} stroke={s.color} />
            ))}
            {live.points && <polyline points={live.points.join(" ")} stroke={color} />}
          </svg>

          {board.tokens.map((t) => {
            const entry = entries.get(t.ref);
            const remote = held.get(t.id)?.drag;
            const at = live.token?.id === t.id ? live.token : remote ? { ...t, ...remote } : t;
            const mark = hand(t);
            const object = t.kind === "object" ? objectId(t.ref) : null;
            if (object) {
              const { w, h } = artSides(t);
              return (
                <div
                  key={t.id} role="button" tabIndex={0} data-token={t.id} data-erase={t.id} data-flat={(OBJECTS[object] as MapObject).flat}
                  aria-pressed={selected === t.id} aria-label={t.name} className="mt-object" onKeyDown={(e) => onTokenKey(e, t)}
                  data-held={mark["data-held"]} style={{ ...mark.style, left: at.x * CELL, top: at.y * CELL, width: t.size * CELL, height: t.h * CELL }}
                >
                  <span style={{ width: w * CELL, height: h * CELL, ...spun(live.spin?.id === t.id ? live.spin.angle : angleOf(t)) }}>
                    <ObjectArt id={object} w={w} h={h} />
                    {selected === t.id && tool === "move" && canMove(t) && <i data-spin title="Arraste para girar"><RotateCw aria-hidden /></i>}
                  </span>
                  {live.spin?.id === t.id && <output className="mt-object__angle">{live.spin.angle}°</output>}
                  {mark["data-held"] && <span className="mt-hand">{mark["data-held"]}</span>}
                </div>
              );
            }
            // Ficha vinculada manda a vida ao vivo; as outras peças têm a própria.
            const { hp, hpMax } = t.kind === "hero" && entry?.hpMax ? entry : t;
            const down = !!hpMax && (hp ?? 0) <= 0;
            const player = players[t.ref];
            return (
              <div
                key={t.id} role="button" tabIndex={0} data-token={t.id} data-kind={t.kind} data-down={down || undefined}
                data-turn={turn === t.id || undefined} data-held={mark["data-held"]}
                aria-pressed={selected === t.id} aria-label={`${t.name}${player ? `, de ${player}` : ""}${hpMax ? `, ${hp} de ${hpMax} de vida` : ""}${turn === t.id ? ", na vez" : ""}`}
                className="mt-token" onKeyDown={(e) => onTokenKey(e, t)}
                style={{ ...mark.style, left: at.x * CELL, top: at.y * CELL, width: t.size * CELL, height: t.size * CELL, "--token": t.color, "--size": t.size } as CSSProperties}
              >
                <span className="mt-token__face"><Face name={t.name} portrait={entry?.portrait} icon={entry?.icon} /></span>
                {!!hpMax && <span className="mt-token__life"><i style={{ width: `${clamp(((hp ?? 0) / hpMax) * 100, 0, 100)}%` }} /></span>}
                <span className="mt-token__name">{t.name}{player && <small>{player}</small>}</span>
                {mark["data-held"] && <span className="mt-hand">{mark["data-held"]}</span>}
              </div>
            );
          })}

          {others.map((p) => p.x !== null && p.y !== null && (
            <div key={p.userId} className="mt-cursor" style={{ left: p.x * CELL, top: p.y * CELL, "--who": colorOf(p.userId) } as CSSProperties} aria-hidden>
              <svg viewBox="0 0 16 16"><path d="M1 1l5.5 13 1.8-5.2L13.5 7z" /></svg>
              <span>{p.name}</span>
            </div>
          ))}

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
