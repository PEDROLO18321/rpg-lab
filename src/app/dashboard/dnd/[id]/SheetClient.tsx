"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { BookOpen, Dices, PenLine, Printer } from "lucide-react";
import { parseJsonField } from "@/lib/characterTransfer";
import { useBook } from "@/lib/dnd/bookContext";
import { backgroundLabel } from "@/lib/dnd/backgrounds";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import type { SpellcastingConfig } from "@/lib/dnd/spellcasting";
import { useDndEdition } from "@/lib/dnd/edition";
import { saveSheet } from "@/lib/saveSheet";
import type { AbilityKey } from "@/lib/dnd/races";
import { WEAPONS } from "@/lib/dnd/items";
import { casterId, isThirdCaster, proficiencyBonus, getMaxSlots, getMulticlassSlots } from "@/lib/dnd/leveling";
import { Button, Monogram, Page, Panel, Tabs } from "@/components/kit";
import { DeleteCharacterButton } from "@/components/dashboard/DeleteCharacterButton";
import { ExportJsonButton } from "@/components/dashboard/ExportJsonButton";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { SheetView } from "./SheetView";
import { SheetEdit } from "./SheetEdit";
import "./sheet.css";
// Carregados sob demanda: só aparecem depois de uma ação (subir de nível,
// imprimir, trocar de aba) e cada um arrasta uma fatia grande de dados de regra.
const LevelUpButton = dynamic(() => import("@/components/dashboard/LevelUpDialog").then((m) => m.LevelUpButton), { ssr: false, loading: () => null });
const DndPrintSheet = dynamic(() => import("./DndPrintSheet").then((m) => m.DndPrintSheet), { ssr: false, loading: () => null });
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => null });
import {
  ALIGNMENT_LABELS, HALF_CASTER_ABILITY, mod, parseDesc,
  type SheetRow, type SlotState,
} from "./sheetShared";

interface Props {
  characterId: string;
  characterName: string;
  sheet: SheetRow;
  notes: string | null;
  portraitUrl: string | null;
  userName: string;
  customItems: unknown;
}

function parseConditions(raw: unknown): string[] {
  const a = parseJsonField<unknown>(raw, []);
  return Array.isArray(a) ? (a as string[]) : [];
}

function parseSlots(raw: unknown, maxPerLevel: Record<string, number>): SlotState {
  const make = (max: number) => Array.from({ length: max }, () => false);
  const empty = Object.fromEntries(Object.entries(maxPerLevel).map(([k, v]) => [k, make(v)]));
  if (raw === null || raw === undefined) return empty;
  try {
    const data = parseJsonField<Record<string, unknown>>(raw, {});
    return Object.fromEntries(
      Object.entries(maxPerLevel).map(([level, max]) => {
        const stored = data[level];
        if (Array.isArray(stored)) return [level, Array.from({ length: max }, (_, i) => !!stored[i])];
        // backward compat: old format stored count-used as number
        if (typeof stored === "number") return [level, Array.from({ length: max }, (_, i) => i < stored)];
        return [level, make(max)];
      })
    );
  } catch { return empty; }
}

// ── Main Component ────────────────────────────────────────────────────────────

