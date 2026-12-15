"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { CLASSES, NEX_VALUES, computeVitals, computeDefense, type ClassId } from "@/lib/ordem/data";
import { emptyProgression } from "@/lib/ordem/leveling";
import { generateLevel1Build, pickNexUpgrade, type OrdemSnapshot } from "@/lib/ordem/autoGenerate";
import { minDelay } from "@/components/creation/forgePhases";
import { Page, PageHead, Panel, Field, Input, Select, Button, Note } from "@/components/kit";
import "./ordem-forge.css";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const router = useRouter();
  const [nex, setNex] = useState(5);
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
      const build = generateLevel1Build({
        charName: charName.trim() || undefined,
        classId: (classId || undefined) as ClassId | undefined,
      });

      const createRes = await fetch("/api/ordem/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build),
      });
      const createJson = await createRes.json();
      if (!createRes.ok) throw new Error(createJson.error ?? "O sorteio não deu certo. Veja sua conexão e tente de novo.");
      const id: string = createJson.id;

      if (nex > 5) {
        const vitals = computeVitals(build.className, 5, build.attrs.vig, build.attrs.pre, build.origin ?? undefined);
        let snapshot: OrdemSnapshot = {
          nex: 5,
          agi: build.attrs.agi, for: build.attrs.for, int: build.attrs.int, pre: build.attrs.pre, vig: build.attrs.vig,
          pvMax: vitals.pvMax, pvCurrent: vitals.pvMax,
          peMax: vitals.peMax, peCurrent: vitals.peMax,
          sanMax: vitals.sanMax, sanCurrent: vitals.sanMax,
          defense: computeDefense(build.attrs.agi),
          classId: build.className,
          originId: build.origin ?? undefined,
          progression: emptyProgression(),
          skills: build.skills,
          rituals: build.rituals ?? [],
        };

        while (snapshot.nex < nex) {
          const result = pickNexUpgrade(snapshot);
          if (!result) break;
          setDetail(`Exposição em ${result.next.nex}% (meta: ${nex}%)`);
          const patchRes = await fetch(`/api/ordem/characters/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(result.patch),
          });
          if (!patchRes.ok) {
            const j = await patchRes.json().catch(() => ({}));
            throw new Error(j.error ?? `A subida até o NEX ${result.next.nex}% falhou. Tente sortear de novo.`);
          }
          snapshot = result.next;
        }
      }

      await shown;
      router.push(`/dashboard/ordem/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "O sorteio não deu certo. Veja sua conexão e tente de novo.");
      setLoading(false);
    }
  }

  return (
    <Page width="narrow">
      <PageHead
        eyebrow="Forja · Sorteio"
        title="Sortear um agente"
        lead="Defina até onde o agente já foi no Outro Lado. Nome e classe são opcionais: o que ficar em branco o sorteio decide."
        actions={<Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={loading}>Voltar às opções</Button>}
      />

      {loading ? (
        <Panel tone="glow" className="of-forging">
          <div role="status" aria-live="polite" className="k-stack of-forging__body">
            <Loader2 className="of-spin" aria-hidden />
            <h2 className="k-h2">Forjando o seu agente…</h2>
            <p className="k-text">Atributos, origem, perícias e equipamento estão sendo montados pelas regras. Não feche esta tela.</p>
            {detail && <span className="k-eyebrow">{detail}</span>}
          </div>
        </Panel>
      ) : (
        <Panel tone="ring">
          <div className="k-stack">
            <Field label="NEX (Nível de Exposição Paranormal)" htmlFor="of-nex" hint="Em 5% o agente é um recruta; mais alto, ele já tem trilha, poderes e rituais.">
              <Select id="of-nex" value={nex} onChange={(e) => setNex(Number(e.target.value))}>
                {NEX_VALUES.map((v) => <option key={v} value={v}>{v}%</option>)}
              </Select>
            </Field>
            <Field label="Nome (opcional)" htmlFor="of-name" hint="Em branco, um nome é sorteado.">
              <Input id="of-name" type="text" maxLength={60} placeholder="Como o agente se chama?" value={charName} onChange={(e) => setCharName(e.target.value)} />
            </Field>
            <Field label="Classe (opcional)" htmlFor="of-class">
              <Select id="of-class" value={classId} onChange={(e) => setClassId(e.target.value)}>
                <option value="">Qualquer uma</option>
                {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            {error && <Note tone="bad">{error}</Note>}
            <Button variant="primary" size="lg" icon={<Sparkles />} onClick={generate}>Sortear agente</Button>
          </div>
        </Panel>
      )}
    </Page>
  );
}
