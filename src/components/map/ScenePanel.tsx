"use client";

// Ajustes da cena aberta: nome, fundo (terreno ou imagem sua), tamanho e grade.
import { useRef, useState, type CSSProperties } from "react";
import { BrickWall, Eraser, Grid3x3, ImagePlus, Trash2 } from "lucide-react";
import { Button, Chip, Field, Input } from "@/components/kit";
import { addWalls, around, clamp, SIDE, TERRAINS, type MapBoard, type Terrain } from "@/lib/map/board";
import type { MapScene } from "@/lib/map/service";

/** Teto do texto da imagem; o servidor recusa acima de 2,5 milhões. */
const MAX_CHARS = 2_400_000;

async function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/** Reduz a foto do mapa até caber no banco, mantendo a proporção. */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    for (let side = 2400; side >= 600; side *= 0.8) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      // O Safari não grava WebP e devolveria um PNG enorme.
      const webp = canvas.toDataURL("image/webp", 0.82);
      const data = webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.82);
      if (data.length <= MAX_CHARS) return data;
    }
    throw new Error("Imagem grande demais.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

const rowsFor = (img: HTMLImageElement, cols: number) => clamp(Math.round((cols * img.naturalHeight) / img.naturalWidth), SIDE.min, SIDE.max);

interface Props {
  scene: MapScene;
  onBoard: (board: MapBoard) => void;
  onRename: (name: string) => void;
  onImage: (image: string | null) => Promise<void>;
  onDelete: () => void;
}

export function ScenePanel({ scene, onBoard, onRename, onImage, onDelete }: Props) {
  const { board, image } = scene;
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function upload(picked: File | undefined) {
    if (!picked) return;
    setBusy(true);
    setError("");
    try {
      const data = await shrink(picked);
      const rows = rowsFor(await loadImage(data), board.cols);
      await onImage(data);
      onBoard({ ...board, rows });
    } catch {
      setError("Esta imagem não serviu. Tente um JPG, PNG ou WebP menor.");
    } finally {
      setBusy(false);
    }
  }

  async function resize(side: "cols" | "rows", value: string) {
    const n = clamp(Math.round(Number(value)) || board[side], SIDE.min, SIDE.max);
    if (n === board[side]) return;
    // Com imagem, a altura acompanha a largura para o desenho não esticar.
    onBoard(image ? { ...board, cols: n, rows: rowsFor(await loadImage(image), n) } : { ...board, [side]: n });
  }

  const size = (side: "cols" | "rows", label: string) => (
    <Field label={label} htmlFor={`mt-size-${side}`}>
      <Input
        id={`mt-size-${side}`} key={board[side]} type="number" min={SIDE.min} max={SIDE.max} defaultValue={board[side]}
        onBlur={(e) => resize(side, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      />
    </Field>
  );

  return (
    <div className="k-stack">
      <Field label="Nome da cena" htmlFor="mt-scene-name">
        <Input
          id="mt-scene-name" key={scene.id} defaultValue={scene.name} maxLength={80}
          onBlur={(e) => { const name = e.target.value.trim(); if (name && name !== scene.name) onRename(name); }}
          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
        />
      </Field>

      <section className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
        <h3 className="k-eyebrow">Fundo do mapa</h3>
        <div className="mt-terrains">
          {(Object.keys(TERRAINS) as Terrain[]).map((id) => (
            <button
              key={id} type="button" aria-pressed={!image && board.terrain === id} style={{ backgroundImage: `url(/mapa/${id}.webp)` }}
              onClick={async () => { if (image) await onImage(null); onBoard({ ...board, terrain: id }); }}
            >
              <span>{TERRAINS[id]}</span>
            </button>
          ))}
        </div>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        <Button block icon={<ImagePlus />} disabled={busy} onClick={() => file.current?.click()}>
          {busy ? "Preparando a imagem…" : image ? "Trocar a imagem do mapa" : "Enviar imagem de mapa"}
        </Button>
        {error && <p role="alert" className="k-small" style={{ color: "var(--danger)" }}>{error}</p>}
      </section>

      <section className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
        <h3 className="k-eyebrow">Tamanho e grade</h3>
        <div className="mt-sizes">
          {size("cols", image ? "Quadrados de largura" : "Largura")}
          {!image && size("rows", "Altura")}
        </div>
        <div>
          <Chip on={board.grid} onClick={() => onBoard({ ...board, grid: !board.grid })}><Grid3x3 aria-hidden />Grade {board.grid ? "visível" : "oculta"}</Chip>
        </div>
        <Button block icon={<BrickWall />} onClick={() => onBoard(addWalls(board, around({ x: 0, y: 0, w: board.cols, h: board.rows }), "pedra"))}>Cercar o mapa com parede</Button>
      </section>

      <div className="k-row">
        {board.strokes.length + board.shapes.length > 0 && <Button size="sm" icon={<Eraser />} onClick={() => onBoard({ ...board, strokes: [], shapes: [] })}>Limpar desenhos</Button>}
        <Button variant="danger" size="sm" icon={<Trash2 />} onClick={onDelete}>Excluir esta cena</Button>
      </div>
    </div>
  );
}