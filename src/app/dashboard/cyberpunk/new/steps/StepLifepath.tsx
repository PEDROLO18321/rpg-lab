"use client";

import { useState } from "react";
import { Dices, Plus, X } from "lucide-react";
import {
  AFFECTATIONS, CHILDHOOD_ENVIRONMENTS, CLOTHING_STYLES, CULTURAL_ORIGINS, FAMILY_BACKGROUNDS, FAMILY_CRISES,
  FEELINGS_ABOUT_PEOPLE, HAIRSTYLES, LIFE_GOALS, PERSONALITIES, VALUED_PERSON, VALUED_POSSESSION, VALUES,
  customRelation, describeEnemy, rollEnemy, rollFriend, rollLifepath, rollLove, type Lifepath, type LifepathEnemy,
} from "@/lib/cyberpunk/lifepath";
import { rollD } from "@/lib/cyberpunk/rules";
import { Button, Chip, Field, IconButton, Input, Select, Textarea } from "@/components/kit";
import { Block, StepIntro } from "@/components/creation/forge-ui";
import type { WizardData } from "../wizardModel";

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

  const cols = { "--k-min": "220px", "--k-gap": "var(--sp-5, 20px)" } as React.CSSProperties;

  return (
    <div className="dfg-step">
      <StepIntro
        title="De onde você vem?"
        lead="Em cada item você pode sortear, escolher na tabela ou escrever o seu. A origem cultural só aceita sorteio ou escolha, porque o idioma dela vale nível 4 de graça. Fora isso, nada aqui mexe nos números."
      />
      <div><Button variant="secondary" icon={<Dices />} onClick={() => onChange({ lifepath: rollLifepath() })}>Sortear o passado inteiro</Button></div>

      <Block title="Origem e aparência">
        <div className="k-grid" style={cols}>
          <div className="cpf-lp">
            <Field label="Origem cultural" htmlFor="cp-lp-origin">
              <div className="cpf-lp__row">
                <Select
                  id="cp-lp-origin" value={lp.origin ?? ""}
                  onChange={(e) => {
                    const o = CULTURAL_ORIGINS.find((x) => x.region === e.target.value);
                    set({ origin: e.target.value, language: o?.languages[0] });
                  }}
                >
                  <option value="">—</option>
                  {CULTURAL_ORIGINS.map((o) => <option key={o.region} value={o.region}>{o.region}</option>)}
                </Select>
                <IconButton label="Sortear origem" onClick={rollOrigin}><Dices /></IconButton>
              </div>
            </Field>
          </div>
          <Field label="Idioma da origem" hint="Vale nível 4 grátis." htmlFor="cp-lp-lang">
            <Select id="cp-lp-lang" value={lp.language ?? ""} disabled={!origin} onChange={(e) => set({ language: e.target.value })}>
              <option value="">—</option>
              {origin?.languages.map((l) => <option key={l} value={l}>{l}</option>)}
            </Select>
          </Field>
          {FIELDS.slice(0, 4).map(lifeField)}
        </div>
      </Block>

      <Block title="O que importa pra você">
        <div className="k-grid" style={cols}>{FIELDS.slice(4, 8).map(lifeField)}</div>
      </Block>

      <Block title="Família e rumo">
        <div className="k-grid" style={cols}>{FIELDS.slice(8).map(lifeField)}</div>
      </Block>

      <Block title="Gente que marcou" note="Sorteie a lista, some um por vez ou escreva o seu.">
        <div className="k-grid" style={{ "--k-min": "220px", "--k-gap": "var(--sp-5, 20px)" } as React.CSSProperties}>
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
      </Block>

      <Block title="O que as pessoas notam">
        <Field label="Aparência" hint="Texto livre." htmlFor="cp-lp-look">
          <Textarea
            id="cp-lp-look" value={data.appearance} onChange={(e) => onChange({ appearance: e.target.value })}
            placeholder="Altura, cicatrizes, estilo, o que salta aos olhos primeiro…"
          />
        </Field>
      </Block>
    </div>
  );
}

/** Um campo do passado: escolher na tabela, sortear ou escrever o próprio texto. */
function LifeField({ label, table, value, onChange, onRoll }: {
  label: string; table: readonly string[]; value: string; onChange: (v: string) => void; onRoll: () => void;
}) {
  const options = Array.from(new Set(table));
  const inTable = options.includes(value);
  const id = `lp-${label.replace(/\s+/g, "-")}`;
  return (
    <div className="cpf-lp">
      <span className="k-field__label" id={id}>{label}</span>
      <div className="cpf-lp__row">
        <Select aria-labelledby={id} value={inTable ? value : ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">{value && !inTable ? "— texto próprio —" : "—"}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </Select>
        <IconButton label={`Sortear ${label}`} onClick={onRoll}><Dices /></IconButton>
      </div>
      <Input
        aria-label={`${label}: escrever o meu`} placeholder="Ou escreva o seu…" maxLength={120}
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
    <div className="cpf-rel">
      <h3 className="k-h3">{title}</h3>
      <div className="cpf-chips">
        <Chip on={false} onClick={onRollList} aria-label={`Sortear lista de ${title}`} title="d10 − 7 define quantos; cada um é sorteado">Sortear lista</Chip>
        <Chip on={false} onClick={onRollOne} aria-label={`Sortear mais um em ${title}`}>+1 sorteado</Chip>
        <Chip on={open} onClick={() => setOpen((v) => !v)} aria-expanded={open}>Escrever</Chip>
      </div>

      {open && (
        <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
          <Input aria-label={`${title}: nome`} placeholder="Nome" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          <Input aria-label={`${title}: descrição`} placeholder="Descrição" maxLength={200} value={desc} onChange={(e) => setDesc(e.target.value)} />
          <div>
            <Button size="sm" icon={<Plus />} disabled={!canAdd} onClick={() => { onAddCustom(name, desc); setName(""); setDesc(""); }}>
              Incluir
            </Button>
          </div>
        </div>
      )}

      {items.length === 0
        ? <p className="k-small">Ninguém por enquanto.</p>
        : (
          <ul>
            {items.map((t, i) => (
              <li key={i}>
                <span>{t}</span>
                <IconButton size="sm" label={`Remover ${t}`} onClick={() => onRemove(i)}><X /></IconButton>
              </li>
            ))}
          </ul>
        )}
    </div>
  );
}
