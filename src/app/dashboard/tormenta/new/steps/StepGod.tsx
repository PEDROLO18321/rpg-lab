"use client";

import { Sun } from "lucide-react";
import { Empty, Panel } from "@/components/kit";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { GODS, GOD_BY_ID, poderesDoDeus, podeSerDevoto } from "@/lib/tormenta/gods";
import { grantedPowerCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Bloco, Detalhe, Escolha, Etapa, Fatos, Grade } from "../forja-ui";

interface Props {
  raceId: string | null;
  classId: string | null;
  godId: string | null;
  grantedPowerChoices: string[];
  onChange: (p: Partial<WizardData>) => void;
}

export function StepGod({ raceId, classId, godId, grantedPowerChoices, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const race = raceId ? RACE_BY_ID[raceId] : undefined;

  if (!cls || !race) {
    return (
      <Etapa titulo={<>Quem ouve as suas <span className="k-hl">preces</span>?</>} lead="A devoção depende da raça e da classe.">
        <Empty icon={<Sun />} title="Escolha raça e classe primeiro">
          Volte às etapas anteriores e defina as duas. Depois disso, os deuses que aceitam o seu herói aparecem aqui.
        </Empty>
      </Etapa>
    );
  }

  const god = godId ? GOD_BY_ID[godId] : undefined;
  const need = grantedPowerCount(cls.id, godId);
  const mustHaveGod = !!cls.godChoice && !cls.godChoice.allowNone;
  const noneMeta = cls.id === "clerigo" ? "Clérigo do Panteão"
    : cls.id === "paladino" ? "Paladino do bem"
    : "Sem devoção";
  const noneText = cls.id === "clerigo" ? "Sem deus específico: clérigo do Panteão, sem poderes concedidos."
    : cls.id === "paladino" ? "Sem deus específico: paladino do bem, sem poderes concedidos."
    : "O herói não segue nenhum deus.";

  const gods = GODS.map((g) => ({ g, ok: podeSerDevoto(g.id, race.id, cls.id) }))
    .sort((a, b) => Number(b.ok) - Number(a.ok));

  function togglePower(id: string) {
    if (grantedPowerChoices.includes(id)) onChange({ grantedPowerChoices: grantedPowerChoices.filter((x) => x !== id) });
    else if (need === 1) onChange({ grantedPowerChoices: [id] });
    else if (grantedPowerChoices.length < need) onChange({ grantedPowerChoices: [...grantedPowerChoices, id] });
  }

  return (
    <Etapa
      titulo={<>Quem ouve as suas <span className="k-hl">preces</span>?</>}
      lead={`${mustHaveGod ? "Para a sua classe a devoção é obrigatória." : "Ser devoto é opcional."} O devoto segue as obrigações do deus e recebe poderes concedidos: ${cls.name} escolhe ${grantedPowerCount(cls.id, "x") === 2 ? "2 poderes" : "1 poder"} entre os do deus. Humanos e clérigos servem qualquer deus; as outras raças e classes, só os que as aceitam.`}
    >
      <Panel title="Divindade" eyebrow={`${GODS.length} deuses`} pad="tight">
        <Grade min={180}>
          {!mustHaveGod && (
            <Escolha on={!godId} onClick={() => onChange({ godId: null, grantedPowerChoices: [] })} titulo="Nenhum deus" texto={noneText} meta={noneMeta} />
          )}
          {gods.map(({ g, ok }) => (
            <Escolha
              key={g.id}
              on={godId === g.id}
              disabled={!ok}
              title={ok ? undefined : `${race.name} ${cls.name} não pode ser devoto de ${g.name}`}
              onClick={() => { if (godId !== g.id) onChange({ godId: g.id, grantedPowerChoices: [] }); }}
              titulo={g.name}
              meta={ok ? g.title : "Não aceita esta combinação"}
            />
          ))}
        </Grade>
      </Panel>

      {god && (
        <Detalhe key={god.id} eyebrow={god.title} nome={god.name} descricao={god.description}>
          <Fatos
            itens={[
              { k: "Símbolo", v: god.symbol },
              { k: "Energia", v: god.energyChannel, hot: true },
              { k: "Arma", v: god.favoredWeapon },
            ]}
          />
          <Bloco titulo="Poderes concedidos" atual={grantedPowerChoices.length} total={need} nota={`Escolha ${need}.`}>
            <Grade min={230}>
              {poderesDoDeus(god.id).map((p) => {
                const sel = grantedPowerChoices.includes(p.id);
                return (
                  <Escolha
                    key={p.id}
                    on={sel}
                    onClick={() => togglePower(p.id)}
                    disabled={!sel && need > 1 && grantedPowerChoices.length >= need}
                    titulo={p.name}
                    texto={p.description}
                    meta={p.prerequisite && p.prerequisite !== "—" ? `Pré-requisito: ${p.prerequisite}` : undefined}
                  />
                );
              })}
            </Grade>
          </Bloco>
          <Bloco titulo="Crenças e objetivos"><p className="k-text">{god.beliefs}</p></Bloco>
          <Bloco titulo="Obrigações e restrições" nota={god.devotos.note}><p className="k-text">{god.edict}</p></Bloco>
        </Detalhe>
      )}
    </Etapa>
  );
}
