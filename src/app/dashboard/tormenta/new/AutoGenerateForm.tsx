"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES } from "@/lib/tormenta/classes";
import { MAX_LEVEL, buildLevelUpPlan, nextAttributeIncreaseAmount, type ChosenPower } from "@/lib/tormenta/leveling";
import { finalAttrsFor } from "@/lib/tormenta/creation";
import { generateLevel1Build, pickLevelUpChoice, trainedFromBuild } from "@/lib/tormenta/autoGenerate";
import type { TormentaAttrs } from "@/lib/tormenta/data";
import { Field } from "@/components/ui/Field";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const router = useRouter();
  const [level, setLevel] = useState(1);
  const [charName, setCharName] = useState("");
  const [classId, setClassId] = useState("");
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    setDetail(null);
    const shown = minDelay();
    try {
      const build = generateLevel1Build({ charName: charName.trim() || undefined, classId: classId || undefined });

      const createRes = await fetch("/api/tormenta/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build),
      });
      const createJson = await createRes.json();
      if (!createRes.ok) throw new Error(createJson.error ?? "Erro ao gerar herói");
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
          setDetail(`Nível ${plan.toLevel} de ${level}`);

          const choice = pickLevelUpChoice(build.classId, build.pathId ?? null, plan, attrs, existingPowers, spellsKnown, schoolsChosen, levelCtx);

          const res = await fetch(`/api/tormenta/characters/${id}/levelup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ powerId: choice.power.id, attrKey: choice.attrKey, newSpells: choice.newSpells }),
          });
          if (!res.ok) {
            const j = await res.json().catch(() => ({}));
            throw new Error(j.error ?? `Erro ao subir para o nível ${plan.toLevel}`);
          }

          if (choice.attrKey) {
            const amt = nextAttributeIncreaseAmount(existingPowers, choice.attrKey);
            attrs = { ...attrs, [choice.attrKey]: attrs[choice.attrKey] + amt };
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

      await shown;
      router.push(`/dashboard/tormenta/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar herói");
      setLoading(false);
    }
  }

  return (
    <GenerateShell
      system="tormenta"
      eyebrow="Tormenta 20"
      lead="Escolha o nível e, se quiser, o nome e a classe. O gerador cria um herói de Arton completo pelas regras do Jogo do Ano e sobe nível a nível até onde você pediu."
      noun="herói"
      cta="Gerar Herói"
      phases={forgePhases("tormenta", level > 1)}
      loading={loading}
      detail={detail}
      error={error}
      onBack={onBack}
      onGenerate={generate}
    >
      <div className="gen__field">
        <Field label={<>Nível <small>· 1 a {MAX_LEVEL}</small></>} className="gen__label"><input
          className="ui-input"
          type="number"
          min={1}
          max={MAX_LEVEL}
          value={level}
          onChange={(e) => setLevel(Math.max(1, Math.min(MAX_LEVEL, Number(e.target.value) || 1)))}
          disabled={loading}
        /></Field>
      </div>

      <div className="gen__field">
        <Field label={<>Nome <small>· opcional</small></>} className="gen__label"><input
          className="ui-input"
          type="text"
          placeholder="Deixe em branco para sortear"
          value={charName}
          onChange={(e) => setCharName(e.target.value)}
          disabled={loading}
          maxLength={60}
        /></Field>
      </div>

      <div className="gen__field">
        <Field label={<>Classe <small>· opcional</small></>} className="gen__label"><select
          className="ui-input"
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          disabled={loading}
        >
          <option value="">Aleatória</option>
          {CLASSES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select></Field>
      </div>
    </GenerateShell>
  );
}
