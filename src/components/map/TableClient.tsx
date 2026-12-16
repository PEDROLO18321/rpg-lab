"use client";

// Mapa tático: cenas em abas no topo, o tabuleiro com a barra de ferramentas
// flutuando embaixo e, ao lado, a gaveta com peças, ajustes da cena e a peça
// escolhida. Todo movimento é salvo sozinho.
import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BrickWall, Circle, Dices, Eraser, Map as MapIcon, MousePointer2, PaintBucket, PaintRoller, PanelRight, Pencil, Plus, Ruler, Square, Undo2, X } from "lucide-react";
import { Badge, Button, Chip, Empty, Note, Skeleton, Tabs } from "@/components/kit";
import { systemVars } from "@/components/ui/systemTheme";
import type { SystemKey } from "@/lib/campaign/registry";
import {
  cleanBoard, COLORS, freeSpot, inside, MAX_TOKENS, TERRAINS, uniqueName, WALL_STYLES,
  type MapBoard, type MapToken, type Point, type Terrain, type WallStyle,
} from "@/lib/map/board";
import { angleOf, turnTo } from "@/lib/map/objects";
import type { MapScene, MapTable } from "@/lib/map/service";
import { Board, type BoardHandle, type Brush, type Tool } from "./Board";
import { Colors } from "./Colors";
import { KIND_COLOR, useContent } from "./content";
import { ContentPanel, type ContentTab } from "./ContentPanel";
import { MapDice } from "./MapDice";
import { ObjectCard } from "./ObjectCard";
import { ScenePanel } from "./ScenePanel";
import { TokenCard } from "./TokenCard";
import { callMaps, useAutosave } from "./useAutosave";
import "./map.css";

const TOOLS: { id: Tool; icon: ReactNode; label: string }[] = [
  { id: "move", icon: <MousePointer2 aria-hidden />, label: "Mover e selecionar" },
  { id: "floor", icon: <PaintRoller aria-hidden />, label: "Piso" },
  { id: "wall", icon: <BrickWall aria-hidden />, label: "Parede" },
  { id: "square", icon: <Square aria-hidden />, label: "Quadrado" },
  { id: "circle", icon: <Circle aria-hidden />, label: "Círculo" },
  { id: "draw", icon: <Pencil aria-hidden />, label: "Desenho livre" },
  { id: "erase", icon: <Eraser aria-hidden />, label: "Borracha" },
  { id: "measure", icon: <Ruler aria-hidden />, label: "Régua" },
];

const FIRST_TERRAIN: Record<SystemKey, Terrain> = {
  dnd: "masmorra", dnd5: "masmorra", tormenta: "grama", cthulhu: "madeira", ordem: "asfalto", starwars: "metal", cyberpunk: "asfalto",
};
const SAVE_TEXT = { saved: "Tudo salvo", saving: "Salvando…", error: "Não salvou" };

