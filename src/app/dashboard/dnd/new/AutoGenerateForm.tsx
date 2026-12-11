"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES } from "@/lib/dnd/classes";
import { MAX_LEVEL } from "@/lib/dnd/leveling";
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
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    const shown = minDelay();
    try {
      const res = await fetch("/api/dnd/characters/auto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          charName: charName.trim() || undefined,
          classId: classId || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao gerar personagem");
      await shown;
      router.push(`/dashboard/dnd/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar personagem");
      setLoading(false);
    }
  }

  return (
    <GenerateShell
      system="dnd"
      eyebrow="5ª Edição (SRD)"
      lead="Escolha o nível e, se quiser, o nome e a classe. O gerador monta um personagem completo e válido pelas regras da 5ª edição, já progredido até o nível pedido."
      noun="personagem"
      cta="Gerar Personagem"
      phases={forgePhases("dnd", level > 1)}
      loading={loading}
      detail={level > 1 ? `Até o nível ${level}` : null}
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
