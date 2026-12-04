"use client";

// Mesa 2D: cenas no topo, ferramentas à esquerda, tabuleiro no meio e o conteúdo
// da campanha à direita. Todo movimento é salvo sozinho.
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import Carregando from "@/components/ui/Carregando";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon, type IconName } from "@/components/ui/Icon";
import { systemVars } from "@/components/ui/systemTheme";
import type { SystemKey } from "@/lib/campaign/registry";
import { cleanBoard, COLORS, freeSpot, MAX_TOKENS, uniqueName, type MapBoard, type MapToken, type Point, type Terrain } from "@/lib/map/board";
import type { MapScene, MapTable } from "@/lib/map/service";
import { Board, type BoardHandle, type Tool } from "./Board";
import { Colors } from "./Colors";
import { KIND_COLOR, useContent } from "./content";
import { ContentPanel, type ContentTab } from "./ContentPanel";
import { MapDice } from "./MapDice";
import { ScenePanel } from "./ScenePanel";
import { TokenCard } from "./TokenCard";
import { callMaps, useAutosave } from "./useAutosave";
import "./map.css";

const TOOLS: { id: Tool; icon: IconName; label: string }[] = [
  { id: "move", icon: "cursor", label: "Mover" },
  { id: "draw", icon: "pencil", label: "Desenhar" },
  { id: "room", icon: "square", label: "Sala ou parede" },
  { id: "erase", icon: "eraser", label: "Apagar desenho" },
  { id: "measure", icon: "ruler", label: "Medir distância" },
];

