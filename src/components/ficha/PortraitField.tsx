"use client";

import { useRef, type ChangeEvent } from "react";
import { Camera, Trash2 } from "lucide-react";
import { Button, Monogram } from "@/components/kit";

/** Retrato no Editar: reduz a imagem para 400px e entrega como data URL, que cabe na coluna portraitUrl. */
export function PortraitField({ name, value, onChange }: { name: string; value: string | null; onChange: (v: string | null) => void }) {
  const file = useRef<HTMLInputElement>(null);

  function pick(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, 400 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        onChange(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(f);
  }

  return (
    <div className="k-stack" style={{ alignItems: "center", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <Monogram name={name} src={value} size={112} />
      <input ref={file} type="file" accept="image/*" onChange={pick} hidden aria-label="Escolher retrato" />
      <div className="k-row">
        <Button size="sm" icon={<Camera />} onClick={() => file.current?.click()}>Trocar</Button>
        {value && <Button size="sm" variant="ghost" icon={<Trash2 />} onClick={() => onChange(null)}>Remover</Button>}
      </div>
    </div>
  );
}
