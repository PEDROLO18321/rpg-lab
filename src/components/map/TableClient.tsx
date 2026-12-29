"use client";

// Mapa tático: cenas em abas no topo, o tabuleiro com a barra de ferramentas
// flutuando embaixo e, ao lado, a gaveta com peças, ajustes da cena, iniciativa
// e a peça escolhida. Todo movimento é salvo sozinho e sincronizado com quem
// mais estiver na mesa pelo link (dono, quem edita e quem só vê).
import { useEffect, useEffectEvent, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BrickWall, Circle, Dices, Eraser, Map as MapIcon, MessageCircle, MousePointer2, PaintBucket, PaintRoller, PanelRight, Pencil, Plus, Ruler, Square, Undo2, X } from "lucide-react";
import { Badge, Button, Chip, Empty, Note, Skeleton, Tabs } from "@/components/kit";
import type { ShareScope } from "@/lib/map/share";
import type { Presence } from "@/lib/map/sync";
import { systemVars } from "@/components/ui/systemTheme";
import type { SystemKey } from "@/lib/campaign/registry";
import {
  cleanBoard, COLORS, freeSpot, inside, MAX_TOKENS, TERRAINS, uniqueName, WALL_STYLES,
  type MapBoard, type MapToken, type Point, type Terrain, type WallStyle,
} from "@/lib/map/board";
import { angleOf, turnTo } from "@/lib/map/objects";
import type { MapScene, MapTable } from "@/lib/map/service";
import { colorOf } from "@/components/chat/people";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { useChat } from "@/components/chat/useChat";
import { PersonButton } from "@/components/friends/PersonButton";
import { Board, type BoardHandle, type Brush, type Tool } from "./Board";
import { Colors } from "./Colors";
import { KIND_COLOR, useContent } from "./content";
import { ContentPanel, type ContentTab } from "./ContentPanel";
import { InitiativePanel } from "./InitiativePanel";
import { MapDice } from "./MapDice";
import { ObjectCard } from "./ObjectCard";
import { ScenePanel } from "./ScenePanel";
import { ShareMapButton } from "./ShareMapButton";
import { TokenCard } from "./TokenCard";
import { callMaps, useSceneSync, type MyPresence } from "./useAutosave";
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

const DOING: Record<string, string> = {
  move: "movendo", spin: "girando", select: "com a peça", draw: "desenhando", floor: "pintando o piso", wall: "erguendo paredes",
  square: "marcando uma área", circle: "marcando uma área de efeito", erase: "apagando", measure: "medindo distância",
};

/** "movendo Kael", "desenhando", ou nada quando a pessoa só está olhando. */
function doing(p: Presence, board: MapBoard | null): string {
  const verb = DOING[p.action];
  if (!verb) return "";
  const token = p.tokenId ? board?.tokens.find((t) => t.id === p.tokenId)?.name : null;
  if (p.action === "select") return token ? `olhando ${token}` : "";
  return token && ["move", "spin"].includes(p.action) ? `${verb} ${token}` : verb;
}

/** Quem entrou pelo link: o que pode fazer e de quem é a mesa. */
export interface Guest { role: "edit" | "view"; token: string; scope: ShareScope; ownerName: string }

type Side = "content" | "scene" | "initiative" | "chat" | "piece";

