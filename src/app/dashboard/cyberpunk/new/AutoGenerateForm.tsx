"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLES, type RoleKey } from "@/lib/cyberpunk/data";
import { generateEdgerunner, type CreationMethod } from "@/lib/cyberpunk/autoGenerate";
import { Field } from "@/components/ui/Field";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const router = useRouter();
  const [charName, setCharName] = useState("");
  const [role, setRole] = useState<RoleKey | "">("");
  const [method, setMethod] = useState<CreationMethod>("streetrat");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    const shown = minDelay();
    try {
      const build = generateEdgerunner({
        name: charName.trim() || undefined,
        role: role || undefined,
        method,
      });

      const res = await fetch("/api/cyberpunk/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao gerar edgerunner");
      await shown;
      router.push(`/dashboard/cyberpunk/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar edgerunner");
      setLoading(false);
    }
  }

  return (
    <GenerateShell
      system="cyberpunk"
      eyebrow="Cyberpunk RED"
      lead="O edgerunner nasce pronto para Night City: estatísticas sorteadas, pacote de perícias do papel, caminho de vida e o kit inicial com ciberware."
      noun="edgerunner"
      cta="Gerar Edgerunner"
      phases={forgePhases("cyberpunk", false)}
      loading={loading}
      error={error}
      onBack={onBack}
      onGenerate={generate}
    >
      <div className="gen__field">
        <Field label={<>Nome <small>· opcional</small></>} className="gen__label">
          <input className="ui-input" type="text" placeholder="Deixe em branco para sortear" value={charName} onChange={(e) => setCharName(e.target.value)} disabled={loading} maxLength={60} />
        </Field>
      </div>

      <div className="gen__field">
        <Field label={<>Papel <small>· opcional</small></>} className="gen__label">
          <select className="ui-input" value={role} onChange={(e) => setRole(e.target.value as RoleKey | "")} disabled={loading}>
            <option value="">Aleatório</option>
            {ROLES.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
          </select>
        </Field>
      </div>

      <div className="gen__field">
        <Field label="Método de estatísticas" className="gen__label">
          <select className="ui-input" value={method} onChange={(e) => setMethod(e.target.value as CreationMethod)} disabled={loading}>
            <option value="streetrat">Streetrat — uma linha inteira da tabela</option>
            <option value="edgerunner">Edgerunner — um d10 por atributo</option>
          </select>
        </Field>
      </div>
    </GenerateShell>
  );
}
