"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES } from "@/lib/starwars/classes";
import { generateLevel1Build, pickLevelUpBody, type AutoLevelState } from "@/lib/starwars/autoGenerate";
import { Field } from "@/components/ui/Field";
import { GenerateShell } from "@/components/creation/GenerateShell";
import { forgePhases, minDelay } from "@/components/creation/forgePhases";

// Teto de nível pra geração automática: CLASS_LEVEL_CAP (nível máximo de uma
// única classe). Personagens gerados automaticamente não multiclassam nem
// usam níveis Bônus — pra ir além de 40, suba de nível manualmente na ficha.
const MAX_AUTO_LEVEL = 40;

const SELECTABLE_CLASSES = CLASSES.filter((c) => !c.isPathClass && !c.isPropheticClass);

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

      const createRes = await fetch("/api/starwars/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(build.payload),
      });
      const createJson = await createRes.json();
      if (!createRes.ok) throw new Error(createJson.error ?? "Erro ao gerar personagem");
      const id: string = createJson.id;

      let state: AutoLevelState = build.initialLevelState;
      while (state.levelInClass < level) {
        const { body, nextState } = pickLevelUpBody(build.classId, state);
        setDetail(`Nível ${nextState.levelInClass} de ${level}`);
        const res = await fetch(`/api/starwars/characters/${id}/levelup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? `Erro ao subir para o nível ${nextState.levelInClass}`);
        }
        state = nextState;
      }

      await shown;
      router.push(`/dashboard/starwars/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar personagem");
      setLoading(false);
    }
  }

  return (
    <GenerateShell
      system="starwars"
      eyebrow="Star Wars"
      lead="Escolha o nível e, se quiser, o nome e a classe. O gerador cria um personagem completo pelas regras de Além da Fronteira e o leva até o nível pedido."
      noun="personagem"
      cta="Gerar Personagem"
      phases={forgePhases("starwars", level > 1)}
      loading={loading}
      detail={detail}
      error={error}
      onBack={onBack}
      onGenerate={generate}
    >
      <div className="gen__field">
        <Field label={<>Nível <small>· 1 a {MAX_AUTO_LEVEL}</small></>} className="gen__label"><input
          className="ui-input"
          type="number"
          min={1}
          max={MAX_AUTO_LEVEL}
          value={level}
          onChange={(e) => setLevel(Math.max(1, Math.min(MAX_AUTO_LEVEL, Number(e.target.value) || 1)))}
          disabled={loading}
        /></Field>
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
          {SELECTABLE_CLASSES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select></Field>
      </div>
    </GenerateShell>
  );
}