const FIRST_TERRAIN: Record<SystemKey, Terrain> = {
  dnd: "masmorra", tormenta: "grama", cthulhu: "madeira", ordem: "asfalto", starwars: "metal", cyberpunk: "asfalto",
};
const SAVE_TEXT = { saved: "Salvo", saving: "Salvando…", error: "Não salvou" };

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
  const [dice, setDice] = useState(false);
  const [panel, setPanel] = useState<"content" | "scene" | null>("content");
  const [tab, setTab] = useState<ContentTab>("hero");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const entries = useContent(table, tab === "beast");
  const byRef = useMemo(() => new Map(entries.map((e) => [e.ref, e])), [entries]);
  const open = scene?.id === sceneId ? scene : null;
  const token = open?.board.tokens.find((t) => t.id === selected);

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

  // Na janela inteira: depois de arrastar uma peça, o foco pode estar em qualquer lugar.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if ((e.target as Element).closest?.("input, textarea, select")) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); }
    if (e.key === "Escape") setSelected(null);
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
    const near = at ?? board.current?.center() ?? { x: 0, y: 0 };
    const here = open.board.tokens.find((t) => t.ref === ref);
    // Cada personagem é um só: arrastar de novo traz a peça que já está na mesa.
    if (here && entry.kind === "hero") {
      const others = open.board.tokens.filter((t) => t !== here);
      const spot = freeSpot({ ...open.board, tokens: others }, { x: near.x - here.size / 2, y: near.y - here.size / 2 }, here.size);
      if (at) change({ ...open.board, tokens: [...others, { ...here, ...spot }] });
      setSelected(here.id);
      return;
    }
    if (open.board.tokens.length >= MAX_TOKENS) { setError(`A cena já tem ${MAX_TOKENS} peças.`); return; }
    const added: MapToken = {
      id: crypto.randomUUID(), kind: entry.kind, ref, size,
      name: uniqueName(open.board, entry.name), detail: entry.detail.slice(0, 200),
      ...freeSpot(open.board, { x: near.x - size / 2, y: near.y - size / 2 }, size),
      color: KIND_COLOR[entry.kind], hp: entry.hp ?? null, hpMax: entry.hpMax ?? null,
    };
    change({ ...open.board, tokens: [...open.board.tokens, added] });
    setSelected(added.id);
    setTool("move");
  }

  const edit = (id: string, data: Partial<MapToken>) =>
    // Uma peça que cresce na borda volta para dentro do mapa.
    open && change(cleanBoard({ ...open.board, tokens: open.board.tokens.map((t) => (t.id === id ? { ...t, ...data } : t)) }));

  function duplicate(t: MapToken) {
    if (!open || open.board.tokens.length >= MAX_TOKENS) return;
    const copy = { ...t, id: crypto.randomUUID(), name: uniqueName(open.board, t.name), ...freeSpot(open.board, t, t.size) };
    change({ ...open.board, tokens: [...open.board.tokens, copy] });
    setSelected(copy.id);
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
    if (!confirm(`Excluir a cena "${gone.name}"? Não dá para desfazer.`)) return;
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

  return (
    <main id="conteudo" className="mapa" style={table.system ? systemVars(table.system) : undefined}>
      <h1 className="sr-only">Mapa de {table.name}</h1>

      <div className="mapa-bar">
        <nav className="mapa-scenes" aria-label="Cenas">
          {scenes.map((s) => (
            <button key={s.id} type="button" aria-current={s.id === sceneId || undefined} onClick={() => show(s.id)}>{s.name}</button>
          ))}
          {scenes.length > 0 && <button type="button" className="mapa-scenes__add" disabled={busy} onClick={addScene}><Icon name="plus" size={16} />Cena</button>}
        </nav>
        {open && (
          <>
            {status === "error"
              ? <Button variant="danger" size="sm" onClick={flush}>Não salvou. Tentar de novo</Button>
              : <span className="mapa-status" role="status">{SAVE_TEXT[status]}</span>}
            <button type="button" className="mapa-icon mapa-bar__panel" aria-pressed={panel !== null} aria-label="Painel lateral" title="Painel lateral" onClick={() => setPanel(panel ? null : "content")}><Icon name="panel" size={20} /></button>
          </>
        )}
      </div>

      {error && (
        <div className="ui-alert mapa-error" role="alert">
          <span>{error}</span>
          <button type="button" className="mapa-icon" aria-label="Fechar aviso" onClick={() => setError("")}><Icon name="close" size={16} /></button>
        </div>
      )}

      {!sceneId ? (
        <div className="mapa-center">
          <EmptyState
            icon="map" title="Monte a primeira cena" text="Uma taverna, uma masmorra, uma rua. Depois é só arrastar os personagens para o mapa."
            action={<Button icon="plus" loading={busy} onClick={addScene}>Criar cena</Button>}
          />
        </div>
      ) : !open ? (
        <div className="mapa-center">{!error && <Carregando texto="Abrindo a cena…" />}</div>
      ) : (
        <div className="mapa-body" data-panel={panel !== null || undefined}>
          <div className="mapa-stage">
            <Board
              key={open.id} ref={board} board={open.board} image={open.image} entries={byRef} meters={table.system === "cyberpunk" ? 2 : 1.5}
              tool={tool} color={color} selected={selected} onSelect={setSelected} onChange={change} onDropEntry={place}
            />

            <div className="mapa-tools" role="toolbar" aria-label="Ferramentas" aria-orientation="vertical">
              {TOOLS.map((t) => (
                <button key={t.id} type="button" className="mapa-icon" aria-pressed={tool === t.id} aria-label={t.label} title={t.label} onClick={() => setTool(t.id)}><Icon name={t.icon} size={20} /></button>
              ))}
              <hr />
              <button type="button" className="mapa-icon" aria-label="Desfazer" title="Desfazer (Ctrl+Z)" disabled={past.length === 0} onClick={undo}><Icon name="undo" size={20} /></button>
              <button type="button" className="mapa-icon" aria-pressed={dice} aria-label="Dados" title="Dados" onClick={() => setDice(!dice)}><Icon name="dice" size={20} /></button>
            </div>
            {(tool === "draw" || tool === "room") && <div className="mapa-ink"><Colors value={color} onChange={setColor} /></div>}
            {dice && <MapDice />}

            {token && (
              <TokenCard
                key={token.id} token={token} entry={byRef.get(token.ref)}
                onEdit={(data) => edit(token.id, data)} onDuplicate={() => duplicate(token)} onClose={() => setSelected(null)}
                onRemove={() => change({ ...open.board, tokens: open.board.tokens.filter((t) => t.id !== token.id) })}
              />
            )}
            {open.board.tokens.length === 0 && <p className="mapa-tip">Arraste um personagem do painel para o mapa</p>}
          </div>

          {panel && (
            <aside className="mapa-panel" aria-label="Painel">
              <div className="mapa-switch">
                <button type="button" aria-pressed={panel === "content"} onClick={() => setPanel("content")}>Conteúdo</button>
                <button type="button" aria-pressed={panel === "scene"} onClick={() => setPanel("scene")}>Cena</button>
              </div>
              {panel === "content" ? (
                <ContentPanel
                  entries={entries} hasCampaign={table.system !== null} tab={tab} onTab={setTab}
                  placed={new Set(open.board.tokens.map((t) => t.ref))} onPlace={(ref) => place(ref)}
                />
              ) : (
                <ScenePanel
                  scene={open} onBoard={(b) => change(cleanBoard(b))} onRename={(name) => rename(open, name)}
                  onImage={(image) => setImage(open, image)} onDelete={() => removeScene(open)}
                />
              )}
            </aside>
          )}
        </div>
      )}
    </main>
  );
}
