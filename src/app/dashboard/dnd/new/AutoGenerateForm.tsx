"use client";

import { useState } from "react";
import { useDndEdition } from "@/lib/dnd/edition";
import { useBook } from "@/lib/dnd/bookContext";
import { MAX_LEVEL } from "@/lib/dnd/leveling";
import { Field, Input, Select } from "@/components/kit";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases } from "@/components/creation/forgePhases";
import { useForge, type ForgeTell } from "@/components/creation/useForge";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const edition = useDndEdition();
  const book = useBook();
  const [level, setLevel] = useState(1);
  const [charName, setCharName] = useState("");
  const [classId, setClassId] = useState("");

  const phases = forgePhases("dnd", level > 1);
  const { run, error, loading, start } = useForge(phases);

  async function generate(tell: ForgeTell) {
    const res = await fetch(`/api/dnd/characters/auto?system=${edition.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        level,
        charName: charName.trim() || undefined,
        classId: classId || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "O gerador não conseguiu montar o personagem.");
    if (json.preview) tell.show(json.preview);
    return `${edition.base}/${json.id}`;
  }

  return (
    <GenerateShell
      system={edition.id}
      lead="Defina só o que importa. O que ficar em branco, o gerador resolve rolando os dados."
      noun="personagem"
      cta="Sortear personagem"
      phases={phases}
      run={run}
      error={error}
      onBack={onBack}
      onGenerate={() => start(generate, "O gerador não conseguiu montar o personagem. Tente de novo.")}
    >
      <Field label="Nível" htmlFor="auto-level" hint={`De 1 a ${MAX_LEVEL}. Acima do 1º, o personagem é evoluído nível a nível.`}>
        <Input
          id="auto-level"
          numeric
          type="number"
          min={1}
          max={MAX_LEVEL}
          value={level}
          onChange={(e) => setLevel(Math.max(1, Math.min(MAX_LEVEL, Number(e.target.value) || 1)))}
          disabled={loading}
        />
      </Field>
      <Field label="Nome (opcional)" htmlFor="auto-name">
        <Input
          id="auto-name"
          type="text"
          placeholder="Em branco, o nome é sorteado"
          value={charName}
          onChange={(e) => setCharName(e.target.value)}
          disabled={loading}
          maxLength={60}
        />
      </Field>
      <Field label="Classe (opcional)" htmlFor="auto-class">
        <Select id="auto-class" value={classId} onChange={(e) => setClassId(e.target.value)} disabled={loading}>
          <option value="">Qualquer uma</option>
          {book.classes.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </Select>
      </Field>
    </GenerateShell>
  );
}
