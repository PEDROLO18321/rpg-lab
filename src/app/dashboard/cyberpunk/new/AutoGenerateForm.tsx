"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Dices } from "lucide-react";
import { ROLES, type RoleKey } from "@/lib/cyberpunk/data";
import { generateEdgerunner, type CreationMethod } from "@/lib/cyberpunk/autoGenerate";
import { Button, Field, Input, Note, Page, PageHead, Panel, Select } from "@/components/kit";
import "./forge.css";

interface Props {
  onBack: () => void;
}

// Pausa curta só para o sorteio não parecer um clique perdido.
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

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
    const shown = pause(1100);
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
      if (!res.ok) throw new Error(json.error ?? "O sorteio não pôde ser salvo. Tente de novo.");
      await shown;
      router.push(`/dashboard/cyberpunk/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "O sorteio não pôde ser salvo. Tente de novo.");
      setLoading(false);
    }
  }

  return (
    <Page width="narrow">
      <PageHead
        eyebrow="Cyberpunk RED · Sorteio"
        title="Edgerunner na hora"
        lead="Atributos, pacote de perícias, passado e kit inicial com ciberware saem sorteados. Tudo pode ser mudado na ficha depois."
        actions={<Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={loading}>Outras opções</Button>}
      />

      <Panel tone="glow">
        <div className="k-stack" style={{ "--k-gap": "var(--sp-5)" } as React.CSSProperties}>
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

          {error && <Note tone="bad">{error}</Note>}

          <div className="k-row k-row--end">
            <Button variant="primary" size="lg" icon={<Dices />} onClick={generate} disabled={loading}>
              {loading ? "Sorteando…" : "Sortear edgerunner"}
            </Button>
          </div>
        </div>
      </Panel>
    </Page>
  );
}
