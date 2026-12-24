"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Camera, Save, Trash2 } from "lucide-react";
import { Button, Field, Input, Note, Panel, Textarea } from "@/components/kit";
import { ATTR_KEYS, ATTR_LABEL } from "@/lib/tormenta/data";
import { parseJsonField } from "@/lib/characterTransfer";
import { STORY_FIELDS, type Story } from "../_ficha/model";
import { SAVE_TEXT, type SaveState } from "@/components/ficha/saveStatus";

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyChar = any;

interface EditProps {
  characterId: string;
  characterName: string;
  sheet: AnyChar;
  portraitUrl: string | null;
  setPortraitUrl: (v: string | null) => void;
}

function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <Field label={label}>
      <Input numeric type="number" aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </Field>
  );
}

export function SheetEdit({ characterId, characterName, sheet, portraitUrl, setPortraitUrl }: EditProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(characterName);
  const [portrait, setPortrait] = useState<string | null>(portraitUrl);
  const [attrs, setAttrs] = useState<Record<(typeof ATTR_KEYS)[number], number>>({
    for: sheet.forca, des: sheet.des, con: sheet.con, int: sheet.int, sab: sheet.sab, car: sheet.car,
  });
  const [vitals, setVitals] = useState({
    level: sheet.level, xp: sheet.xp,
    pvMax: sheet.pvMax, pvCurrent: sheet.pvCurrent,
    pmMax: sheet.pmMax, pmCurrent: sheet.pmCurrent,
    defense: sheet.defense, movement: sheet.movement, money: sheet.money,
  });
  const [background, setBackground] = useState<Story>(() => parseJsonField<Story>(sheet.background, {}));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveState>("clean");
  const [error, setError] = useState<string | null>(null);

  function setAttr(k: keyof typeof attrs, v: number) {
    setAttrs((a) => ({ ...a, [k]: v }));
    setStatus("dirty");
  }
  function setVital(k: keyof typeof vitals, v: number) {
    setVitals((s) => ({ ...s, [k]: v }));
    setStatus("dirty");
  }

  // Redimensiona a imagem escolhida (máx. 400px) e guarda como data URL — sem
  // depender de storage externo; cabe na coluna portraitUrl.
  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setPortrait(canvas.toDataURL("image/jpeg", 0.85));
        setStatus("dirty");
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async function saveAll() {
    setSaving(true);
    setError(null);
    const { for: forca, ...others } = attrs;
    try {
      const res = await fetch(`/api/tormenta/characters/${characterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // "for" é palavra reservada no banco: a coluna se chama forca.
        body: JSON.stringify({ name, portraitUrl: portrait, forca, ...others, ...vitals, background }),
      });
      if (!res.ok) throw new Error("O servidor recusou as alterações.");
      setPortraitUrl(portrait);
      setStatus("saved");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Note tone="info">Edição direta: o que estiver nesta tela substitui os valores salvos. Os números não passam pelas regras de nível, então confira antes de salvar.</Note>

      <Panel title="Identidade">
        <div className="tfi-edit-id">
          <div className="k-stack" style={{ alignItems: "center" }}>
            <div className="tfi-portrait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {portrait ? <img src={portrait} alt="Retrato do herói" /> : <span>Sem retrato</span>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={onPickPhoto} className="tfi-hidden" aria-label="Escolher retrato" />
            <div className="k-row">
              <Button size="sm" icon={<Camera />} onClick={() => fileRef.current?.click()}>Trocar</Button>
              {portrait && <Button size="sm" variant="ghost" icon={<Trash2 />} onClick={() => { setPortrait(null); setStatus("dirty"); }}>Remover</Button>}
            </div>
            <p className="k-small">Quadrada rende melhor; é reduzida para 400px.</p>
          </div>
          <div style={{ flex: "1 1 240px", minWidth: 0 }}>
            <Field label="Nome do herói" htmlFor="tfi-name">
              <Input id="tfi-name" value={name} onChange={(e) => { setName(e.target.value); setStatus("dirty"); }} />
            </Field>
          </div>
        </div>
      </Panel>

      <Panel title="Atributos">
        <div className="k-grid" style={{ "--k-min": "130px" } as CSSProperties}>
          {ATTR_KEYS.map((k) => <NumField key={k} label={ATTR_LABEL[k]} value={attrs[k]} onChange={(v) => setAttr(k, v)} />)}
        </div>
      </Panel>

      <Panel title="Vida, mana e progressão">
        <div className="k-grid" style={{ "--k-min": "130px" } as CSSProperties}>
          <NumField label="Nível" value={vitals.level} onChange={(v) => setVital("level", v)} />
          <NumField label="XP" value={vitals.xp} onChange={(v) => setVital("xp", v)} />
          <NumField label="PV máximo" value={vitals.pvMax} onChange={(v) => setVital("pvMax", v)} />
          <NumField label="PV atual" value={vitals.pvCurrent} onChange={(v) => setVital("pvCurrent", v)} />
          <NumField label="PM máximo" value={vitals.pmMax} onChange={(v) => setVital("pmMax", v)} />
          <NumField label="PM atual" value={vitals.pmCurrent} onChange={(v) => setVital("pmCurrent", v)} />
          <NumField label="Defesa" value={vitals.defense} onChange={(v) => setVital("defense", v)} />
          <NumField label="Deslocamento (m)" value={vitals.movement} onChange={(v) => setVital("movement", v)} />
          <NumField label="Moedas (M$)" value={vitals.money} onChange={(v) => setVital("money", v)} />
        </div>
      </Panel>

      <Panel title="Descrição e história">
        <div className="k-grid" style={{ "--k-min": "280px" } as CSSProperties}>
          {STORY_FIELDS.map(([k, label]) => (
            <Field key={k} label={label} htmlFor={`tfi-bg-${k}`}>
              <Textarea id={`tfi-bg-${k}`} rows={4} value={background[k] ?? ""} onChange={(e) => { setBackground((b) => ({ ...b, [k]: e.target.value })); setStatus("dirty"); }} />
            </Field>
          ))}
        </div>
      </Panel>

      <div className="k-dock">
        <span className="tfi-hint" role="status">
          {error ? error : SAVE_TEXT[status]}
        </span>
        <Button variant="primary" icon={<Save />} onClick={saveAll} disabled={saving || status === "clean"}>{saving ? "Salvando…" : "Salvar alterações"}</Button>
      </div>
    </>
  );
}
