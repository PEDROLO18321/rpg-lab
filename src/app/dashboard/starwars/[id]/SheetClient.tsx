"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, TrendingUp } from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { safeFileName, parseJsonField } from "@/lib/characterTransfer";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import type { AttrKey, SkillGrade } from "@/lib/starwars/data";
import { ITEM_BY_ID } from "@/lib/starwars/items";
import { Badge, Button, Monogram, Page, Tabs } from "@/components/kit";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { FichaView } from "./FichaView";
import { PlayView } from "./PlayView";
import { EditView } from "./EditView";
import type { ClassPower, EquipmentItem, StarWarsSheetData, VitalField } from "./sheetParts";
import "./ficha.css";

// Carregados sob demanda: só aparecem depois de uma ação (evoluir, ler o manual) e cada um
// arrasta uma fatia grande de dados de regra que não precisa estar no bundle inicial da ficha.
const LevelUpModal = dynamic(() => import("./LevelUpModal").then((m) => m.LevelUpModal), { ssr: false, loading: () => null });
const RulesManual = dynamic(() => import("./RulesManual").then((m) => m.RulesManual), { ssr: false, loading: () => null });

type SheetMode = "ficha" | "jogar" | "editar" | "regras";

interface CharacterProp {
  id: string; name: string; portraitUrl: string | null; customItems?: unknown;
  starWarsSheet: StarWarsSheetData;
  user?: { name: string | null } | null;
}

