"use client";

import { useState } from "react";
import { Dices } from "lucide-react";
import { describeEnemy, rollLifepath, type Lifepath } from "@/lib/cyberpunk/lifepath";
import { Button, Field, Input, Panel, Textarea } from "@/components/kit";
import { vars } from "../parts";
import type { TabProps } from "../sheetModel";

type TextKey = Exclude<keyof Lifepath, "friends" | "enemies" | "loves">;

const FIELDS: { key: TextKey; label: string }[] = [
  { key: "origin", label: "Origem cultural" },
  { key: "language", label: "Idioma de origem" },
  { key: "personality", label: "Personalidade" },
  { key: "clothing", label: "Estilo de roupa" },
  { key: "hairstyle", label: "Cabelo" },
  { key: "affectation", label: "Marca pessoal" },
  { key: "value", label: "O que mais valoriza" },
  { key: "feelings", label: "Sentimento sobre as pessoas" },
  { key: "person", label: "Pessoa mais valorizada" },
  { key: "possession", label: "Posse mais valorizada" },
  { key: "family", label: "Origem familiar" },
  { key: "childhood", label: "Infância" },
  { key: "crisis", label: "Crise na família" },
  { key: "goal", label: "Objetivo de vida" },
];

export function LifepathTab({ sh, patch }: TabProps) {
  const lp = sh.lifepath;
  const [confirm, setConfirm] = useState(false);
  // Cópia local dos campos de texto: grava no servidor só ao sair do campo
  // (onBlur), senão cada tecla seria uma requisição.
  const [draft, setDraft] = useState<Record<string, string>>({});
  const val = (k: TextKey) => draft[k] ?? (lp[k] as string | undefined) ?? "";

  function commit(k: TextKey) {
    if (draft[k] === undefined) return;
    patch({ lifepath: { ...lp, [k]: draft[k] } });
    setDraft((d) => { const n = { ...d }; delete n[k]; return n; });
  }

  function reroll() {
    if (!confirm) { setConfirm(true); return; }
    patch({ lifepath: rollLifepath() });
    setDraft({});
    setConfirm(false);
  }

  // Função que devolve JSX (não componente): três listas com o mesmo desenho.
  const list = (title: string, items: string[]) => (
    <div className="k-stack" style={vars({ "--k-gap": "var(--sp-2)" })}>
      <h3 className="k-h3">{title}</h3>
      {items.length === 0
        ? <p className="k-small">Ninguém.</p>
        : <ul className="k-list">{items.map((t, i) => <li key={i} className="k-list__item">{t}</li>)}</ul>}
    </div>
  );

  return (
    <div className="k-split" style={vars({ "--k-aside": "360px" })}>
      <Panel
        title="Passado" eyebrow="Caminho de vida"
        actions={
          <Button size="sm" variant={confirm ? "danger" : "secondary"} icon={<Dices />} onClick={reroll} onBlur={() => setConfirm(false)}>
            {confirm ? "Confirmar: trocar tudo" : "Sortear de novo"}
          </Button>
        }
      >
        <div className="k-grid" style={vars({ "--k-min": "240px" })}>
          {FIELDS.map((f) => (
            <Field key={f.key} label={f.label} htmlFor={`cp-lp-${f.key}`}>
              <Input id={`cp-lp-${f.key}`} value={val(f.key)} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} onBlur={() => commit(f.key)} />
            </Field>
          ))}
        </div>
      </Panel>

      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel title="Quem cruzou seu caminho" eyebrow="Relações">
          <div className="k-stack">
            {list("Amigos", lp.friends ?? [])}
            {list("Inimigos", (lp.enemies ?? []).map(describeEnemy))}
            {list("Amores trágicos", lp.loves ?? [])}
          </div>
        </Panel>

        <Panel title="Aparência e história">
          <div className="k-stack">
            <BgField sh={sh} patch={patch} field="appearance" label="Aparência" />
            <BgField sh={sh} patch={patch} field="history" label="História" />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/** Campo de texto longo do `background`; grava ao sair do campo. */
export function BgField({ sh, patch, field, label, rows = 4 }: Pick<TabProps, "sh" | "patch"> & { field: "appearance" | "history" | "notes"; label: string; rows?: number }) {
  const [text, setText] = useState(sh.background[field] ?? "");
  const id = `cp-bg-${field}`;
  return (
    <Field label={label} htmlFor={id}>
      <Textarea
        id={id} value={text} rows={rows}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => { if (text !== (sh.background[field] ?? "")) patch({ background: { ...sh.background, [field]: text } }); }}
      />
    </Field>
  );
}