export function TableClient({ table, guest }: { table: MapTable; guest?: Guest }) {
  const router = useRouter();
  const board = useRef<BoardHandle>(null);
  const owner = !guest;
  const editable = !guest || guest.role === "edit";
  const [scenes, setScenes] = useState(table.scenes);
  const [sceneId, setSceneId] = useState(table.current);
  const [follow, setFollow] = useState(true);
  const sync = useSceneSync(sceneId, guest?.token ?? null);
  const { status, presence, players, mine, setScene, flush } = sync;
  const scene = sync.scene;
  const [selected, setSelected] = useState<string | null>(null);
  const picked = useRef<string | null>(null);
  const [tool, setTool] = useState<Tool>("move");
  const [color, setColor] = useState<string>(COLORS[5]);
  const [filled, setFilled] = useState(true);
  const [brush, setBrush] = useState<Brush>({ terrain: "grama", wall: "pedra", walled: false });
  const [dice, setDice] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [side, setSide] = useState<Side>(editable ? "content" : "initiative");
  const [tab, setTab] = useState<ContentTab>("hero");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const entries = useContent(table, tab === "beast", !owner);
  const byRef = useMemo(() => new Map(entries.map((e) => [e.ref, e])), [entries]);
  const open = scene?.id === sceneId ? scene : null;
  const token = open?.board.tokens.find((t) => t.id === selected);
  const canMove = (t: MapToken) => editable || mine.includes(t.ref);

  // Link da mesa inteira: as cenas vêm da sincronia, e quem entrou segue a cena do dono.
  const list = guest?.scope === "table" && sync.table ? sync.table.scenes : scenes;
  const ownerScene = sync.table?.ownerScene ?? null;
  const [seenOwner, setSeenOwner] = useState(ownerScene);
  if (ownerScene !== seenOwner) {
    setSeenOwner(ownerScene);
    if (follow && ownerScene && ownerScene !== sceneId) jump(ownerScene);
  }
  // A cena aberta foi apagada pelo dono: vai para a primeira que sobrou.
  if (guest && sync.table && sceneId && !list.some((s) => s.id === sceneId)) jump(list[0]?.id ?? null);

  const tabs: Side[] = [...(editable ? ["content" as const] : []), ...(owner ? ["scene" as const] : []), "initiative", "chat", ...(token && editable ? ["piece" as const] : [])];
  // A aba "Peça" só existe com uma peça escolhida; sem ela, a gaveta volta à primeira.
  const view = tabs.includes(side) ? side : tabs[0];

  const share = guest?.token ?? null;
  const chatCtx = useMemo(() => ({ scene: sceneId, share }), [sceneId, share]);
  const chat = useChat(chatCtx, panelOpen && view === "chat");
  // Trocou de cena com o chat geral aberto: passa para o chat da cena nova.
  const [chatScene, setChatScene] = useState(sceneId);
  if (chatScene !== sceneId) {
    setChatScene(sceneId);
    if (chat.open?.startsWith("scene:")) chat.setOpen(sceneId ? `scene:${sceneId}` : null);
  }

  function select(id: string | null) {
    setSelected(id);
    picked.current = id;
    sync.point({ action: id ? "select" : "", tokenId: id });
    if (id && editable) { setSide("piece"); setPanelOpen(true); }
  }

  /** O gesto que termina volta a mostrar a peça escolhida, se houver. */
  const point = (p: Partial<MyPresence>) =>
    sync.point(p.action === "" ? { ...p, action: picked.current ? "select" : "", tokenId: picked.current } : p);

  const change = (next: MapBoard) => { if (open) sync.change(next); };
  const undo = sync.undo;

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
    if (!editable) return;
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

  function jump(id: string | null) {
    setSceneId(id);
    setSelected(null);
    setError("");
  }

  function show(id: string | null) {
    jump(id);
    picked.current = null;
  }

  /** Escolher outra cena à mão para de seguir o dono. */
  function choose(id: string) {
    if (guest && id !== ownerScene) setFollow(false);
    show(id);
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

  const sceneTabs = list.map((s) => ({ id: s.id, label: s.name }));
  const TAB_LABEL: Record<Side, string> = { content: "Peças", scene: "Cena", initiative: "Iniciativa", chat: "Chat", piece: "Peça" };
  const panelTabs = tabs.map((id) => ({ id, label: TAB_LABEL[id], ...(id === "chat" && chat.unread > 0 && { count: chat.unread }) }));
  const tools = editable ? TOOLS : TOOLS.filter((t) => t.id === "move" || t.id === "measure");
  const turnName = open?.board.initiative.turn ? open.board.tokens.find((t) => t.id === open.board.initiative.turn)?.name : null;

  return (
    <div className="mt" style={table.system ? systemVars(table.system) : undefined}>
      <div className="mt-bar">
        <div className="mt-scenes">
          {list.length > (guest ? 1 : 0) && <Tabs label="Cenas da mesa" items={sceneTabs} value={sceneId ?? list[0].id} onChange={choose} />}
          {owner && scenes.length > 0 && <Button size="sm" icon={<Plus />} disabled={busy} onClick={addScene}>Nova cena</Button>}
          {guest?.scope === "table" && list.length > 1 && (
            <Chip on={follow} onClick={() => { setFollow(!follow); if (!follow && ownerScene) show(ownerScene); }}>Seguir o mestre</Chip>
          )}
        </div>
        {open && (
          <div className="mt-bar__end">
            {status === "error"
              ? <Button variant="danger" size="sm" onClick={sync.retry}>Falhou ao salvar. Tentar de novo</Button>
              : <span role="status"><Badge tone={status === "saved" ? "good" : "neutral"}>{SAVE_TEXT[status]}</Badge></span>}
            {owner && <ShareMapButton table={table.id} scene={{ id: open.id, name: open.name }} />}
            <Button size="sm" aria-pressed={panelOpen} icon={<PanelRight />} onClick={() => setPanelOpen(!panelOpen)}>{panelOpen ? "Esconder gaveta" : "Mostrar gaveta"}</Button>
            {!panelOpen && chat.unread > 0 && (
              <Button size="sm" variant="primary" icon={<MessageCircle />} onClick={() => { setSide("chat"); setPanelOpen(true); }}>{chat.unread} no chat</Button>
            )}
          </div>
        )}
      </div>

      {open && (guest || presence.length > 0) && (
        <div className="mt-people" aria-live="polite" aria-label="Quem está na mesa">
          {guest && <span className="k-small">Mesa de {guest.ownerName} · {guest.role === "edit" ? "você pode editar" : "você pode ver e mover o seu personagem"}</span>}
          <span className="mt-person" style={{ "--who": "var(--accent)" } as CSSProperties}><i>Eu</i>Você</span>
          {presence.map((p) => {
            const what = doing(p, open.board);
            return (
              <span key={p.userId} className="mt-person" data-busy={what || undefined} style={{ "--who": colorOf(p.userId) } as CSSProperties}>
                <i aria-hidden>{p.name.slice(0, 1).toUpperCase()}</i>
                <PersonButton id={p.userId} name={p.name} />{p.owner && <small>mestre</small>}{what && <small>· {what}</small>}
              </span>
            );
          })}
          {turnName && <Badge tone="accent">Vez de {turnName}</Badge>}
        </div>
      )}

      {(error || sync.error) && (
        <div className="k-row" style={{ alignItems: "flex-start" }}>
          <div style={{ flex: 1 }}><Note tone="bad">{error || sync.error}</Note></div>
          <Button size="sm" variant="ghost" icon={<X />} onClick={() => setError("")}>Dispensar</Button>
        </div>
      )}

      {!sceneId ? (
        <div className="mt-center">
          {guest ? (
            <Empty icon={<MapIcon />} title="Nenhuma cena por aqui ainda">
              {guest.ownerName} ainda não criou uma cena nesta mesa. Recarregue a página quando a cena estiver pronta.
            </Empty>
          ) : (
            <Empty
              icon={<MapIcon />} title="Sua mesa ainda está vazia"
              action={<Button variant="primary" icon={<Plus />} disabled={busy} onClick={addScene}>Criar a primeira cena</Button>}
            >
              Uma taverna, uma masmorra, uma estrada. Crie a cena e arraste os personagens para dentro dela.
            </Empty>
          )}
        </div>
      ) : !open ? (
        <div className="mt-center">{!error && !sync.error && <Skeleton h={320} w="100%" />}</div>
      ) : (
        <div className="mt-work" data-closed={!panelOpen || undefined}>
          <div className="mt-stage">
            <Board
              key={open.id} ref={board} board={open.board} image={open.image} entries={byRef} meters={table.system === "cyberpunk" ? 2 : 1.5}
              tool={tool} color={color} filled={filled} brush={brush} selected={selected} onSelect={select} onChange={change} onDropEntry={place}
              others={presence} players={players} turn={open.board.initiative.turn} colorOf={colorOf} canMove={canMove} editable={editable} onPresence={point}
            />

            {dice && <MapDice />}
            {open.board.tokens.length === 0 && tool === "move" && editable && <p className="mt-tip">Arraste uma peça da gaveta até aqui, ou toque nela para colocar no centro.</p>}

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
              {tools.map((t) => (
                <button key={t.id} type="button" className="mt-tool" aria-pressed={tool === t.id} aria-label={t.label} title={t.label} onClick={() => setTool(t.id)}>{t.icon}</button>
              ))}
              <hr />
              <button type="button" className="mt-tool" aria-label="Desfazer" title="Desfazer (Ctrl+Z)" disabled={!sync.canUndo} onClick={undo}><Undo2 aria-hidden /></button>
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
                {view === "initiative" && (
                  <InitiativePanel
                    board={open.board} entries={byRef} players={players} editable={editable}
                    campaign={owner && table.system ? { system: table.system, id: table.id } : null}
                    onChange={(initiative) => change({ ...open.board, initiative })}
                    onPick={(id) => setSelected(id)}
                  />
                )}
                {view === "chat" && <ChatPanel chat={chat} />}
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
