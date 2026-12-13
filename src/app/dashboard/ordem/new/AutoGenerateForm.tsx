"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES, NEX_VALUES, computeVitals, computeDefense, type ClassId } from "@/lib/ordem/data";
import { emptyProgression } from "@/lib/ordem/leveling";
import { generateLevel1Build, pickNexUpgrade, type OrdemSnapshot } from "@/lib/ordem/autoGenerate";
import { Field } from "@/components/ui/Field";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";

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
      if (!createRes.ok) throw new Error(createJson.error ?? "Não deu para gerar o agente agora. Confira sua conexão e tente de novo.");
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
          setDetail(`NEX ${result.next.nex}% de ${nex}%`);
          const patchRes = await fetch(`/api/ordem/characters/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(result.patch),
          });
          if (!patchRes.ok) {
            const j = await patchRes.json().catch(() => ({}));
            throw new Error(j.error ?? `Não deu para subir o agente até NEX ${result.next.nex}%. Tente de novo.`);
          }
          snapshot = result.next;
        }
      }

      await shown;
      router.push(`/dashboard/ordem/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não deu para gerar o agente agora. Confira sua conexão e tente de novo.");
      setLoading(false);
    }
  }

  return (
    <GenerateShell
      system="ordem"
      eyebrow="Ordem Paranormal"
      lead="Escolha o NEX e, se quiser, o nome e a classe. A Ordo Realitas recruta um agente completo pelas regras do livro e o faz avançar até a exposição pedida."
      noun="agente"
      cta="Recrutar Agente"
      phases={forgePhases("ordem", nex > 5)}
      loading={loading}
      detail={detail}
      error={error}
      onBack={onBack}
      onGenerate={generate}
    >
      <div className="gen__field">
        <Field label={<>NEX <small>· Nível de Exposição Paranormal</small></>} className="gen__label"><select
          className="ui-input"
          value={nex}
          onChange={(e) => setNex(Number(e.target.value))}
          disabled={loading}
        >
          {NEX_VALUES.map((v) => (
            <option key={v} value={v}>{v}%</option>
          ))}
        </select></Field>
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
