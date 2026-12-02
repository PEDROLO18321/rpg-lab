"use client";

import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import {
  AFFECTATIONS, CHILDHOOD_ENVIRONMENTS, CLOTHING_STYLES, CULTURAL_ORIGINS, FAMILY_BACKGROUNDS, FAMILY_CRISES,
  FEELINGS_ABOUT_PEOPLE, HAIRSTYLES, LIFE_GOALS, PERSONALITIES, VALUED_PERSON, VALUED_POSSESSION, VALUES,
  customRelation, describeEnemy, rollEnemy, rollFriend, rollLifepath, rollLove, type Lifepath, type LifepathEnemy,
} from "@/lib/cyberpunk/lifepath";
import { rollD } from "@/lib/cyberpunk/rules";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection } from "@/components/creation/Codex";
import { labelStyle } from "../../ui";
import type { WizardData } from "../wizardModel";
import "./cyberpunk-steps.css";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

type TextKey = "personality" | "clothing" | "hairstyle" | "affectation" | "value" | "feelings" | "person"
  | "possession" | "family" | "childhood" | "crisis" | "goal";

const FIELDS: { key: TextKey; label: string; table: readonly string[] }[] = [
  { key: "personality", label: "Personalidade", table: PERSONALITIES },
  { key: "clothing", label: "Estilo de roupa", table: CLOTHING_STYLES },
  { key: "hairstyle", label: "Cabelo", table: HAIRSTYLES },
  { key: "affectation", label: "Marca pessoal", table: AFFECTATIONS },
  { key: "value", label: "O que mais valoriza", table: VALUES },
  { key: "feelings", label: "Sentimento sobre as pessoas", table: FEELINGS_ABOUT_PEOPLE },
  { key: "person", label: "Pessoa mais valorizada", table: VALUED_PERSON },
  { key: "possession", label: "Posse mais valorizada", table: VALUED_POSSESSION },
  { key: "family", label: "Origem familiar", table: FAMILY_BACKGROUNDS },
  { key: "childhood", label: "Infância", table: CHILDHOOD_ENVIRONMENTS },
  { key: "crisis", label: "Crise na família", table: FAMILY_CRISES },
  { key: "goal", label: "Objetivo de vida", table: LIFE_GOALS },
];

export function StepLifepath({ data, onChange }: Props) {
  const lp = data.lifepath;
  const set = (p: Partial<Lifepath>) => onChange({ lifepath: { ...lp, ...p } });
  const origin = CULTURAL_ORIGINS.find((o) => o.region === lp.origin);

  function rollOne(key: TextKey, table: readonly string[]) {
    set({ [key]: table[rollD(10) - 1] } as Partial<Lifepath>);
  }

  function rollOrigin() {
    const o = CULTURAL_ORIGINS[Math.floor(Math.random() * CULTURAL_ORIGINS.length)];
    set({ origin: o.region, language: o.languages[Math.floor(Math.random() * o.languages.length)] });
  }

  // "Lista" repete o livro: d10 − 7 define a quantidade e cada item é rolado.
  function rollList(key: "friends" | "enemies" | "loves") {
    const fresh = rollLifepath();
    set({ [key]: fresh[key] } as Partial<Lifepath>);
  }

  const friends = lp.friends ?? [];
  const enemies = lp.enemies ?? [];
  const loves = lp.loves ?? [];

  // Função que devolve JSX (não componente): os três blocos usam o mesmo campo.
  const lifeField = (f: (typeof FIELDS)[number]) => (
    <LifeField
      key={f.key} label={f.label} table={f.table} value={lp[f.key] ?? ""}
      onChange={(v) => set({ [f.key]: v } as Partial<Lifepath>)}
      onRoll={() => rollOne(f.key, f.table)}
    />
  );

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 4 · Caminho de vida" title={<>Caminho de <em>vida</em></>}
        lead="Em cada item você pode rolar, escolher uma opção da tabela ou escrever o seu. A origem cultural só aceita rolar ou escolher, porque o idioma dela dá nível 4 grátis. Nada aqui altera números além disso."
        aside={<Button icon="dice" onClick={() => onChange({ lifepath: rollLifepath() })}>Rolar tudo</Button>}
      />

      <CodexSection title="Origem e identidade" note="Nada aqui altera números além do idioma da origem.">
        <div className="cps-fields">
          <div className="cps-field">
            <span style={labelStyle}>Origem cultural</span>
            <div className="cps-field__row">
              <select className="ui-input" aria-label="Origem cultural" value={lp.origin ?? ""} onChange={(e) => {
                const o = CULTURAL_ORIGINS.find((x) => x.region === e.target.value);
                set({ origin: e.target.value, language: o?.languages[0] });
              }}>
                <option value="">—</option>
                {CULTURAL_ORIGINS.map((o) => <option key={o.region} value={o.region}>{o.region}</option>)}
              </select>
              <button type="button" className="cps-dice" onClick={rollOrigin} aria-label="Sortear origem"><Icon name="dice" size={16} /></button>
            </div>
          </div>
          <div className="cps-field">
            <Field label="Idioma da origem (+4 grátis)" style={labelStyle}>
              <select className="ui-input" value={lp.language ?? ""} disabled={!origin} onChange={(e) => set({ language: e.target.value })}>
                <option value="">—</option>
                {origin?.languages.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
          </div>

          {FIELDS.slice(0, 4).map(lifeField)}
        </div>
      </CodexSection>

      <CodexSection title="O que importa">
        <div className="cps-fields">{FIELDS.slice(4, 8).map(lifeField)}</div>
      </CodexSection>

      <CodexSection title="Família e objetivo">
        <div className="cps-fields">{FIELDS.slice(8).map(lifeField)}</div>
      </CodexSection>

      <CodexSection title="Relações" note="Sorteie a lista inteira, mais um de cada vez, ou escreva o seu.">
      <div className="cps-relations">
        <Relations
          title="Amigos" items={friends}
          onRollList={() => rollList("friends")}
          onRollOne={() => set({ friends: [...friends, rollFriend()] })}
          onAddCustom={(n, d) => set({ friends: [...friends, customRelation(n, d)] })}
          onRemove={(i) => set({ friends: friends.filter((_, j) => j !== i) })}
        />
        <Relations
          title="Inimigos" items={enemies.map(describeEnemy)}
          onRollList={() => rollList("enemies")}
          onRollOne={() => set({ enemies: [...enemies, rollEnemy()] })}
          onAddCustom={(n, d) => set({ enemies: [...enemies, { who: n.trim() || "Sem nome", cause: d.trim(), threat: "", revenge: "", custom: true } satisfies LifepathEnemy] })}
          onRemove={(i) => set({ enemies: enemies.filter((_, j) => j !== i) })}
        />
        <Relations
          title="Amores trágicos" items={loves}
          onRollList={() => rollList("loves")}
          onRollOne={() => set({ loves: [...loves, rollLove()] })}
          onAddCustom={(n, d) => set({ loves: [...loves, customRelation(n, d)] })}
          onRemove={(i) => set({ loves: loves.filter((_, j) => j !== i) })}
        />
      </div>
      </CodexSection>

      <CodexSection title="Aparência">
        <Field label="Aparência (texto livre)" style={labelStyle}>
          <textarea
            className="ui-input cps-textarea" value={data.appearance} onChange={(e) => onChange({ appearance: e.target.value })}
            placeholder="Altura, cicatrizes, estilo, o que as pessoas notam primeiro…"
          />
        </Field>
      </CodexSection>
    </div>
  );
}

