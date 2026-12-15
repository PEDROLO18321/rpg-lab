"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { OCCUPATIONS } from "@/lib/cthulhu/data";
import { generateInvestigator } from "@/lib/cthulhu/autoGenerate";
import { Button, Field, Input, Note, Page, PageHead, Panel, Segmented, Select } from "@/components/kit";
import { ForgeLoader } from "@/components/creation/ForgeLoader";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";
import "./forja.css";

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

  const phases = forgePhases("cthulhu", false);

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
    <Page>
      <PageHead
        eyebrow="Forja · Sorteio"
        title={<>Deixe os dados <span className="k-hl">decidirem</span></>}
        lead="O sorteio rola as características, escolhe ocupação e perícias e já equipa o investigador para a era que você marcar."
        actions={<Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={loading}>Voltar às opções</Button>}
      />

      <div className="k-split" style={{ "--k-aside": "420px" } as React.CSSProperties}>
        <Panel eyebrow="O que o sorteio faz" title="Cada etapa segue o livro de regras">
          <ol className="k-stack k-stagger" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {phases.map((p, i) => (
              <li key={p.id} className="k-row" style={{ "--i": i, alignItems: "flex-start", flexWrap: "nowrap" } as React.CSSProperties}>
                <span className="k-badge k-badge--accent k-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="k-stack" style={{ "--k-gap": "2px" } as React.CSSProperties}>
                  <strong className="k-text" style={{ color: "var(--text)" }}>{p.title}</strong>
                  <span className="k-small">{p.rule}</span>
                </span>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel as="div" tone="glow" title="O que fixar antes de rolar">
          <form className="k-stack" onSubmit={(e) => { e.preventDefault(); generate(); }}>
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
            {error && <Note tone="bad">{error}</Note>}
            <Button type="submit" variant="primary" size="lg" block icon={<Sparkles />} disabled={loading}>
              {loading ? "Forjando…" : "Sortear investigador"}
            </Button>
          </form>
        </Panel>
      </div>

      {loading && <ForgeLoader system="cthulhu" noun="investigador" phases={phases} />}
    </Page>
  );
}
