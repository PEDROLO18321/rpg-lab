"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES } from "@/lib/starwars/classes";
import { generateLevel1Build, pickLevelUpBody, type AutoLevelState } from "@/lib/starwars/autoGenerate";
import { Field, Input, Select } from "@/components/kit";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";

// Teto de nível pra geração automática: CLASS_LEVEL_CAP (nível máximo de uma
// única classe). Personagens gerados automaticamente não multiclassam nem
// usam níveis Bônus — pra ir além de 40, suba de nível manualmente na ficha.
const MAX_AUTO_LEVEL = 40;

const SELECTABLE_CLASSES = CLASSES.filter((c) => !c.isPathClass && !c.isPropheticClass);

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

      const createRes = await fetch("/api/starwars/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build.payload),
      });
      const createJson = await createRes.json();
      if (!createRes.ok) throw new Error(createJson.error ?? "Não foi possível gerar o personagem. Tente de novo.");
      const id: string = createJson.id;

      let state: AutoLevelState = build.initialLevelState;
      while (state.levelInClass < level) {
        const { body, nextState } = pickLevelUpBody(build.classId, state);
        setDetail(`Subindo: nível ${nextState.levelInClass} de ${level}`);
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
      }

      await shown;
      router.push(`/dashboard/starwars/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível gerar o personagem. Tente de novo.");
      setLoading(false);
    }
  }

  return (
    <GenerateShell
      system="starwars"
      eyebrow="Star Wars"
      lead="Defina até que nível o personagem deve chegar. O gerador cria o nível 1 pelas regras de Além da Fronteira e sobe um nível por vez até lá."
      noun="personagem"
      cta="Gerar personagem"
      phases={forgePhases("starwars", level > 1)}
      loading={loading}
      detail={detail}
      error={error}
      onBack={onBack}
      onGenerate={generate}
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
