"use client";

import dynamic from "next/dynamic";
import { PlaySkeleton } from "@/components/play/PlaySkeleton";
import { useCallback, useState } from "react";
import { TrendingUp } from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { Button } from "@/components/kit";
import { SheetPage, type SheetMode } from "@/components/ficha/SheetPage";
import type { Trait } from "@/components/ficha/paper";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import type { AttrKey } from "@/lib/tormenta/data";
import { MAX_LEVEL, type ChosenPower } from "@/lib/tormenta/leveling";
import { parseJsonField } from "@/lib/characterTransfer";
import { TormentaSheet } from "../_ficha/TormentaSheet";
import { storyOf, type Story, type TormentaModel } from "../_ficha/model";
import { SheetEdit } from "./SheetEdit";
import "./ficha.css";

// Dinâmico: só abre por clique, e arrasta o catálogo de magias junto.
const LevelUpModal = dynamic(() => import("./LevelUpModal").then((m) => m.LevelUpModal), { ssr: false, loading: () => null });
// Dinâmico: o modo Jogar só existe depois da troca de modo e leva o catálogo de
// magias, itens e condições; estático, esse peso entrava no bundle de quem só
// queria olhar a ficha.
// O chunk é pedido já ao passar o mouse na aba (preload) e, até chegar, o esqueleto ocupa o lugar.
const preloadPlay = () => { void import("./PlayMode"); };
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => <PlaySkeleton /> });

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyChar = any;

/** Nomes e textos já resolvidos no servidor — ver page.tsx. */
export interface SheetLabels {
  race: string | null;
  className: string | null;
  origin: string | null;
  god: string | null;
  size: string | null;
  proficiencies: string[];
  raceTraits: Trait[];
  classTraits: Trait[];
  originPowers: string[];
  keyAttr: AttrKey | null;
  spells: { id: string; name: string; school: string; circle: number; description: string }[];
}