/** Um campo do caminho de vida: escolher na tabela, rolar ou escrever o próprio texto. */
function LifeField({ label, table, value, onChange, onRoll }: {
  label: string; table: readonly string[]; value: string; onChange: (v: string) => void; onRoll: () => void;
}) {
  const options = Array.from(new Set(table));
  const inTable = options.includes(value);
  return (
    <div className="cps-field">
      <span style={labelStyle}>{label}</span>
      <div className="cps-field__row">
        <select className="ui-input" aria-label={label} value={inTable ? value : ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">{value && !inTable ? "— texto próprio —" : "—"}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <button type="button" className="cps-dice" onClick={onRoll} aria-label={`Sortear ${label}`}><Icon name="dice" size={16} /></button>
      </div>
      <input
        className="ui-input"
        aria-label={`${label}: escrever o meu`} placeholder="Escrever o meu…" maxLength={120}
        value={inTable ? "" : value} onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** Lista de amigos, inimigos ou amores: sortear, escrever à mão e remover. */
function Relations({ title, items, onRollList, onRollOne, onAddCustom, onRemove }: {
  title: string; items: string[];
  onRollList: () => void; onRollOne: () => void;
  onAddCustom: (name: string, description: string) => void; onRemove: (i: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const canAdd = name.trim().length > 0 || desc.trim().length > 0;

  return (
    <div className="wz-card cps-rel">
      <p className="cps-cap">{title}</p>
      <div className="wz-chips">
        <button type="button" className="wz-chip wz-chip--sm" onClick={onRollList} aria-label={`Sortear lista de ${title}`} title="d10 − 7 define quantos; sorteia cada um">Lista</button>
        <button type="button" className="wz-chip wz-chip--sm" onClick={onRollOne} aria-label={`Sortear mais um em ${title}`}>+1</button>
        <button type="button" className="wz-chip wz-chip--sm" onClick={() => setOpen((v) => !v)} aria-expanded={open}>Escrever o meu</button>
      </div>

      {open && (
        <div className="cps-col cps-col--tight">
          <input className="ui-input" aria-label={`${title}: nome`} placeholder="Nome" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          <input className="ui-input" aria-label={`${title}: descrição`} placeholder="Descrição" maxLength={200} value={desc} onChange={(e) => setDesc(e.target.value)} />
          <div>
            <Button
              size="sm" disabled={!canAdd}
              onClick={() => { onAddCustom(name, desc); setName(""); setDesc(""); }}
            >
              Adicionar
            </Button>
          </div>
        </div>
      )}

      {items.length === 0
        ? <p className="cps-hint cps-hint--sub">Nenhum por enquanto.</p>
        : (
          <ul className="cps-list">
            {items.map((t, i) => (
              <li key={i}>
                <span>{t}</span>
                <button type="button" className="cps-round cps-round--sm cps-round--danger" onClick={() => onRemove(i)} aria-label={`Remover ${t}`}>×</button>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}
