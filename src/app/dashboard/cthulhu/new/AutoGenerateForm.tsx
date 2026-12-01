"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OCCUPATIONS } from "@/lib/cthulhu/data";
import { generateInvestigator } from "@/lib/cthulhu/autoGenerate";
import { Field } from "@/components/ui/Field";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const router = useRouter();
  const [charName, setCharName] = useState("");
  const [occupationId, setOccupationId] = useState("");
  const [era, setEra] = useState<"1920s" | "modern">("1920s");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    const shown = minDelay();
    try {
      const build = generateInvestigator({
        charName: charName.trim() || undefined,
        occupationId: occupationId || undefined,
        era,
      });

      const res = await fetch("/api/cthulhu/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao gerar investigador");
      await shown;
      router.push(`/dashboard/cthulhu/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar investigador");
      setLoading(false);
    }
  }

  return (
    <GenerateShell
      system="cthulhu"
      eyebrow="Call of Cthulhu"
      lead="Call of Cthulhu não usa níveis: o investigador nasce pronto para jogar, com características roladas, ocupação, perícias, antecedentes e equipamento da era."
      noun="investigador"
      cta="Gerar Investigador"
      phases={forgePhases("cthulhu", false)}
      loading={loading}
      error={error}
      onBack={onBack}
      onGenerate={generate}
    >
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
        <Field label={<>Ocupação <small>· opcional</small></>} className="gen__label"><select
          className="ui-input"
          value={occupationId}
          onChange={(e) => setOccupationId(e.target.value)}
          disabled={loading}
        >
          <option value="">Aleatória</option>
          {OCCUPATIONS.map((o) => (
            <option key={o.id} value={o.id}>{o.name}</option>
          ))}
        </select></Field>
      </div>

      <div className="gen__field">
        <Field label="Era" className="gen__label"><select
          className="ui-input"
          value={era}
          onChange={(e) => setEra(e.target.value as "1920s" | "modern")}
          disabled={loading}
        >
          <option value="1920s">1920s</option>
          <option value="modern">Era Moderna</option>
        </select></Field>
      </div>
    </GenerateShell>
  );
}