export function SheetClient({ character, labels }: { character: AnyChar; labels: SheetLabels }) {
  const sheet = character.tormentaSheet;
  const editor = useSheetAccess()?.editor;

  const [mode, setMode] = useState<SheetMode>("ficha");
  const [portraitUrl, setPortraitUrl] = useState<string | null>(character.portraitUrl ?? null);
  const [pv, setPv] = useState({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp });
  const [pm, setPm] = useState({ cur: sheet.pmCurrent, max: sheet.pmMax, temp: sheet.pmTemp });
  const [notes, setNotes] = useState<string>(sheet.notes ?? "");
  const [levelingUp, setLevelingUp] = useState(false);
  const closeLevelUp = useCallback(() => setLevelingUp(false), []);

  // Subir de nível traz um `sheet` novo do servidor: PV e PM acompanham sem F5.
  const [syncedSheet, setSyncedSheet] = useState(sheet);
  if (syncedSheet !== sheet) {
    setSyncedSheet(sheet);
    setPv({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp });
    setPm({ cur: sheet.pmCurrent, max: sheet.pmMax, temp: sheet.pmTemp });
  }

  // Estado alterável em mesa (modo Jogar) — a ficha lê os mesmos valores.
  const [conditions, setConditions] = useState<string[]>(() => parseJsonField<string[]>(sheet.conditions, []));
  const [money, setMoney] = useState<number>(sheet.money);
  const [equipment, setEquipment] = useState<string[]>(() => parseJsonField<string[]>(sheet.equipment, []));
  const [weaponIds, setWeaponIds] = useState<string[]>(() => parseJsonField<string[]>(sheet.weapons, []));

  const attrs = { for: sheet.forca, des: sheet.des, con: sheet.con, int: sheet.int, sab: sheet.sab, car: sheet.car };
  const skillsData = parseJsonField<Record<string, boolean>>(sheet.skills, {});
  const powers = parseJsonField<ChosenPower[]>(sheet.powers, []);

  const save = (patch: Record<string, unknown>) => saveSheet(`/api/tormenta/characters/${character.id}`, patch);

  // Poder da origem fica com a raça; o automático que a classe já lista não se repete.
  const fromOrigin = (p: ChosenPower) => p.id.startsWith("origem-") || labels.originPowers.includes(p.id);
  const listed = new Set(labels.classTraits.map((t) => t.name));
  const asTrait = (p: ChosenPower): Trait => ({ name: p.attrKey ? `${p.name} (nível ${p.level})` : p.name, text: p.description });
  const pool = (p: { cur: number; max: number; temp: number }) => `${p.cur}/${p.max}${p.temp ? ` +${p.temp}` : ""}`.replace("-", "−");

  const model: TormentaModel = {
    name: character.name,
    portraitUrl,
    race: labels.race ?? "",
    origin: labels.origin ?? "",
    className: labels.className ?? "",
    god: labels.god ?? "",
    level: sheet.level,
    attrs,
    racial: {},
    pv: pool(pv),
    pm: pool(pm),
    defense: String(sheet.defense),
    size: labels.size ?? "",
    movement: `${sheet.movement} m`,
    trained: new Set(Object.keys(skillsData).filter((k) => skillsData[k])),
    weaponIds,
    equipment,
    money: money.toLocaleString("pt-BR"),
    proficiencies: labels.proficiencies,
    raceTraits: [...labels.raceTraits, ...powers.filter(fromOrigin).map(asTrait)],
    classTraits: [...labels.classTraits, ...powers.filter((p) => !fromOrigin(p) && !listed.has(p.name)).sort((a, b) => a.level - b.level).map(asTrait)],
    spells: labels.spells,
    spellDc: labels.keyAttr ? String(10 + Math.floor(sheet.level / 2) + attrs[labels.keyAttr]) : "",
    story: [...storyOf(parseJsonField<Story>(sheet.background, {})), ...(notes.trim() ? [["Diário", notes.trim()] as [string, string]] : [])],
  };

  return (
    <SheetPage
      preload={preloadPlay}
      mode={mode}
      onMode={setMode}
      name={character.name}
      portraitUrl={portraitUrl}
      subtitle={[labels.race, labels.className, labels.origin, labels.god && `devoto de ${labels.god}`, `nível ${sheet.level}`].filter(Boolean).join(" · ")}
      manage={{ characterId: character.id, system: "tormenta", redirectTo: "/dashboard/tormenta/jogador" }}
      actions={
        <>
          {sheet.level < MAX_LEVEL && <Button variant="brand" icon={<TrendingUp />} onClick={() => setLevelingUp(true)}>Evoluir</Button>}
          {!editor && <ShareSheetButton characterId={character.id} />}
        </>
      }
    >
      {levelingUp && <LevelUpModal character={character} onClose={closeLevelUp} />}

      {mode === "editar" ? (
        <SheetEdit
          characterId={character.id}
          characterName={character.name}
          sheet={sheet}
          portraitUrl={portraitUrl}
          setPortraitUrl={setPortraitUrl}
        />
      ) : mode === "jogar" ? (
        <PlayMode
          characterId={character.id}
          customItems={character.customItems}
          level={sheet.level}
          attrs={attrs}
          skillsData={skillsData}
          defense={sheet.defense}
          movement={sheet.movement}
          pv={pv} setPv={setPv}
          pm={pm} setPm={setPm}
          conditions={conditions} setConditions={setConditions}
          money={money} setMoney={setMoney}
          weaponIds={weaponIds} setWeaponIds={setWeaponIds}
          equipment={equipment} setEquipment={setEquipment}
          notes={notes} setNotes={setNotes}
          spells={labels.spells}
          powers={[...model.raceTraits, ...model.classTraits]}
          save={save}
        />
      ) : (
        <TormentaSheet model={model} />
      )}
    </SheetPage>
  );
}