export function SheetClient({ characterId, characterName, sheet: initial, notes, portraitUrl, userName, customItems }: Props) {
  const [mode, setMode] = useState<"ficha" | "jogar" | "editar">("ficha");
  const editor = useSheetAccess()?.editor;
  const edition = useDndEdition();
  const book = useBook();
  const desc = parseDesc(notes);

  // Mutable play-state
  const [hpCurrent, setHpCurrent] = useState(initial.hpCurrent);
  const [hpTemp,    setHpTemp]    = useState(initial.hpTemp);
  const [hitDiceUsed, setHitDiceUsed] = useState(initial.hitDiceUsed);
  const [dsSuccess, setDsSuccess] = useState(initial.deathSavesSuccess);
  const [dsFailure, setDsFailure] = useState(initial.deathSavesFailure);
  const [inspiration, setInspiration] = useState(initial.inspiration);
  const [conditions, setConditions]   = useState<string[]>(() => parseConditions(initial.conditions));
  const [gp, setGp] = useState(initial.gp);
  const [cp, setCp] = useState(initial.cp);
  const [sp, setSp] = useState(initial.sp);
  const [ep, setEp] = useState(initial.ep);
  const [pp, setPp] = useState(initial.pp);
  const [equipment, setEquipment] = useState(initial.equipment);
  const [spells, setSpells] = useState(initial.spells);

  // Após subir de nível, router.refresh() traz `initial` novo do servidor;
  // re-sincroniza os estados que o level-up altera (magias novas no grimório,
  // PV ganho) sem precisar de F5. patchSheet persiste cada mudança local
  // antes, então o servidor é a fonte de verdade.
  // Ajuste de estado durante o render (padrão oficial do React para "estado
  // derivado de prop que mudou") — evita o render extra de um useEffect.
  const [syncedFrom, setSyncedFrom] = useState(initial);
  if (syncedFrom !== initial) {
    setSyncedFrom(initial);
    setSpells(initial.spells);
    setHpCurrent(initial.hpCurrent);
  }

  // Lib data
  const [raceId, subraceId] = (initial.race ?? "").split("/");
  const race    = book.races.find((r) => r.id === raceId);
  const subrace = race?.subraces.find((s) => s.id === subraceId);
  const clsEntry = initial.classes[0];
  const cls = book.classes.find((c) => c.id === clsEntry?.className);
  const bg  = book.backgrounds.find((b) => b.id === initial.background);
  // Nome gravado pode ser id do catálogo, id de antecedente que saiu do catálogo ou o
  // nome de um antecedente personalizado.
  const bgName = bg?.name ?? backgroundLabel(initial.background);
  const raceName = race ? (subrace ? `${race.name} (${subrace.name})` : race.name) : (initial.race ?? "—");

  // Exibição de classe(s): "Guerreiro 3 / Mago 2" para multiclasse, "Guerreiro" para única
  const classDisplay = initial.classes.length > 1
    ? initial.classes
        .map((c) => {
          const cl = book.classes.find((x) => x.id === c.className);
          return `${cl?.name ?? c.className} ${c.level}`;
        })
        .join(" / ")
    : (cls?.name ?? clsEntry?.className ?? "—");

  const scores: Record<AbilityKey, number> = {
    str: initial.str, dex: initial.dex, con: initial.con,
    int: initial.int, wis: initial.wis, cha: initial.cha,
  };

  const proficientSaves = cls?.savingThrows ?? [];
  const proficientSkills = new Set(initial.skills.filter((s) => s.proficient).map((s) => s.skillName));
  const expertiseSkills  = new Set(initial.skills.filter((s) => s.expertise).map((s) => s.skillName));

  // Espaços de magia: multiclasse usa tabela combinada (PHB p.165)
  const maxSlots: Record<string, number> = initial.classes.length > 1
    ? getMulticlassSlots(initial.classes.map((c) => ({ classId: casterId(c.className, c.subclass), level: c.level })))
    : (clsEntry?.className ? getMaxSlots(casterId(clsEntry.className, clsEntry.subclass), initial.level) : {});

  // Para spellConfig: encontra a primeira classe conjuradora
  const casterEntry = initial.classes.find((c) => {
    return SPELLCASTING[c.className] || Object.keys(getMaxSlots(casterId(c.className, c.subclass), c.level)).length > 0;
  });
  const thirdCaster = !!casterEntry && isThirdCaster(casterId(casterEntry.className, casterEntry.subclass));
  const spellConfig: SpellcastingConfig | null = casterEntry?.className
    ? SPELLCASTING[casterEntry.className] ??
      (Object.keys(maxSlots).length > 0
        ? {
            cantripsKnown: 0,
            spellsKnown: 0,
            spellSlots1st: maxSlots["1"] ?? 0,
            ability: thirdCaster ? "Inteligência" : HALF_CASTER_ABILITY[casterEntry.className] ?? "Sabedoria",
            type: thirdCaster ? "known" : "prepare",
          }
        : null)
    : null;
  const isCaster = !!spellConfig || Object.keys(maxSlots).length > 0;

  // Atributo de conjuração: escolha salva na ficha sobrepõe o padrão da classe
  const [spellAbility, setSpellAbility] = useState<string>(
    initial.spellAbility ?? spellConfig?.ability ?? "Inteligência"
  );

  // Slot state: must be init after maxSlots is computed
  const [slotsUsed, setSlotsUsed] = useState<SlotState>(() => parseSlots(initial.spellSlotsUsed, maxSlots));
  // Espaços ganhos ao subir de nível aparecem sem F5.
  const [slotsFrom, setSlotsFrom] = useState(initial);
  if (slotsFrom !== initial) {
    setSlotsFrom(initial);
    setSlotsUsed(parseSlots(initial.spellSlotsUsed, maxSlots));
  }

  // ── Derived data for print export ──────────────────────────────────────
  const PROF_BONUS = proficiencyBonus(initial.level);
  const strMod = mod(scores.str);
  const dexMod = mod(scores.dex);
  const spellAbilityMapPrint: Record<string, AbilityKey> = { "Carisma": "cha", "Sabedoria": "wis", "Inteligência": "int" };
  const spellAbilityKeyPrint: AbilityKey = spellAbilityMapPrint[spellAbility] ?? "int";
  const spellAttackBonusPrint = isCaster ? mod(scores[spellAbilityKeyPrint]) + PROF_BONUS : 0;
  const spellSaveDCPrint = isCaster ? 8 + PROF_BONUS + mod(scores[spellAbilityKeyPrint]) : 0;
  const weaponAttacksPrint = equipment
    .filter((e) => e.equipped)
    .flatMap((e) => {
      const w = WEAPONS.find((w) => w.name.toLowerCase() === e.itemName.toLowerCase());
      if (!w) return [];
      const atkMod = w.finesse
        ? Math.max(strMod, dexMod) + PROF_BONUS
        : w.ranged ? dexMod + PROF_BONUS : strMod + PROF_BONUS;
      const dmgMod = w.finesse ? Math.max(strMod, dexMod) : w.ranged ? dexMod : strMod;
      return [{ id: e.id, name: e.itemName, w, atkMod, dmgMod }];
    });
  const slotsUsedCountPrint = Object.fromEntries(
    Object.entries(slotsUsed).map(([lvl, arr]) => [lvl, arr.filter(Boolean).length])
  );
  const hitDieSidesPrint = parseInt((initial.hitDice ?? "d8").replace(/\d*d/i, "")) || 8;

  function patchSheet(data: Record<string, unknown>) {
    return saveSheet(`/api/dnd/characters/${characterId}/sheet`, data);
  }

  const tabs = [
    { id: "ficha" as const, label: "Ficha", icon: <BookOpen /> },
    { id: "jogar" as const, label: "Jogar", icon: <Dices /> },
    { id: "editar" as const, label: "Editar", icon: <PenLine /> },
  ];

  return (
    <>
      <Page width="wide" className="no-print">
        <div className="dsh-bar">
          <Tabs items={tabs} value={mode} onChange={setMode} label="Modos da ficha" />
          <div className="dsh-bar__actions">
            {initial.classes.length > 0 && (
              <LevelUpButton
                characterId={characterId}
                classes={initial.classes}
                raceKey={initial.race ?? ""}
                currentLevel={initial.level}
                scores={scores}
                knownSpellNames={spells.map((s) => s.spellName)}
              />
            )}
            {!editor && <ShareSheetButton characterId={characterId} />}
            <Button variant="secondary" icon={<Printer />} onClick={() => window.print()}>Imprimir</Button>
          </div>
        </div>

        {/* Na aba Ficha, o cabeçalho é o da própria ficha. */}
        {mode !== "ficha" && (
          <div className="dsh-hero">
            <Monogram name={characterName} src={portraitUrl} size={64} />
            <div className="dsh-hero__text">
              <h1 className="k-h1">{characterName}</h1>
              <p className="k-text">{[raceName, classDisplay, bgName, `nível ${initial.level}`].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
        )}

        {mode === "editar" ? (
          <SheetEdit
            characterId={characterId}
            characterName={characterName}
            sheet={initial}
            desc={desc}
            portraitUrl={portraitUrl}
            equipment={equipment}    setEquipment={setEquipment}
            spells={spells}          setSpells={setSpells}
            gp={gp} setGp={setGp}
            cp={cp} setCp={setCp}
            sp={sp} setSp={setSp}
            ep={ep} setEp={setEp}
            pp={pp} setPp={setPp}
            isCaster={isCaster}
            classId={cls?.id ?? null}
            patchSheet={patchSheet}
          />
        ) : mode === "ficha" ? (
          <SheetView
            characterName={characterName}
            sheet={initial}
            scores={scores}
            raceName={raceName}
            race={race}
            subrace={subrace}
            cls={cls}
            classDisplay={classDisplay}
            bg={bg}
            bgName={bgName}
            desc={desc}
            portraitUrl={portraitUrl}
            proficientSaves={proficientSaves}
            proficientSkills={proficientSkills}
            expertiseSkills={expertiseSkills}
            hpCurrent={hpCurrent}
            hpTemp={hpTemp}
            coins={{ cp, sp, ep, gp, pp }}
            equipment={equipment}
            spells={spells}
            casting={isCaster ? { ability: spellAbility, dc: spellSaveDCPrint, hit: spellAttackBonusPrint, maxSlots } : null}
          />
        ) : (
          <PlayMode
            characterId={characterId}
            customItems={customItems}
            sheet={initial}
            scores={scores}
            cls={cls}
            bg={bg}
            proficientSaves={proficientSaves}
            proficientSkills={proficientSkills}
            expertiseSkills={expertiseSkills}
            isCaster={isCaster}
            spellConfig={spellConfig}
            maxSlots={maxSlots}
            spells={spells}            setSpells={setSpells}
            spellAbility={spellAbility} setSpellAbility={setSpellAbility}
            hpCurrent={hpCurrent}    setHpCurrent={setHpCurrent}
            hpTemp={hpTemp}          setHpTemp={setHpTemp}
            hitDiceUsed={hitDiceUsed} setHitDiceUsed={setHitDiceUsed}
            dsSuccess={dsSuccess}    setDsSuccess={setDsSuccess}
            dsFailure={dsFailure}    setDsFailure={setDsFailure}
            inspiration={inspiration} setInspiration={setInspiration}
            conditions={conditions}  setConditions={setConditions}
            slotsUsed={slotsUsed}    setSlotsUsed={setSlotsUsed}
            gp={gp} setGp={setGp}
            cp={cp} setCp={setCp}
            sp={sp} setSp={setSp}
            ep={ep} setEp={setEp}
            pp={pp} setPp={setPp}
            equipment={equipment}    setEquipment={setEquipment}
            patchSheet={patchSheet}
          />
        )}

        <Panel title="Gerenciar personagem" pad="tight" eyebrow="Fora do jogo">
          <div className="k-row k-row--between">
            <ExportJsonButton exportUrl={`/api/dnd/characters/${characterId}/export`} characterName={characterName} systemSlug="dnd" />
            <div><DeleteCharacterButton characterId={characterId} characterName={characterName} redirectTo={edition.base} /></div>
          </div>
        </Panel>
      </Page>

      <DndPrintSheet
        characterName={characterName}
        playerName={userName}
        raceName={raceName}
        classDisplay={classDisplay}
        level={initial.level}
        backgroundName={bgName || "—"}
        alignmentLabel={ALIGNMENT_LABELS[initial.alignment ?? ""] ?? initial.alignment ?? "—"}
        xp={initial.xp}
        scores={scores}
        profBonus={PROF_BONUS}
        proficientSaves={proficientSaves}
        proficientSkills={proficientSkills}
        expertiseSkills={expertiseSkills}
        ac={initial.armorClass}
        initiative={initial.initiative}
        speed={initial.speed}
        hpMax={initial.hpMax}
        hpCurrent={hpCurrent}
        hpTemp={hpTemp}
        hitDiceType={`d${hitDieSidesPrint}`}
        hitDiceTotal={initial.level}
        hitDiceAvailable={initial.level - hitDiceUsed}
        deathSavesSuccess={dsSuccess}
        deathSavesFailure={dsFailure}
        inspiration={inspiration}
        weaponAttacks={weaponAttacksPrint}
        equipment={equipment}
        currency={{ cp, sp, ep, gp, pp }}
        features={initial.features}
        armorProficiencies={cls?.armorProficiencies ?? []}
        weaponProficiencies={cls?.weaponProficiencies ?? []}
        toolProficiencies={cls?.toolProficiencies ?? []}
        desc={desc}
        isCaster={isCaster}
        spellAbilityLabel={spellAbility}
        spellSaveDC={spellSaveDCPrint}
        spellAttackBonus={spellAttackBonusPrint}
        maxSlots={maxSlots}
        slotsUsedCount={slotsUsedCountPrint}
        spells={spells}
      />
    </>
  );
}
