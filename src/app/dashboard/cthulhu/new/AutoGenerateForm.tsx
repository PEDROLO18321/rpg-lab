"use client";

import { useState } from "react";
import { OCCUPATIONS } from "@/lib/cthulhu/data";
import { generateInvestigator } from "@/lib/cthulhu/autoGenerate";
import { forgePreview } from "@/lib/cthulhu/forgePreview";
import { Field, Input, Segmented, Select } from "@/components/kit";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases } from "@/components/creation/forgePhases";
import { useForge, type ForgeTell } from "@/components/creation/useForge";
import "./forja.css";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const [charName, setCharName] = useState("");
  const [occupationId, setOccupationId] = useState("");
  const [era, setEra] = useState<"1920s" | "modern">("1920s");

  const phases = forgePhases("cthulhu", false);
  const { run, error, loading, start } = useForge(phases);

  async function generate(tell: ForgeTell) {
    const build = generateInvestigator({
      charName: charName.trim() || undefined,
      occupationId: occupationId || undefined,
      era,
    });
    tell.show(forgePreview(build));

    const res = await fetch("/api/cthulhu/characters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(build),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Erro ao gerar investigador");
    return `/dashboard/cthulhu/${json.id}`;
  }

  return (
    <GenerateShell
      system="cthulhu"
      lead="O sorteio rola as características, escolhe ocupação e perícias e já equipa o investigador para a era que você marcar."
      noun="investigador"
      cta="Sortear investigador"
      phases={phases}
      run={run}
      error={error}
      onBack={onBack}
      onGenerate={() => start(generate, "Erro ao gerar investigador")}
    >
      <Field label="Nome" htmlFor="cg-name" hint="Vazio: o sorteio escolhe um.">
        <Input id="cg-name" value={charName} onChange={(e) => setCharName(e.target.value)} disabled={loading} maxLength={60} placeholder="Ex.: Henry Armitage" />
      </Field>
      <Field label="Ocupação" htmlFor="cg-occ" hint="Aleatória, a menos que você escolha.">
        <Select id="cg-occ" value={occupationId} onChange={(e) => setOccupationId(e.target.value)} disabled={loading}>
          <option value="">Sortear a ocupação</option>
          {OCCUPATIONS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </Select>
      </Field>
      <div className="k-field">
        <span className="k-field__label">Era</span>
        <Segmented
          label="Era da campanha"
          value={era}
          onChange={setEra}
          options={[{ id: "1920s", label: "Anos 1920" }, { id: "modern", label: "Era moderna" }]}
        />
      </div>
    </GenerateShell>
  );
}
