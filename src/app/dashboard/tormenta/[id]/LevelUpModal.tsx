"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, type AttrKey, type TormentaAttrs } from "@/lib/tormenta/data";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { resolveKeyAttribute } from "@/lib/tormenta/creation";
import {
  buildLevelUpPlan, computePvMax, computePmMax, canIncreaseAttribute, patamarDoNivel,
  nextAttributeIncreaseAmount, type ChosenPower,
} from "@/lib/tormenta/leveling";
import { parseJsonField } from "@/lib/characterTransfer";
import { LevelUpDone, LevelUpShell, LvAttr, LvChip, LvFeature, LvOption, LvSection, type LevelGain } from "@/components/levelup/LevelUpShell";
import { getAvailablePowers, getFeaturesAtLevel, type PowerCategory } from "@/lib/tormenta/powers/registry";
import { computeTormentaDefense } from "@/lib/tormenta/items";
import { maxSpellCircle } from "@/lib/tormenta/spells";
import { equippedArmor, findPower, learnableSpells, unmetRequirements } from "@/lib/tormenta/sheetRules";

const CATEGORY_LABEL: Record<PowerCategory | "todos", string> = {
  todos: "Todos", classe: "De Classe", combate: "Combate", destino: "Destino",
  magia: "Magia", tormenta: "Ruína", concedido: "Concedido",
};

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyChar = any;

function parse<T>(raw: unknown, fallback: T): T {
  return parseJsonField<T>(raw, fallback);
}

