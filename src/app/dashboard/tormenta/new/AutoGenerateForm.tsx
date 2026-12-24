"use client";

import { useState } from "react";
import { CLASSES } from "@/lib/tormenta/classes";
import { MAX_LEVEL, buildLevelUpPlan, nextAttributeIncreaseAmount, type ChosenPower } from "@/lib/tormenta/leveling";
import { finalAttrsFor } from "@/lib/tormenta/creation";
import { generateLevel1Build, pickLevelUpChoice, trainedFromBuild } from "@/lib/tormenta/autoGenerate";
import { forgePreview } from "@/lib/tormenta/forgePreview";
import type { TormentaAttrs } from "@/lib/tormenta/data";
import { Field, Input, Select } from "@/components/kit";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases } from "@/components/creation/forgePhases";
import { useForge, type ForgeTell } from "@/components/creation/useForge";
import "./forja.css";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const [level, setLevel] = useState(1);
  const [charName, setCharName] = useState("");
  const [classId, setClassId] = useState("");

  const phases = forgePhases("tormenta", level > 1);
  const { run, error, loading, start } = useForge(phases);

  async function generate(tell: ForgeTell) {
    const build = generateLevel1Build({ charName: charName.trim() || undefined, classId: classId || undefined });
    tell.show(forgePreview(build, level));

    const createRes = await fetch("/api/tormenta/characters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(build),
    });
    const createJson = await createRes.json();
    if (!createRes.ok) throw new Error(createJson.error ?? "Não foi possível sortear o herói.");
    const id: string = createJson.id;

    if (level > 1) {
      let attrs: TormentaAttrs = finalAttrsFor(build.attrBases, build.raceId, build);
      let existingPowers: ChosenPower[] = [];
      let spellsKnown: string[] = [...build.selectedSpells];
      const schoolsChosen = build.schoolsChosen ?? [];
      let currentLevel = 1;
      const levelCtx = { trained: trainedFromBuild(build), godId: build.godId ?? null };

      while (currentLevel < level) {
        const plan = buildLevelUpPlan(build.classId, build.pathId ?? null, currentLevel);
        if (!plan) break;
        tell.detail(`${plan.toLevel} de ${level}`);

        const choice = pickLevelUpChoice(build.classId, build.pathId ?? null, plan, attrs, existingPowers, spellsKnown, schoolsChosen, levelCtx);

        const res = await fetch(`/api/tormenta/characters/${id}/levelup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ powerId: choice.power.id, attrKey: choice.attrKey, newSpells: choice.newSpells }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? `Não foi possível chegar ao nível ${plan.toLevel}.`);
        }

        if (choice.attrKey) {
          const amt = nextAttributeIncreaseAmount(existingPowers, choice.attrKey);
          attrs = { ...attrs, [choice.attrKey]: attrs[choice.attrKey] + amt };
          tell.show(forgePreview(build, level, attrs));
        }
        existingPowers = [
          ...existingPowers,
          {
            level: plan.toLevel, id: choice.power.id, name: choice.power.name, category: choice.power.category,
            description: choice.power.description, prerequisite: choice.power.prerequisite,
            classId: choice.power.classId, attrKey: choice.attrKey,
          },
        ];
        spellsKnown = [...spellsKnown, ...choice.newSpells];
        currentLevel = plan.toLevel;
      }
    }

    return `/dashboard/tormenta/${id}`;
  }

  return (
    <GenerateShell
      system="tormenta"
      lead="O gerador monta um aventureiro pelas regras do sistema e o faz subir nível a nível até onde você pedir."
      noun="herói"
      cta="Sortear herói"
      phases={phases}
      run={run}
      error={error && `${error} Tente sortear de novo.`}
      onBack={onBack}
      onGenerate={() => start(generate, "Não foi possível sortear o herói.")}
    >
      <Field label={`Nível (1 a ${MAX_LEVEL})`} htmlFor="tf-gen-nivel">
        <Input
          id="tf-gen-nivel"
          numeric
          type="number"
          min={1}
          max={MAX_LEVEL}
          value={level}
          onChange={(e) => setLevel(Math.max(1, Math.min(MAX_LEVEL, Number(e.target.value) || 1)))}
          disabled={loading}
        />
      </Field>
      <Field label="Nome (opcional)" htmlFor="tf-gen-nome">
        <Input id="tf-gen-nome" placeholder="Deixe vazio para sortear" value={charName} onChange={(e) => setCharName(e.target.value)} disabled={loading} maxLength={60} />
      </Field>
      <Field label="Classe (opcional)" htmlFor="tf-gen-classe">
        <Select id="tf-gen-classe" value={classId} onChange={(e) => setClassId(e.target.value)} disabled={loading}>
          <option value="">Qualquer uma</option>
          {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>
    </GenerateShell>
  );
}