export function TableClient({ table }: { table: MapTable }) {
  const router = useRouter();
  const board = useRef<BoardHandle>(null);
  const { status, queue, flush } = useAutosave();
  const [scenes, setScenes] = useState(table.scenes);
  const [sceneId, setSceneId] = useState(table.current);
  const [scene, setScene] = useState<MapScene | null>(null);
  const [past, setPast] = useState<MapBoard[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [tool, setTool] = useState<Tool>("move");
  const [color, setColor] = useState<string>(COLORS[5]);
  const [filled, setFilled] = useState(true);
  const [brush, setBrush] = useState<Brush>({ terrain: "grama", wall: "pedra", walled: false });
  const [dice, setDice] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [side, setSide] = useState<"content" | "scene" | "piece">("content");
  const [tab, setTab] = useState<ContentTab>("hero");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const entries = useContent(table, tab === "beast");
  const byRef = useMemo(() => new Map(entries.map((e) => [e.ref, e])), [entries]);
  const open = scene?.id === sceneId ? scene : null;
  const token = open?.board.tokens.find((t) => t.id === selected);
  // A aba "Peça" só existe com uma peça escolhida; sem ela, a gaveta volta às peças.
  const view = side === "piece" && !token ? "content" : side;

  function select(id: string | null) {
    setSelected(id);
    if (id) { setSide("piece"); setPanelOpen(true); }
  }

  useEffect(() => {
    if (!sceneId) return;
    let alive = true;
    flush()
      .then(() => callMaps<{ scene: MapScene }>(`/${sceneId}`, "GET"))
      .then((data) => { if (alive) { setScene(data.scene); setPast([]); } })
      .catch((e: Error) => { if (alive) setError(e.message); });
    return () => { alive = false; };
  }, [sceneId, flush]);

  function change(next: MapBoard) {
    if (!open) return;
    setPast([...past.slice(-39), open.board]);
    setScene((s) => s && { ...s, board: next });
    queue(open.id, next);
  }

  function undo() {
    const last = past[past.length - 1];
    if (!open || !last) return;
    setPast(past.slice(0, -1));
    setScene((s) => s && { ...s, board: last });
    queue(open.id, last);
  }

  const edit = (id: string, data: Partial<MapToken>) =>
    // Uma peça que cresce na borda volta para dentro do mapa.
    open && change(cleanBoard({ ...open.board, tokens: open.board.tokens.map((t) => (t.id === id ? { ...t, ...data } : t)) }));

  // Na janela inteira: depois de arrastar uma peça, o foco pode estar em qualquer lugar.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if ((e.target as Element).closest?.("input, textarea, select")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    if (e.key === "Escape") setSelected(null);
    if (e.key.toLowerCase() === "r" && !e.ctrlKey && !e.metaKey && token?.kind === "object") edit(token.id, turnTo(token, angleOf(token) + 90));
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  // ── Peças ──────────────────────────────────────────────────────────────────

  function place(ref: string, at?: Point) {
    const entry = byRef.get(ref);
    if (!open || !entry) return;
    const size = entry.size ?? 1;
    const h = entry.h ?? size;
    const object = entry.kind === "object";
    const near = at ?? board.current?.center() ?? { x: 0, y: 0 };
    const here = open.board.tokens.find((t) => t.ref === ref);
    // Cada personagem é um só: arrastar de novo traz a peça que já está na mesa.
    if (here && entry.kind === "hero") {
      const others = open.board.tokens.filter((t) => t !== here);
      const spot = freeSpot({ ...open.board, tokens: others }, { x: near.x - here.size / 2, y: near.y - here.size / 2 }, here.size);
      if (at) change({ ...open.board, tokens: [...others, { ...here, ...spot }] });
      select(here.id);
      return;
    }
    if (open.board.tokens.length >= MAX_TOKENS) { setError(`Esta cena já chegou ao limite de ${MAX_TOKENS} peças. Tire alguma para colocar outra.`); return; }
    const corner = { x: near.x - size / 2, y: near.y - h / 2 };
    // Objeto e peça não disputam lugar: o herói anda no tapete e o baú fica em cima dele.
    const sameLayer = { ...open.board, tokens: open.board.tokens.filter((t) => (t.kind === "object") === object) };
    const added: MapToken = {
      id: crypto.randomUUID(), kind: entry.kind, ref, size, h, turn: 0, tilt: 0,
      name: object ? entry.name : uniqueName(open.board, entry.name), detail: entry.detail.slice(0, 200),
      ...(object && at ? inside(corner, size, open.board, h) : freeSpot(sameLayer, corner, size, h)),
      color: KIND_COLOR[entry.kind], hp: entry.hp ?? null, hpMax: entry.hpMax ?? null,
    };
    change({ ...open.board, tokens: [...open.board.tokens, added] });
    // Cenário se monta em sequência: a gaveta continua na lista de objetos.
    if (object) setSelected(added.id);
    else select(added.id);
    setTool("move");
  }

  function duplicate(t: MapToken) {
    if (!open || open.board.tokens.length >= MAX_TOKENS) return;
    const object = t.kind === "object";
    const sameLayer = { ...open.board, tokens: open.board.tokens.filter((x) => (x.kind === "object") === object) };
    const copy = { ...t, id: crypto.randomUUID(), name: object ? t.name : uniqueName(open.board, t.name), ...freeSpot(sameLayer, t, t.size, t.h) };
    change({ ...open.board, tokens: [...open.board.tokens, copy] });
    select(copy.id);
  }

  // ── Cenas ──────────────────────────────────────────────────────────────────

  function show(id: string | null) {
    setSceneId(id);
    setSelected(null);
    setError("");
  }

  async function addScene() {
    setBusy(true);
    try {
      const { scene: made } = await callMaps<{ scene: MapScene }>("", "POST", {
        table: table.id, name: `Cena ${scenes.length + 1}`,
        board: { terrain: table.system ? FIRST_TERRAIN[table.system] : "masmorra" },
      });
      setScenes([...scenes, { id: made.id, name: made.name }]);
      show(made.id);
      router.refresh(); // a lista de mesas guarda quantas cenas existem
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function removeScene(gone: MapScene) {
    if (!confirm(`Excluir a cena "${gone.name}" com todas as peças e desenhos? Isso não pode ser desfeito.`)) return;
    try {
      await flush();
      await callMaps(`/${gone.id}`, "DELETE");
      const rest = scenes.filter((s) => s.id !== gone.id);
      setScenes(rest);
      show(rest[0]?.id ?? null);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function rename(target: MapScene, name: string) {
    setScene((s) => s && { ...s, name });
    setScenes(scenes.map((s) => (s.id === target.id ? { ...s, name } : s)));
    await callMaps(`/${target.id}`, "PATCH", { name }).catch((e: Error) => setError(e.message));
  }

  async function setImage(target: MapScene, image: string | null) {
    await callMaps(`/${target.id}`, "PATCH", { image });
    setScene((s) => (s?.id === target.id ? { ...s, image } : s));
  }

  const sceneTabs = scenes.map((s) => ({ id: s.id, label: s.name }));
  const panelTabs = [
    { id: "content" as const, label: "Peças" },
    { id: "scene" as const, label: "Cena" },
    ...(token ? [{ id: "piece" as const, label: "Peça" }] : []),
  ];

  return (
    <div className="mt" style={table.system ? systemVars(table.system) : undefined}>
      <div className="mt-bar">
        <div className="mt-scenes">
          {scenes.length > 0 && <Tabs label="Cenas da mesa" items={sceneTabs} value={sceneId ?? scenes[0].id} onChange={show} />}
          {scenes.length > 0 && <Button size="sm" icon={<Plus />} disabled={busy} onClick={addScene}>Nova cena</Button>}
        </div>
        {open && (
          <div className="mt-bar__end">
            {status === "error"
              ? <Button variant="danger" size="sm" onClick={flush}>Falhou ao salvar. Tentar de novo</Button>
              : <span role="status"><Badge tone={status === "saved" ? "good" : "neutral"}>{SAVE_TEXT[status]}</Badge></span>}
            <Button size="sm" aria-pressed={panelOpen} icon={<PanelRight />} onClick={() => setPanelOpen(!panelOpen)}>{panelOpen ? "Esconder gaveta" : "Mostrar gaveta"}</Button>
          </div>
        )}
      </div>

      {error && (
        <div className="k-row" style={{ alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}><Note tone="bad">{error}</Note></div>
          <Button size="sm" variant="ghost" icon={<X />} onClick={() => setError("")}>Dispensar</Button>
        </div>
      )}

      {!sceneId ? (
        <div className="mt-center">
          <Empty
            icon={<MapIcon />} title="Sua mesa ainda está vazia"
            action={<Button variant="primary" icon={<Plus />} disabled={busy} onClick={addScene}>Criar a primeira cena</Button>}
          >
            Uma taverna, uma masmorra, uma estrada. Crie a cena e arraste os personagens para dentro dela.
          </Empty>
        </div>
      ) : !open ? (
        <div className="mt-center">{!error && <Skeleton h={320} w="100%" />}</div>
      ) : (
        <div className="mt-work" data-closed={!panelOpen || undefined}>
          <div className="mt-stage">
            <Board
              key={open.id} ref={board} board={open.board} image={open.image} entries={byRef} meters={table.system === "cyberpunk" ? 2 : 1.5}
              tool={tool} color={color} filled={filled} brush={brush} selected={selected} onSelect={select} onChange={change} onDropEntry={place}
            />

            {dice && <MapDice />}
            {open.board.tokens.length === 0 && tool === "move" && <p className="mt-tip">Arraste uma peça da gaveta até aqui, ou toque nela para colocar no centro.</p>}

            {["floor", "wall", "draw", "square", "circle"].includes(tool) && (
              <div className="mt-float mt-options" role="group" aria-label="Opções da ferramenta">
                {tool === "floor" && (
                  <>
                    <div className="mt-swatches">
                      {(Object.keys(TERRAINS) as Terrain[]).map((id) => (
                        <button
                          key={id} type="button" aria-pressed={brush.terrain === id} aria-label={TERRAINS[id]} title={TERRAINS[id]}
                          style={{ backgroundImage: `url(/mapa/${id}.webp)` }} onClick={() => setBrush({ ...brush, terrain: id })}
                        />
                      ))}
                    </div>
                    <Chip on={brush.walled} onClick={() => setBrush({ ...brush, walled: !brush.walled })}><BrickWall aria-hidden />Com parede em volta</Chip>
                  </>
                )}
                {tool === "wall" && (Object.keys(WALL_STYLES) as WallStyle[]).map((id) => (
                  <Chip key={id} on={brush.wall === id} onClick={() => setBrush({ ...brush, wall: id })}>{WALL_STYLES[id]}</Chip>
                ))}
                {tool !== "floor" && tool !== "wall" && <Colors value={color} onChange={setColor} />}
                {(tool === "square" || tool === "circle") && <Chip on={filled} onClick={() => setFilled(!filled)}><PaintBucket aria-hidden />Preenchido</Chip>}
              </div>
            )}

            <div className="mt-float mt-dock" role="toolbar" aria-label="Ferramentas do mapa">
              {TOOLS.map((t) => (
                <button key={t.id} type="button" className="mt-tool" aria-pressed={tool === t.id} aria-label={t.label} title={t.label} onClick={() => setTool(t.id)}>{t.icon}</button>
              ))}
              <hr />
              <button type="button" className="mt-tool" aria-label="Desfazer" title="Desfazer (Ctrl+Z)" disabled={past.length === 0} onClick={undo}><Undo2 aria-hidden /></button>
              <button type="button" className="mt-tool" aria-pressed={dice} aria-label="Bandeja de dados" title="Bandeja de dados" onClick={() => setDice(!dice)}><Dices aria-hidden /></button>
            </div>
          </div>

          {panelOpen && (
            <aside className="mt-side" aria-label="Gaveta da mesa">
              <Tabs label="Gaveta" items={panelTabs} value={view} onChange={setSide} />
              <div className="mt-side__body">
                {view === "content" && (
                  <ContentPanel
                    entries={entries} hasCampaign={table.system !== null} tab={tab} onTab={setTab}
                    placed={new Set(open.board.tokens.map((t) => t.ref))} onPlace={(ref) => place(ref)}
                  />
                )}
                {view === "scene" && (
                  <ScenePanel
                    scene={open} onBoard={(b) => change(cleanBoard(b))} onRename={(name) => rename(open, name)}
                    onImage={(image) => setImage(open, image)} onDelete={() => removeScene(open)}
                  />
                )}
                {view === "piece" && token?.kind === "object" && (
                  <ObjectCard
                    token={token} onEdit={(data) => edit(token.id, data)} onDuplicate={() => duplicate(token)}
                    onClose={() => { setSelected(null); setSide("content"); }}
                    onRemove={() => change({ ...open.board, tokens: open.board.tokens.filter((t) => t.id !== token.id) })}
                  />
                )}
                {view === "piece" && token && token.kind !== "object" && (
                  <TokenCard
                    key={token.id} token={token} entry={byRef.get(token.ref)}
                    onEdit={(data) => edit(token.id, data)} onDuplicate={() => duplicate(token)}
                    onClose={() => { setSelected(null); setSide("content"); }}
                    onRemove={() => change({ ...open.board, tokens: open.board.tokens.filter((t) => t.id !== token.id) })}
                  />
                )}
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
