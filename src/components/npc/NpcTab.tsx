"use client";

// NPCs da Mesa, iguais nos seis sistemas: um bloco de criação que abre e fecha
// e os NPCs da campanha em cartões que dá para abrir, editar e levar ao combate.
import { useId, useState } from "react";
import { ChevronDown, Pencil, Trash2, UserPlus, Users } from "lucide-react";
import { AddToInitiative } from "@/components/party/AddToInitiative";
import type { InitiativeApi } from "@/components/party/initiative";
import { Badge, Button, Empty, IconButton, Monogram, Panel } from "@/components/kit";
import { systemVars } from "@/components/ui/systemTheme";
import type { NpcItem } from "@/lib/campaign/client";
import { blankNpc, joinText, list, npcToForm, num, text, type NpcApi, type NpcAttack, type NpcConfig, type NpcData, type NpcSkill } from "./model";
import { NpcEditor } from "./NpcEditor";
import "@/components/party/party.css";
import "./npc.css";

interface Props { api: NpcApi; config: NpcConfig }

export function NpcTab({ api, config }: Props) {
  const [open, setOpen] = useState(api.campaign.npcs.length === 0);
  const bodyId = useId();
  return (
    <div className="np" style={systemVars(config.system)}>
      <Panel pad="none" tone="ring" className="np-new">
        <button type="button" className="np-new__toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
          <UserPlus aria-hidden />
          <span>Novo NPC</span>
          <small>{open ? "Recolher formulário" : "Abrir formulário"}</small>
          <ChevronDown aria-hidden />
        </button>
        {/* Recolher não apaga o que já foi escrito. */}
        <div id={bodyId} hidden={!open}>
          <NpcEditor config={config} initial={blankNpc(config)} isNew onSave={(data) => api.addChild("npcs", data)} />
        </div>
      </Panel>
      <NpcList api={api} config={config} />
    </div>
  );
}

/** Só os cartões: o bestiário de Tormenta mostra a mesma lista. */
export function NpcList({ api, config }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const { npcs } = api.campaign;

  if (npcs.length === 0) {
    return <Panel><Empty icon={<Users />} title="Nenhum NPC por aqui">Crie o primeiro no formulário acima, ou sorteie um para ganhar tempo.</Empty></Panel>;
  }
  return (
    <section className="k-stack" style={systemVars(config.system)}>
      <h2 className="k-eyebrow">{npcs.length === 1 ? "1 NPC na campanha" : `${npcs.length} NPCs na campanha`}</h2>
      <div className="np-cards">
        {npcs.map((n) => {
          const npc = n as unknown as NpcData;
          return editing === n.id ? (
            <section key={n.id} className="np-cards__edit" aria-label={`Editar ${n.name}`}><Panel pad="none" tone="ring">
              <NpcEditor
                config={config}
                initial={npcToForm(config, npc)}
                onSave={async (data) => { await api.editChild("npcs", n.id, data); setEditing(null); }}
                onCancel={() => setEditing(null)}
              />
            </Panel></section>
          ) : (
            <NpcCard key={n.id} api={api} config={config} id={n.id} npc={npc} onEdit={() => setEditing(n.id)} />
          );
        })}
      </div>
    </section>
  );
}

function NpcCard({ api, config, id, npc, onEdit }: Props & { id: string; npc: NpcData; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const name = text(npc.name);
  const age = num(npc.age);
  const badge = config.badge?.(npc);
  const vitals = config.vitals.filter((v) => num(npc[v.key]) !== null);
  const attrs = config.attrs.filter((a) => num(npc[a.key]) !== null);
  const attacks = list<NpcAttack>(npc[config.attackKey]);
  const items = list<NpcItem>(npc.items);
  const skills = config.skills ? list<NpcSkill>(npc.skills) : [];
  const texts = [...config.identity.slice(2), ...config.story, { key: "notes", label: "Notas" }].filter((f) => text(npc[f.key]));

  function remove() {
    if (confirm(`Excluir ${name} da campanha? Isso não pode ser desfeito.`)) api.removeChild("npcs", id);
  }

  return (
    <div className="np-cell" data-open={open || undefined}>
    <Panel as="article" className="np-card">
      <div className="np-card__head">
        <Monogram name={name || "?"} size={44} />
        <div className="np-card__who">
          <h3 className="np-card__name">{name}</h3>
          <p className="k-small">{joinText(...config.identity.slice(0, 2).filter((f) => !f.choices).map((f) => text(npc[f.key])), age !== null && `${age} anos`)}</p>
          {badge && <Badge tone="accent">{badge}</Badge>}
        </div>
      </div>

      {vitals.length > 0 && (
        <dl className="np-nums">
          {vitals.map((v) => <div key={v.key}><dt>{v.label}</dt><dd>{num(npc[v.key])}</dd></div>)}
        </dl>
      )}

      <div className="np-card__acts">
        <Button size="sm" aria-expanded={open} aria-controls={detailId} aria-label={`${open ? "Recolher" : "Abrir"} detalhes de ${name}`} onClick={() => setOpen(!open)}>{open ? "Recolher" : "Detalhes"}</Button>
        <Button size="sm" icon={<Pencil />} aria-label={`Editar ${name}`} onClick={onEdit}>Editar</Button>
        <IconButton label={`Excluir ${name}`} size="sm" onClick={remove}><Trash2 /></IconButton>
        <AddToInitiative
          api={api as unknown as InitiativeApi} system={config.system} accent="var(--accent)"
          sheet={{ name, combatant: config.combatant(npc) }} suggest={() => config.initiative(npc)}
        />
      </div>

      <div id={detailId} className="np-card__detail" hidden={!open}>
        {attrs.length > 0 && (
          <dl className="np-nums np-nums--attrs">
            {attrs.map((a) => {
              const value = num(npc[a.key]) ?? 0;
              return <div key={a.key}><dt>{a.label}</dt><dd>{value}{config.attrDetail && <small>{config.attrDetail(value)}</small>}</dd></div>;
            })}
          </dl>
        )}
        <div className="np-card__cols">
          {attacks.length > 0 && (
            <section>
              <h4 className="k-eyebrow">Ataques</h4>
              <ul className="np-attacks">
                {attacks.map((a, i) => (
                  <li key={i}>
                    <span><b>{a.name}</b><small>{joinText(a[config.test.key], a.description)}</small></span>
                    {a.damage && <em>{a.damage}</em>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {items.length > 0 && (
            <section>
              <h4 className="k-eyebrow">Itens</h4>
              <ul className="np-attacks">{items.map((it, i) => <li key={i}><span><b>{it.name}</b><small>{joinText(it.type, it.detail)}</small></span></li>)}</ul>
            </section>
          )}
          {skills.length > 0 && (
            <section>
              <h4 className="k-eyebrow">Perícias</h4>
              <ul className="np-tags">{skills.map((s) => <li key={s.skillId}>{config.skills?.options.find((o) => o.id === s.skillId)?.name ?? s.skillId} <b>+{s.value}</b></li>)}</ul>
            </section>
          )}
          {texts.map((f) => <section key={f.key}><h4 className="k-eyebrow">{f.label}</h4><p>{text(npc[f.key])}</p></section>)}
        </div>
      </div>
    </Panel>
    </div>
  );
}
