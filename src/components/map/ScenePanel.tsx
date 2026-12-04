"use client";

// Ajustes da cena aberta: nome, terreno ou imagem própria, tamanho e grade.
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { clamp, SIDE, TERRAINS, type MapBoard, type Terrain } from "@/lib/map/board";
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
      setError("Não deu para usar esta imagem. Tente um arquivo JPG, PNG ou WebP menor.");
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
    <label className="ui-field">
      <span className="ui-field__label">{label}</span>
      <input
        key={board[side]} type="number" className="ui-input" min={SIDE.min} max={SIDE.max} defaultValue={board[side]}
        onBlur={(e) => resize(side, e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
      />
    </label>
  );

  return (
    <div className="mapa-list mapa-scene">
      <label className="ui-field">
        <span className="ui-field__label">Nome da cena</span>
        <input
          key={scene.id} className="ui-input" defaultValue={scene.name} maxLength={80}
          onBlur={(e) => { const name = e.target.value.trim(); if (name && name !== scene.name) onRename(name); }}
          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }}
        />
      </label>

      <section>
        <h3>Fundo</h3>
        <div className="mapa-terrains">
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
        <Button variant="secondary" icon="image" block loading={busy} onClick={() => file.current?.click()}>
          {image ? "Trocar a imagem do mapa" : "Usar uma imagem de mapa"}
        </Button>
        {error && <p role="alert" className="ui-field__error">{error}</p>}
      </section>

      <section>
        <h3>Grade</h3>
        <div className="mapa-scene__sizes">
          {size("cols", image ? "Quadrados na largura" : "Largura")}
          {!image && size("rows", "Altura")}
        </div>
        <label className="mapa-check">
          <input type="checkbox" checked={board.grid} onChange={(e) => onBoard({ ...board, grid: e.target.checked })} />
          Mostrar a grade
        </label>
      </section>

      <footer className="mapa-scene__end">
        {board.strokes.length > 0 && <Button variant="secondary" size="sm" icon="eraser" onClick={() => onBoard({ ...board, strokes: [] })}>Apagar desenhos</Button>}
        <Button variant="danger" size="sm" icon="trash" onClick={onDelete}>Excluir cena</Button>
      </footer>
    </div>
  );
}