export function LevelUpModal({ character, onClose }: { character: AnyChar; onClose: () => void }) {
  const router = useRouter();
  const sheet = character.tormentaSheet;
  const cls = CLASS_BY_ID[sheet.className];
  const plan = buildLevelUpPlan(cls.id, sheet.path, sheet.level);

  const [powerId, setPowerId] = useState<string | null>(null);
  const [attrKey, setAttrKey] = useState<AttrKey | null>(null);
  const [category, setCategory] = useState<PowerCategory | "todos">("classe");
  const [spellPicks, setSpellPicks] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const existingPowers: ChosenPower[] = parse(sheet.powers, []);
  const spellsKnown: string[] = parse(sheet.spellsKnown, []);
  const schoolsChosen: string[] = parse(sheet.schoolsChosen, []);
  const equipment: string[] = parse(sheet.equipment, []);

  // No 20º nível a ficha nem mostra o botão.
  if (!plan) return null;

  // Tradição da classe + universais, até o círculo do novo nível.
  const eligibleSpells = plan.spellsGained > 0 ? learnableSpells(cls.id, plan.toLevel, schoolsChosen, spellsKnown) : [];

  const currentAttrs: TormentaAttrs = { for: sheet.forca, des: sheet.des, con: sheet.con, int: sheet.int, sab: sheet.sab, car: sheet.car };
  const available = getAvailablePowers(cls.id);
  const chosenPower = available.find((p) => p.id === powerId) ?? null;
  const isAttrIncrease = chosenPower?.special === "attribute-increase";
  const attrAmount = attrKey ? nextAttributeIncreaseAmount(existingPowers, attrKey) : null;

  const newAttrs: TormentaAttrs = { ...currentAttrs };
  if (isAttrIncrease && attrKey && attrAmount) newAttrs[attrKey] = newAttrs[attrKey] + attrAmount;

  // JdA: o valor do atributo entra direto.
  const spellKeyAttr = resolveKeyAttribute(cls.id, sheet.path);
  const newPvMax = computePvMax(cls.id, plan.toLevel, newAttrs.con);
  const newPmMax = computePmMax(cls.id, plan.toLevel, spellKeyAttr ? newAttrs[spellKeyAttr] : 0);
  const dPv = newPvMax - sheet.pvMax;
  const dPm = newPmMax - sheet.pmMax;

  const { armorId, shieldId } = equippedArmor(equipment);
  const newDefense = computeTormentaDefense(newAttrs.des, armorId, shieldId);
  const dDefense = newDefense - sheet.defense;

  const fixedFeatures = getFeaturesAtLevel(cls.id, plan.toLevel);

  const maxCircle = maxSpellCircle(cls.id, plan.toLevel);
  const patamar = patamarDoNivel(plan.toLevel);

  const ownedIds = new Set(existingPowers.flatMap((p) => [p.id, findPower(p)?.id ?? p.id]));
  const reqCtx = {
    attrs: currentAttrs,
    trained: parse<Record<string, boolean>>(sheet.skills, {}),
    level: plan.toLevel,
    owned: existingPowers,
    godId: sheet.godId ?? null,
  };
  const unmetOf = (p: (typeof available)[number]) => (p.special === "attribute-increase" ? [] : unmetRequirements(p, reqCtx));
  const categories: (PowerCategory | "todos")[] = ["todos", "classe", "combate", "destino", "magia", "tormenta", "concedido"];
  const visiblePowers = available.filter((p) => {
    if (category !== "todos" && p.category !== category) return false;
    if (p.special === "attribute-increase") return true;
    const repeatable = /várias vezes|quantas vezes|outras vezes/i.test(p.description);
    return repeatable || !ownedIds.has(p.id);
  });

  const attrPending = isAttrIncrease && !attrKey;
  const powerOK = !!chosenPower && unmetOf(chosenPower).length === 0 && (!isAttrIncrease || (!!attrKey && canIncreaseAttribute(existingPowers, attrKey, plan.toLevel)));
  const spellsOK = spellPicks.length === plan.spellsGained;
  const canConfirm = powerOK && spellsOK && !saving;
  const pending = !chosenPower ? "um poder" : attrPending ? "o atributo que sobe" : !spellsOK ? "as magias" : null;

  async function confirm() {
    if (!chosenPower) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/tormenta/characters/${character.id}/levelup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ powerId: chosenPower.id, attrKey: isAttrIncrease ? attrKey : undefined, newSpells: spellPicks }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Não foi possível evoluir. Tente de novo.");
      }
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível evoluir. Tente de novo.");
      setSaving(false);
    }
  }

  const delta = (n: number) => (n === 0 ? undefined : `${n > 0 ? "+" : "−"}${Math.abs(n)}`);
  const gains: LevelGain[] = [
    { label: "Pontos de Vida", value: newPvMax, delta: delta(dPv), tone: "hp" },
    { label: "Pontos de Mana", value: newPmMax, delta: delta(dPm), tone: "energy" },
    { label: "Defesa", value: newDefense, delta: delta(dDefense) },
  ];
  const automatic = (
    <>
      {plan.circleUnlocked && <LvFeature name={`${plan.circleUnlocked}º círculo`}>Você já pode aprender e lançar magias deste círculo.</LvFeature>}
      {fixedFeatures.map((f) => <LvFeature key={f.name} name={f.name}>{f.description}</LvFeature>)}
    </>
  );

  if (done && chosenPower) {
    return (
      <LevelUpDone
        system="tormenta" kicker={cls.name} value={String(plan.toLevel)} title={`Nível ${plan.toLevel} alcançado`} gains={gains}
        onClose={() => { onClose(); router.refresh(); }}
      >
        <ul className="lv-feats">
          <LvFeature name={chosenPower.name}>
            {isAttrIncrease && attrKey ? `${ATTR_LABEL[attrKey]} ${currentAttrs[attrKey]} → ${newAttrs[attrKey]}` : chosenPower.description}
          </LvFeature>
          {spellPicks.length > 0 && (
            <LvFeature name="Magias aprendidas">{eligibleSpells.filter((sp) => spellPicks.includes(sp.id)).map((sp) => sp.name).join(", ")}</LvFeature>
          )}
          {automatic}
        </ul>
      </LevelUpDone>
    );
  }

  return (
    <LevelUpShell
      system="tormenta" kicker={`${cls.name} · subir de nível`} from={`Nível ${plan.fromLevel}`} to={String(plan.toLevel)} gains={gains}
      pending={pending} confirmLabel={`Evoluir para o nível ${plan.toLevel}`} savingLabel="Evoluindo…"
      canConfirm={canConfirm} saving={saving} error={error} onConfirm={confirm} onClose={onClose}
    >
      {(plan.circleUnlocked || fixedFeatures.length > 0) && <LvSection title="Você já ganha"><ul className="lv-feats">{automatic}</ul></LvSection>}

      <LvSection title="Escolha um poder" hint="Da sua classe ou geral: combate, destino, magia, Ruína ou concedido." count={[chosenPower ? 1 : 0, 1]} picked={chosenPower?.name}>
        <div className="lv-chips">
          {categories.map((c) => <LvChip key={c} on={category === c} onClick={() => setCategory(c)}>{CATEGORY_LABEL[c]}</LvChip>)}
        </div>
        {visiblePowers.length === 0 ? <p className="k-text">Nenhum poder nesta categoria.</p> : (
          <div className="lv-grid lv-grid--scroll">
            {visiblePowers.map((p) => {
              const unmet = unmetOf(p);
              return (
                <LvOption
                  key={p.id} on={powerId === p.id} disabled={unmet.length > 0} name={p.name}
                  note={p.prerequisite !== "—" ? `Pré-requisito: ${p.prerequisite}` : undefined} locked={unmet.length > 0 ? `Falta ${unmet.join(", ")}` : undefined}
                  onClick={() => { setPowerId(p.id); if (p.special !== "attribute-increase") setAttrKey(null); }}
                >
                  {p.description}
                </LvOption>
              );
            })}
          </div>
        )}
      </LvSection>

      {isAttrIncrease && (
        <LvSection title="Atributo que sobe" hint={`Cada atributo sobe uma vez por patamar (este é o ${patamar}º).`} count={[attrKey ? 1 : 0, 1]}>
          <div className="lv-attrs" style={{ "--n": ATTR_KEYS.length } as CSSProperties}>
            {ATTR_KEYS.map((k) => {
              const allowed = canIncreaseAttribute(existingPowers, k, plan.toLevel);
              return (
                <LvAttr
                  key={k} on={attrKey === k} disabled={!allowed} onClick={() => setAttrKey(k)} abbr={ATTR_ABBR[k]} name={ATTR_LABEL[k]}
                  value={currentAttrs[k]} next={currentAttrs[k] + nextAttributeIncreaseAmount(existingPowers, k)}
                  tooltip={allowed ? undefined : `${ATTR_LABEL[k]} já subiu neste patamar`}
                />
              );
            })}
          </div>
        </LvSection>
      )}

      {plan.spellsGained > 0 && (
        <LvSection
          title="Novas magias" hint={`Até o ${maxCircle}º círculo.`} count={[spellPicks.length, plan.spellsGained]}
          picked={eligibleSpells.filter((sp) => spellPicks.includes(sp.id)).map((sp) => sp.name).join(", ") || undefined}
        >
          <div className="lv-grid lv-grid--scroll">
            {eligibleSpells.map((sp) => {
              const on = spellPicks.includes(sp.id);
              return (
                <LvOption
                  key={sp.id} on={on} disabled={!on && spellPicks.length >= plan.spellsGained} name={sp.name} tag={`${sp.circle}º círculo`} note={sp.school}
                  onClick={() => setSpellPicks(on ? spellPicks.filter((x) => x !== sp.id) : [...spellPicks, sp.id])}
                >
                  {sp.description}
                </LvOption>
              );
            })}
          </div>
        </LvSection>
      )}
    </LevelUpShell>
  );
}
