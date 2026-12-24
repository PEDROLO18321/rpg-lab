"use client";

import dynamic from "next/dynamic";
import { PlaySkeleton } from "@/components/play/PlaySkeleton";
import { useCallback, useState } from "react";
import { TrendingUp } from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { Button } from "@/components/kit";
import { SheetPage, type SheetMode } from "@/components/ficha/SheetPage";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { calcPM } from "@/lib/cthulhu/data";
import { CthulhuSheet } from "../_ficha/CthulhuSheet";
import { buildOf, damageBonusOf, eraName, linesOf, mindOf, occupationName, storyOf, type CthulhuModel } from "../_ficha/model";
import { attrsOf, openSheet, type Save, type SheetState } from "../_ficha/state";
import { ImproveDialog } from "./ImproveDialog";
import { SheetEdit } from "./SheetEdit";
import "./ficha.css";

// Dinâmico: o modo Jogar leva o dado 3D e o grimório, que a ficha não usa.
// O chunk é pedido já ao passar o mouse na aba (preload) e, até chegar, o esqueleto ocupa o lugar.
const preloadPlay = () => { void import("./PlayMode"); };
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => <PlaySkeleton /> });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function SheetClient({ character }: { character: any }) {
  const editor = useSheetAccess()?.editor;
  const [mode, setMode] = useState<SheetMode>("ficha");
  const [improving, setImproving] = useState(false);
  const closeImprove = useCallback(() => setImproving(false), []);
  const [s, setS] = useState<SheetState>(() => openSheet(character));

  const save: Save = (patch) => {
    setS((prev) => ({ ...prev, ...patch }));
    return saveSheet(`/api/cthulhu/characters/${character.id}`, patch);
  };

  const attrs = attrsOf(s);
  const pool = (cur: number, max: number, temp: number) => `${cur}/${max}${temp ? ` +${temp}` : ""}`;
  const notes: [string, string][] = [["Diário de insanidade", s.insanityData.notes], ["Diário", s.notes]];

  const model: CthulhuModel = {
    name: s.name,
    portraitUrl: s.portraitUrl,
    occupation: occupationName(s.occupation),
    age: s.age ? String(s.age) : "",
    era: eraName(s.era),
    attrs,
    pv: pool(s.pvCurrent, s.pvMax, s.pvTemp),
    san: pool(s.sanCurrent, s.sanMax, s.sanTemp),
    luck: String(s.luck),
    pm: pool(s.pmCurrent, calcPM(attrs), s.pmTemp),
    move: String(s.mov),
    damageBonus: damageBonusOf(attrs),
    build: buildOf(attrs),
    points: s.skills,
    marked: s.skillChecks,
    weaponIds: s.weapons,
    equipment: linesOf(s.equipment),
    spells: s.spellsData,
    mind: mindOf(s.insanityData),
    story: [...storyOf(s.background), ...notes.filter(([, t]) => t?.trim())],
  };

  return (
    <SheetPage
      preload={preloadPlay}
      mode={mode}
      onMode={setMode}
      name={s.name}
      portraitUrl={s.portraitUrl}
      subtitle={[model.occupation || "Sem ocupação", s.age && `${s.age} anos`, model.era].filter(Boolean).join(" · ")}
      manage={{ characterId: character.id, system: "cthulhu", redirectTo: "/dashboard/cthulhu/jogador" }}
      actions={
        <>
          <Button variant="brand" icon={<TrendingUp />} onClick={() => setImproving(true)}>Melhorar perícias</Button>
          {!editor && <ShareSheetButton characterId={character.id} />}
        </>
      }
    >
      {improving && <ImproveDialog s={s} save={save} onClose={closeImprove} />}

      {mode === "editar" ? <SheetEdit s={s} save={save} />
        : mode === "jogar" ? <PlayMode characterId={character.id} customItems={character.customItems} s={s} save={save} />
        : <CthulhuSheet model={model} />}
    </SheetPage>
  );
}
