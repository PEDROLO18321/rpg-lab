"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, type AttrKey, type TormentaAttrs } from "@/lib/tormenta/data";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { resolveKeyAttribute } from "@/lib/tormenta/creation";
import {
  buildLevelUpPlan, computePvMax, computePmMax, canIncreaseAttribute, patamarDoNivel,
  nextAttributeIncreaseAmount, type ChosenPower,
} from "@/lib/tormenta/leveling";
import { parseJsonField } from "@/lib/characterTransfer";
import { Badge, Button, Chip, Dialog, Note, Orb, Pick, Stat } from "@/components/kit";
import "./ficha.css";
import "../new/forja.css";
import { getAvailablePowers, getFeaturesAtLevel, type PowerCategory } from "@/lib/tormenta/powers/registry";
import { computeTormentaDefense } from "@/lib/tormenta/items";
import { maxSpellCircle } from "@/lib/tormenta/spells";
import { equippedArmor, findPower, learnableSpells, unmetRequirements } from "@/lib/tormenta/sheetRules";

const CATEGORY_LABEL: Record<PowerCategory | "todos", string> = {
  todos: "Todos", classe: "De Classe", combate: "Combate", destino: "Destino",
  magia: "Magia", tormenta: "Tormenta", concedido: "Concedido",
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
  const pending = !chosenPower ? "escolher um poder" : attrPending ? "o atributo que sobe" : !spellsOK ? "escolher as magias" : null;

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
  const gains = [
    { label: "PV", value: newPvMax, delta: delta(dPv) },
    { label: "PM", value: newPmMax, delta: delta(dPm) },
    { label: "Defesa", value: newDefense, delta: delta(dDefense) },
  ];
  const gainsRow = (
    <div className="tfi-lv-gains">
      {gains.map((g) => <Stat key={g.label} label={g.label} value={g.value} sub={g.delta} accent={!!g.delta} />)}
    </div>
  );
  const automatic = (
    <>
      {plan.circleUnlocked && <Feature name={`${plan.circleUnlocked}º círculo`}>Você já pode aprender e lançar magias deste círculo.</Feature>}
      {fixedFeatures.map((f) => <Feature key={f.name} name={f.name}>{f.description}</Feature>)}
    </>
  );
  const hasAutomatic = !!plan.circleUnlocked || fixedFeatures.length > 0;

  if (done && chosenPower) {
    const fechar = () => { onClose(); router.refresh(); };
    return (
      <Dialog
        open
        onClose={fechar}
        title={`${cls.name} chegou ao nível ${plan.toLevel}`}
        size="lg"
        footer={<Button variant="primary" onClick={fechar}>Voltar à ficha</Button>}
      >
        <div className="k-stack">
          {gainsRow}
          <ul className="tfi-lv-feats">
            <Feature name={chosenPower.name}>
              {isAttrIncrease && attrKey ? `${ATTR_LABEL[attrKey]} ${currentAttrs[attrKey]} → ${newAttrs[attrKey]}` : chosenPower.description}
            </Feature>
            {spellPicks.length > 0 && (
              <Feature name="Magias aprendidas">{eligibleSpells.filter((sp) => spellPicks.includes(sp.id)).map((sp) => sp.name).join(", ")}</Feature>
            )}
            {automatic}
          </ul>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={`Evoluir ${cls.name}: nível ${plan.fromLevel} → ${plan.toLevel}`}
      footer={
        <>
          <span className="tfi-hint">{pending ? <>Falta: {pending}.</> : "Tudo escolhido."}</span>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button variant="brand" onClick={confirm} disabled={!canConfirm}>{saving ? "Evoluindo…" : `Evoluir para o nível ${plan.toLevel}`}</Button>
        </>
      }
    >
      <div className="k-stack">
        <Section titulo="Como a ficha fica">{gainsRow}</Section>
        {error && <Note tone="bad">{error}</Note>}

        {hasAutomatic && <Section titulo="Você já ganha"><ul className="tfi-lv-feats">{automatic}</ul></Section>}

        <Section titulo="Escolha um poder" dica="Da sua classe ou geral: combate, destino, magia, Tormenta ou concedido." badge={chosenPower ? "1/1" : "0/1"} ok={!!chosenPower}>
          <div className="tfi-lv-cats">
            {categories.map((c) => <Chip key={c} on={category === c} onClick={() => setCategory(c)}>{CATEGORY_LABEL[c]}</Chip>)}
          </div>
          {visiblePowers.length === 0 ? <p className="k-text">Nenhum poder nesta categoria.</p> : (
            <div className="tfi-lv-list">
              {visiblePowers.map((p) => {
                const unmet = unmetOf(p);
                return (
                  <Pick
                    key={p.id}
                    selected={powerId === p.id}
                    disabled={unmet.length > 0}
                    onClick={() => { setPowerId(p.id); if (p.special !== "attribute-increase") setAttrKey(null); }}
                    className="tf-opt"
                  >
                    <span className="tf-opt__title">{p.name}</span>
                    <span className="tf-opt__text">{p.description}</span>
                    {p.prerequisite !== "—" && <span className="tf-opt__meta">Pré-requisito: {p.prerequisite}</span>}
                    {unmet.length > 0 && <span className="tfi-lv-locked">Falta: {unmet.join(", ")}</span>}
                  </Pick>
                );
              })}
            </div>
          )}
        </Section>

        {isAttrIncrease && (
          <Section titulo="Atributo que sobe" dica={`Cada atributo sobe uma vez por patamar (este é o ${patamar}º).`} badge={attrKey ? "1/1" : "0/1"} ok={!!attrKey}>
            <div className="tfi-lv-attrs">
              {ATTR_KEYS.map((k) => {
                const allowed = canIncreaseAttribute(existingPowers, k, plan.toLevel);
                return (
                  <Pick
                    key={k}
                    selected={attrKey === k}
                    disabled={!allowed}
                    onClick={() => setAttrKey(k)}
                    title={allowed ? undefined : `${ATTR_LABEL[k]} já subiu neste patamar`}
                    style={{ alignItems: "center", textAlign: "center" }}
                  >
                    <Orb label={ATTR_ABBR[k]} value={currentAttrs[k]} mod={`→ ${currentAttrs[k] + nextAttributeIncreaseAmount(existingPowers, k)}`} />
                  </Pick>
                );
              })}
            </div>
          </Section>
        )}

        {plan.spellsGained > 0 && (
          <Section titulo="Novas magias" dica={`Até o ${maxCircle}º círculo.`} badge={`${spellPicks.length}/${plan.spellsGained}`} ok={spellsOK}>
            <div className="tfi-lv-list">
              {eligibleSpells.map((sp) => {
                const on = spellPicks.includes(sp.id);
                return (
                  <Pick
                    key={sp.id}
                    selected={on}
                    disabled={!on && spellPicks.length >= plan.spellsGained}
                    onClick={() => setSpellPicks(on ? spellPicks.filter((x) => x !== sp.id) : [...spellPicks, sp.id])}
                    className="tf-opt"
                  >
                    <span className="tf-opt__title">{sp.name}</span>
                    <span className="tf-opt__meta">{sp.circle}º · {sp.school}</span>
                    <span className="tf-opt__text">{sp.description}</span>
                  </Pick>
                );
              })}
            </div>
          </Section>
        )}
      </div>
    </Dialog>
  );
}

function Feature({ name, children }: { name: string; children: ReactNode }) {
  return <li><b>{name}</b><span>{children}</span></li>;
}

function Section({ titulo, dica, badge, ok, children }: { titulo: string; dica?: string; badge?: string; ok?: boolean; children: ReactNode }) {
  return (
    <section className="k-stack">
      <div className="k-row k-row--between">
        <h3 className="k-h3">{titulo}</h3>
        {badge && <Badge tone={ok ? "good" : "accent"}>{badge}</Badge>}
      </div>
      {dica && <p className="k-small">{dica}</p>}
      {children}
    </section>
  );
}