export function SheetClient({ character }: { character: CharacterProp }) {
  const router = useRouter();
  const editor = useSheetAccess()?.editor;
  const sheet = character.starWarsSheet;
  const [mode, setMode] = useState<SheetMode>("ficha");
  const [saved, setSaved] = useState<"idle" | "saving" | "ok">("idle");
  const [showLevelUp, setShowLevelUp] = useState(false);

  const [pvCur, setPvCur] = useState(sheet.pvCurrent ?? 0);
  const [peCur, setPeCur] = useState(sheet.peCurrent ?? 0);
  const [ppCur, setPpCur] = useState(sheet.ppCurrent ?? 0);
  const [pvTemp, setPvTemp] = useState(sheet.pvTemp ?? 0);
  const [peTemp, setPeTemp] = useState(sheet.peTemp ?? 0);
  const [ppTemp, setPpTemp] = useState(sheet.ppTemp ?? 0);
  const [conditions, setConditions] = useState<string[]>(() => parseJsonField(sheet.conditions, [] as string[]));
  const [notes, setNotes] = useState<string>(sheet.notes ?? "");
  const [equipment, setEquipment] = useState<EquipmentItem[]>(() => parseJsonField(sheet.equipment, [] as EquipmentItem[]));
  const [skills, setSkills] = useState<Record<string, SkillGrade>>(() => parseJsonField(sheet.skills, {} as Record<string, SkillGrade>));
  const [background, setBackground] = useState<Record<string, string>>(() => parseJsonField(sheet.background, {} as Record<string, string>));

  // Evoluir e a aba Editar chamam router.refresh(), que traz um `sheet` novo do servidor, mas os
  // useState acima só leem o valor inicial na montagem. Sem este ajuste durante o render (padrão do
  // React para "estado derivado de prop que mudou"), PV/PE/PP e perícias mostrariam números velhos até dar F5.
  const [syncedSheet, setSyncedSheet] = useState(sheet);
  if (syncedSheet !== sheet) {
    setSyncedSheet(sheet);
    setPvCur(sheet.pvCurrent ?? 0);
    setPeCur(sheet.peCurrent ?? 0);
    setPpCur(sheet.ppCurrent ?? 0);
    setPvTemp(sheet.pvTemp ?? 0);
    setPeTemp(sheet.peTemp ?? 0);
    setPpTemp(sheet.ppTemp ?? 0);
    setSkills(parseJsonField(sheet.skills, {} as Record<string, SkillGrade>));
    setEquipment(parseJsonField(sheet.equipment, [] as EquipmentItem[]));
    setBackground(parseJsonField(sheet.background, {} as Record<string, string>));
    setConditions(parseJsonField(sheet.conditions, [] as string[]));
    setNotes(sheet.notes ?? "");
  }

  const species = sheet.species ? SPECIES_BY_ID[sheet.species] : undefined;
  const planet = sheet.planet ? PLANET_BY_ID[sheet.planet] : undefined;
  const classLevels: Record<string, number> = parseJsonField(sheet.classes, {});
  const classPowers: ClassPower[] = parseJsonField(sheet.classPowers, []);
  const generalPowerIds: string[] = parseJsonField(sheet.generalPowers, []);
  const attrs: Record<AttrKey, number> = { agi: sheet.agi, int: sheet.int, forca: sheet.forca, vig: sheet.vig, pre: sheet.pre, sen: sheet.sen };

  function save(payload: Record<string, unknown>) {
    setSaved("saving");
    saveSheet(`/api/starwars/characters/${character.id}`, payload)
      .then(() => { setSaved("ok"); setTimeout(() => setSaved("idle"), 1200); });
  }

  function adjust(field: VitalField, delta: number) {
    const current = field === "pv" ? pvCur : field === "pe" ? peCur : ppCur;
    const temp = field === "pv" ? pvTemp : field === "pe" ? peTemp : ppTemp;
    const max = field === "pv" ? sheet.pvMax : field === "pe" ? sheet.peMax : sheet.ppMax;
    const setCurrent = field === "pv" ? setPvCur : field === "pe" ? setPeCur : setPpCur;
    const setTemp = field === "pv" ? setPvTemp : field === "pe" ? setPeTemp : setPpTemp;
    const currentKey = `${field}Current`, tempKey = `${field}Temp`;

    // Dano consome primeiro os pontos temporários.
    if (delta < 0 && temp > 0) {
      const dmg = -delta;
      const tempUsed = Math.min(temp, dmg);
      const newTemp = temp - tempUsed;
      const newCurrent = Math.max(0, current - (dmg - tempUsed));
      setTemp(newTemp); setCurrent(newCurrent);
      save({ [tempKey]: newTemp, [currentKey]: newCurrent });
      return;
    }
    const v = Math.max(0, Math.min(max, current + delta));
    setCurrent(v);
    save({ [currentKey]: v });
  }

  function setTempValue(field: VitalField, value: number) {
    const v = Math.max(0, value);
    const setTemp = field === "pv" ? setPvTemp : field === "pe" ? setPeTemp : setPpTemp;
    setTemp(v);
    save({ [`${field}Temp`]: v });
  }

  function commitEquipment(next: EquipmentItem[]) {
    setEquipment(next);
    save({ equipment: next });
  }
  function addEquipment(name: string, qty: number) {
    commitEquipment([...equipment, { id: crypto.randomUUID(), name, qty }]);
  }
  function addCatalogItem(itemId: string) {
    const item = ITEM_BY_ID[itemId];
    if (!item) return;
    const existing = equipment.find((e) => e.itemId === itemId);
    commitEquipment(existing
      ? equipment.map((e) => (e.itemId === itemId ? { ...e, qty: e.qty + 1 } : e))
      : [...equipment, { id: crypto.randomUUID(), name: item.name, qty: 1, itemId }]);
  }
  function removeEquipment(id: string) { commitEquipment(equipment.filter((e) => e.id !== id)); }
  function setEquipmentQty(id: string, qty: number) { commitEquipment(equipment.map((e) => (e.id === id ? { ...e, qty: Math.max(1, qty) } : e))); }
  function toggleEquipped(id: string) { commitEquipment(equipment.map((e) => (e.id === id ? { ...e, equipped: !e.equipped } : e))); }

  async function exportJson() {
    const res = await fetch(`/api/starwars/characters/${character.id}/export`);
    if (!res.ok) return;
    const url = URL.createObjectURL(await res.blob());
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeFileName(character.name)}.starwars.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const vitals = { pvCur, peCur, ppCur, pvTemp, peTemp, ppTemp };
  const classLine = Object.entries(classLevels).map(([id, lvl]) => `${CLASS_BY_ID[id]?.name ?? id} ${lvl}`).join(" / ");

  return (
    <Page width="wide">
      <header className="k-panel k-panel--pad k-panel--ring">
        <div className="sws-hero">
          <Monogram name={character.name} src={character.portraitUrl} size={84} />
          <div className="sws-hero__id">
            <span className="k-eyebrow">Nível {sheet.level}</span>
            <h1 className="k-h1">{character.name}</h1>
            <div className="sws-hero__badges">
              {species && <Badge tone="accent">{species.name}</Badge>}
              {planet && <Badge>{planet.name}</Badge>}
              {classLine && <Badge tone="brand">{classLine}</Badge>}
            </div>
          </div>
          <div className="sws-hero__actions">
            <span className="sws-status" data-ok={saved === "ok"} role="status">
              {saved === "saving" ? "Salvando…" : saved === "ok" ? "Salvo" : ""}
            </span>
            {!editor && <ShareSheetButton characterId={character.id} />}
            {!editor && <Button size="sm" icon={<Download />} onClick={exportJson}>Exportar</Button>}
            <Button variant="primary" icon={<TrendingUp />} onClick={() => setShowLevelUp(true)}>Evoluir para o nível {sheet.level + 1}</Button>
          </div>
        </div>
      </header>

      <Tabs<SheetMode>
        label="Modo da ficha"
        value={mode}
        onChange={setMode}
        items={[
          { id: "ficha", label: "Ficha" },
          { id: "jogar", label: "Jogar" },
          { id: "editar", label: "Editar" },
          { id: "regras", label: "Regras" },
        ]}
      />

      {showLevelUp && (
        <LevelUpModal
          characterId={character.id}
          sheet={sheet}
          onClose={() => setShowLevelUp(false)}
          onDone={() => { setShowLevelUp(false); router.refresh(); }}
        />
      )}

      {mode === "ficha" && (
        <FichaView
          sheet={sheet} attrs={attrs} classLevels={classLevels} classPowers={classPowers}
          generalPowerIds={generalPowerIds} background={background} planet={planet}
          skills={skills} conditions={conditions} equipment={equipment}
          {...vitals}
        />
      )}
      {mode === "jogar" && (
        <PlayView
          characterId={character.id} customItems={character.customItems}
          sheet={sheet} attrs={attrs} skills={skills} generalPowerIds={generalPowerIds}
          classLevels={classLevels} classPowers={classPowers}
          equipment={equipment} addEquipment={addEquipment} removeEquipment={removeEquipment}
          addCatalogItem={addCatalogItem} setEquipmentQty={setEquipmentQty} toggleEquipped={toggleEquipped}
          adjust={adjust} setTempValue={setTempValue}
          conditions={conditions}
          onConditions={(v) => { setConditions(v); save({ conditions: v }); }}
          notes={notes} onNotes={setNotes} onNotesBlur={() => save({ notes })}
          {...vitals}
        />
      )}
      {mode === "editar" && (
        <EditView
          characterId={character.id}
          characterName={character.name}
          portraitUrl={character.portraitUrl}
          sheet={sheet}
          background={background}
          onSaved={() => { setSaved("ok"); setTimeout(() => setSaved("idle"), 1500); router.refresh(); }}
        />
      )}
      {mode === "regras" && <RulesManual />}
    </Page>
  );
}
