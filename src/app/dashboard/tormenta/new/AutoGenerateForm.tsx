"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Wand2 } from "lucide-react";
import { CLASSES } from "@/lib/tormenta/classes";
import { MAX_LEVEL, buildLevelUpPlan, nextAttributeIncreaseAmount, type ChosenPower } from "@/lib/tormenta/leveling";
import { finalAttrsFor } from "@/lib/tormenta/creation";
import { generateLevel1Build, pickLevelUpChoice, trainedFromBuild } from "@/lib/tormenta/autoGenerate";
import type { TormentaAttrs } from "@/lib/tormenta/data";
import { Button, Field, Input, Note, Page, PageHead, Panel, Select } from "@/components/kit";
import { ForgeLoader } from "@/components/creation/ForgeLoader";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";
import "./forja.css";

interface Props {
  onBack: () => void;
}

export function AutoGenerateForm({ onBack }: Props) {
  const router = useRouter();
  const [level, setLevel] = useState(1);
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
      const build = generateLevel1Build({ charName: charName.trim() || undefined, classId: classId || undefined });

      const createRes = await fetch("/api/tormenta/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build),
      });
      const createJson = await createRes.json();
      if (!createRes.ok) throw new Error(createJson.error ?? "Não foi possível sortear o herói.");
      const id: string = createJson.id;

      if (level > 1) {
        let attrs: TormentaAttrs = finalAttrsFor(build.attrBases, build.raceId, build);
        let existingPowers: ChosenPower[] = [];
        let spellsKnown: string[] = [...build.selectedSpells];
        const schoolsChosen = build.schoolsChosen ?? [];
        let currentLevel = 1;
        const levelCtx = { trained: trainedFromBuild(build), godId: build.godId ?? null };

        while (currentLevel < level) {
          const plan = buildLevelUpPlan(build.classId, build.pathId ?? null, currentLevel);
          if (!plan) break;
          setDetail(`Nível ${plan.toLevel} de ${level}`);

          const choice = pickLevelUpChoice(build.classId, build.pathId ?? null, plan, attrs, existingPowers, spellsKnown, schoolsChosen, levelCtx);

          const res = await fetch(`/api/tormenta/characters/${id}/levelup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ powerId: choice.power.id, attrKey: choice.attrKey, newSpells: choice.newSpells }),
          });
          if (!res.ok) {
            const j = await res.json().catch(() => ({}));
            throw new Error(j.error ?? `Não foi possível chegar ao nível ${plan.toLevel}.`);
          }

          if (choice.attrKey) {
            const amt = nextAttributeIncreaseAmount(existingPowers, choice.attrKey);
            attrs = { ...attrs, [choice.attrKey]: attrs[choice.attrKey] + amt };
          }
          existingPowers = [
            ...existingPowers,
            {
              level: plan.toLevel, id: choice.power.id, name: choice.power.name, category: choice.power.category,
              description: choice.power.description, prerequisite: choice.power.prerequisite,
              classId: choice.power.classId, attrKey: choice.attrKey,
            },
          ];
          spellsKnown = [...spellsKnown, ...choice.newSpells];
          currentLevel = plan.toLevel;
        }
      }

      await shown;
      router.push(`/dashboard/tormenta/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível sortear o herói.");
      setLoading(false);
    }
  }

  const phases = forgePhases("tormenta", level > 1);

  return (
    <Page>
      <PageHead
        eyebrow="Forja · Sorteio"
        title={<>Um herói <span className="k-hl">pronto</span> em segundos</>}
        lead="O gerador monta um aventureiro de Arton pelas regras do Jogo do Ano e o faz subir nível a nível até onde você pedir."
        actions={<Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={loading}>Outros caminhos</Button>}
      />

      <div className="tf-gen">
        <Panel title="O que o gerador faz" pad="normal">
          <ol className="tf-steps">
            {phases.map((p) => (
              <li key={p.id}><div><b>{p.title}</b><span>{p.rule}</span></div></li>
            ))}
          </ol>
        </Panel>

        <Panel title="Ajuste o sorteio" eyebrow="Campo em branco é sorteado" tone="glow" pad="normal">
          <form className="k-stack" onSubmit={(e) => { e.preventDefault(); generate(); }}>
            <Field label={`Nível (1 a ${MAX_LEVEL})`} htmlFor="tf-gen-nivel">
              <Input
                id="tf-gen-nivel"
                numeric
                type="number"
                min={1}
                max={MAX_LEVEL}
                value={level}
                onChange={(e) => setLevel(Math.max(1, Math.min(MAX_LEVEL, Number(e.target.value) || 1)))}
                disabled={loading}
              />
            </Field>
            <Field label="Nome (opcional)" htmlFor="tf-gen-nome">
              <Input id="tf-gen-nome" placeholder="Deixe vazio para sortear" value={charName} onChange={(e) => setCharName(e.target.value)} disabled={loading} maxLength={60} />
            </Field>
            <Field label="Classe (opcional)" htmlFor="tf-gen-classe">
              <Select id="tf-gen-classe" value={classId} onChange={(e) => setClassId(e.target.value)} disabled={loading}>
                <option value="">Qualquer uma</option>
                {CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            {error && <Note tone="bad">{error} Tente sortear de novo.</Note>}
            <Button type="submit" variant="brand" size="lg" block icon={<Wand2 />} disabled={loading}>
              {loading ? "Sorteando…" : "Sortear herói"}
            </Button>
          </form>
        </Panel>
      </div>

      {loading && <ForgeLoader system="tormenta" noun="herói" phases={phases} detail={detail} />}
    </Page>
  );
}
