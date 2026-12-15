"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Wand2 } from "lucide-react";
import { CLASSES } from "@/lib/dnd/classes";
import { MAX_LEVEL } from "@/lib/dnd/leveling";
import { Button, Field, Input, Note, Page, PageHead, Panel, Select } from "@/components/kit";
import { ForgeLoader } from "@/components/creation/ForgeLoader";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";
import "./forge.css";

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
      if (!res.ok) throw new Error(json.error ?? "O gerador não conseguiu montar o personagem.");
      await shown;
      router.push(`/dashboard/dnd/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "O gerador não conseguiu montar o personagem. Tente de novo.");
      setLoading(false);
    }
  }

  const phases = forgePhases("dnd", level > 1);

  return (
    <Page width="narrow">
      <PageHead
        eyebrow="Forja · sorteio"
        title="Sorteie um personagem"
        lead="Defina só o que importa. O que ficar em branco, o gerador resolve rolando os dados."
        actions={<Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={loading}>Voltar às opções</Button>}
      />

      <div className="k-split" style={{ "--k-aside": "300px" } as React.CSSProperties}>
        <Panel tone="glow" title="Ingredientes">
          <form
            className="k-stack"
            onSubmit={(e) => { e.preventDefault(); generate(); }}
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
                {CLASSES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>

            {error && <Note tone="bad">{error}</Note>}

            <Button type="submit" variant="brand" size="lg" block icon={<Wand2 />} disabled={loading}>
              {loading ? "Sorteando…" : "Sortear personagem"}
            </Button>
          </form>
        </Panel>

        <Panel title="O que acontece" pad="tight">
          <ol className="dfg-steps">
            {phases.map((p, i) => (
              <li key={p.id}>
                <span className="dfg-steps__n">{i + 1}</span>
                <span>
                  <strong>{p.title}</strong>
                  <small>{p.rule}</small>
                </span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      {loading && <ForgeLoader system="dnd" noun="personagem" phases={phases} detail={level > 1 ? `Evoluindo até o nível ${level}` : null} />}
    </Page>
  );
}
