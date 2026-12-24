"use client";

import { useState } from "react";
import { ROLES, type RoleKey } from "@/lib/cyberpunk/data";
import { generateEdgerunner, type CreationMethod } from "@/lib/cyberpunk/autoGenerate";
import { forgePreview } from "@/lib/cyberpunk/forgePreview";
import { Field, Input, Select } from "@/components/kit";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases } from "@/components/creation/forgePhases";
import { useForge, type ForgeTell } from "@/components/creation/useForge";
import "./forge.css";

interface Props {
  onBack: () => void;
}

const PHASES = forgePhases("cyberpunk", false);

export function AutoGenerateForm({ onBack }: Props) {
  const [charName, setCharName] = useState("");
  const [role, setRole] = useState<RoleKey | "">("");
  const [method, setMethod] = useState<CreationMethod>("streetrat");

  const { run, error, loading, start } = useForge(PHASES);

  async function generate(tell: ForgeTell) {
    const build = generateEdgerunner({
      name: charName.trim() || undefined,
      role: role || undefined,
      method,
    });
    tell.show(forgePreview(build));

    const res = await fetch("/api/cyberpunk/characters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(build),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "O sorteio não pôde ser salvo. Tente de novo.");
    return `/dashboard/cyberpunk/${json.id}`;
  }

  return (
    <GenerateShell
      system="cyberpunk"
      lead="Atributos, pacote de perícias, passado e kit inicial com ciberware saem sorteados. Tudo pode ser mudado na ficha depois."
      noun="edgerunner"
      cta="Sortear edgerunner"
      phases={PHASES}
      run={run}
      error={error}
      onBack={onBack}
      onGenerate={() => start(generate, "O sorteio não pôde ser salvo. Tente de novo.")}
    >
      <Field label="Nome" hint="Em branco, sorteamos um." htmlFor="cp-auto-name">
        <Input id="cp-auto-name" value={charName} onChange={(e) => setCharName(e.target.value)} maxLength={60} disabled={loading} placeholder="Ex.: Tavi Mendes" />
      </Field>

      <Field label="Papel" hint="Em aleatório, qualquer um dos dez pode sair." htmlFor="cp-auto-role">
        <Select id="cp-auto-role" value={role} onChange={(e) => setRole(e.target.value as RoleKey | "")} disabled={loading}>
          <option value="">Aleatório</option>
          {ROLES.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
        </Select>
      </Field>

      <Field label="Como sortear os atributos" htmlFor="cp-auto-method">
        <Select id="cp-auto-method" value={method} onChange={(e) => setMethod(e.target.value as CreationMethod)} disabled={loading}>
          <option value="streetrat">Streetrat: uma linha inteira da tabela do papel</option>
          <option value="edgerunner">Edgerunner: um d10 para cada atributo</option>
        </Select>
      </Field>
    </GenerateShell>
  );
}
