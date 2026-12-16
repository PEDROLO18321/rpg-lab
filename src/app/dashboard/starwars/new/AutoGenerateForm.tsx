"use client";

import { useState } from "react";
import { CLASSES } from "@/lib/starwars/classes";
import { generateLevel1Build, pickLevelUpBody, type AutoLevelState } from "@/lib/starwars/autoGenerate";
import { Field, Input, Select } from "@/components/kit";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases } from "@/components/creation/forgePhases";
import { useForge, type ForgeTell } from "@/components/creation/useForge";
import { forgePreview } from "@/lib/starwars/forgePreview";

// Teto de nível pra geração automática: CLASS_LEVEL_CAP (nível máximo de uma
// única classe). Personagens gerados automaticamente não multiclassam nem
// usam níveis Bônus — pra ir além de 40, suba de nível manualmente na ficha.
const MAX_AUTO_LEVEL = 40;

const SELECTABLE_CLASSES = CLASSES.filter((c) => !c.isPathClass && !c.isPropheticClass);

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const [level, setLevel] = useState(1);
  const [charName, setCharName] = useState("");
  const [classId, setClassId] = useState("");

  const phases = forgePhases("starwars", level > 1);
  const { run, error, start } = useForge(phases);
  const loading = run !== null;

  async function generate(tell: ForgeTell) {
    const build = generateLevel1Build({ charName: charName.trim() || undefined, classId: classId || undefined });
    tell.show(forgePreview(build, level));

    const createRes = await fetch("/api/starwars/characters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(build.payload),
    });
    const createJson = await createRes.json();
    if (!createRes.ok) throw new Error(createJson.error ?? "Não foi possível gerar o personagem. Tente de novo.");
    const id: string = createJson.id;

    let state: AutoLevelState = build.initialLevelState;
    const raised: string[] = [];
    while (state.levelInClass < level) {
      const { body, nextState } = pickLevelUpBody(build.classId, state);
      tell.detail(`${nextState.levelInClass} de ${level}`);
      const res = await fetch(`/api/starwars/characters/${id}/levelup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `Falhou ao subir para o nível ${nextState.levelInClass}.`);
      }
      state = nextState;
      const up = [body.mandatoryAttrKey, body.milestoneAttrKey].filter((k): k is string => typeof k === "string");
      if (up.length > 0) { raised.push(...up); tell.show(forgePreview(build, level, raised)); }
    }

    return `/dashboard/starwars/${id}`;
  }

  return (
    <GenerateShell
      system="starwars"
      eyebrow="Star Wars"
      lead="Defina até que nível o personagem deve chegar. O gerador cria o nível 1 pelas regras de Além da Fronteira e sobe um nível por vez até lá."
      noun="personagem"
      cta="Gerar personagem"
      phases={phases}
      run={run}
      error={error}
      onBack={onBack}
      onGenerate={() => start(generate, "Não foi possível gerar o personagem. Tente de novo.")}
    >
      <Field label="Nível final" hint={`De 1 a ${MAX_AUTO_LEVEL}`} htmlFor="sw-gen-level">
        <Input
          id="sw-gen-level"
          type="number"
          numeric
          min={1}
          max={MAX_AUTO_LEVEL}
          value={level}
          onChange={(e) => setLevel(Math.max(1, Math.min(MAX_AUTO_LEVEL, Number(e.target.value) || 1)))}
          disabled={loading}
        />
      </Field>

      <Field label="Nome" hint="Opcional" htmlFor="sw-gen-name">
        <Input
          id="sw-gen-name"
          type="text"
          placeholder="Em branco, o nome é sorteado"
          value={charName}
          onChange={(e) => setCharName(e.target.value)}
          disabled={loading}
          maxLength={60}
        />
      </Field>

      <Field label="Classe" hint="Opcional" htmlFor="sw-gen-class">
        <Select id="sw-gen-class" value={classId} onChange={(e) => setClassId(e.target.value)} disabled={loading}>
          <option value="">Qualquer uma</option>
          {SELECTABLE_CLASSES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </Field>
    </GenerateShell>
  );
}
