"use client";

// Aba de NPCs da área do Mestre, a mesma nos seis sistemas: criação que abre e
// fecha, e os NPCs da campanha em cartões que dá para ver, editar e levar à
// iniciativa.
import { useId, useState } from "react";
import { AddToInitiative } from "@/components/party/AddToInitiative";
import type { InitiativeApi } from "@/components/party/initiative";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { systemVars } from "@/components/ui/systemTheme";
import type { NpcItem } from "@/lib/campaign/client";
import { blankNpc, joinText, list, npcToForm, num, text, type NpcApi, type NpcAttack, type NpcConfig, type NpcData, type NpcSkill } from "./model";
import { NpcEditor } from "./NpcEditor";
import "./npc.css";

interface Props { api: NpcApi; config: NpcConfig }

export function NpcTab({ api, config }: Props) {
  const [open, setOpen] = useState(api.campaign.npcs.length === 0);
  const bodyId = useId();
  return (
    <div className="npc" style={systemVars(config.system)}>
      <section className="npc-new">
        <h2>
          <button type="button" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
            <Icon name="userPlus" size={20} />
            <span>Criar NPC</span>
            <small>{open ? "Minimizar" : "Abrir"}</small>
            <Icon name="chevronDown" size={20} />
          </button>
        </h2>
        {/* Minimizar não apaga o que já foi escrito. */}
        <div id={bodyId} hidden={!open}>
          <NpcEditor config={config} initial={blankNpc(config)} isNew onSave={(data) => api.addChild("npcs", data)} />
        </div>
      </section>
      <NpcList api={api} config={config} />
    </div>
  );
}

/** Só os cartões: o bestiário de Tormenta mostra a mesma lista. */
export function NpcList({ api, config }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const { npcs } = api.campaign;

  if (npcs.length === 0) return <p className="npc-empty">Nenhum NPC nesta campanha ainda.</p>;
  return (
    <section className="npc-section" style={systemVars(config.system)}>
      <h2 className="npc-count">{npcs.length} {npcs.length === 1 ? "NPC" : "NPCs"}</h2>
      <div className="npc-cards">
        {npcs.map((n) => {
          const npc = n as unknown as NpcData;
          return editing === n.id ? (
            <section key={n.id} className="npc-new npc-cards__edit" aria-label={`Editar ${n.name}`}>
              <NpcEditor
                config={config}
                initial={npcToForm(config, npc)}
                onSave={async (data) => { await api.editChild("npcs", n.id, data); setEditing(null); }}
                onCancel={() => setEditing(null)}
              />
            </section>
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
    if (confirm(`Excluir ${name}? Não dá para desfazer.`)) api.removeChild("npcs", id);
  }

  return (
    <article className="npc-card" data-open={open || undefined}>
      <header>
        <span className="npc-card__avatar" aria-hidden>{name.charAt(0).toUpperCase()}</span>
        <div className="npc-card__who">
          <h3>{name}</h3>
          <p>{joinText(...config.identity.slice(0, 2).filter((f) => !f.choices).map((f) => text(npc[f.key])), age !== null && `${age} anos`)}</p>
          {badge && <span className="ui-badge ui-badge--accent">{badge}</span>}
        </div>
      </header>

      {vitals.length > 0 && (
        <dl className="npc-card__vitals">
          {vitals.map((v) => <div key={v.key}><dt>{v.label}</dt><dd>{num(npc[v.key])}</dd></div>)}
        </dl>
      )}

      <div className="npc-card__actions">
        <Button variant="secondary" size="sm" aria-expanded={open} aria-controls={detailId} aria-label={`${open ? "Ocultar" : "Ver"} ficha de ${name}`} onClick={() => setOpen(!open)}>{open ? "Ocultar" : "Ver ficha"}</Button>
        <Button variant="secondary" size="sm" icon="pen" aria-label={`Editar ${name}`} onClick={onEdit}>Editar</Button>
        <button type="button" className="npc-card__remove" aria-label={`Excluir ${name}`} title="Excluir" onClick={remove}><Icon name="trash" size={16} /></button>
        <AddToInitiative
          api={api as unknown as InitiativeApi} system={config.system} accent="var(--accent)"
          sheet={{ name, combatant: config.combatant(npc) }} suggest={() => config.initiative(npc)}
        />
      </div>

      <div id={detailId} className="npc-card__detail" hidden={!open}>
        {attrs.length > 0 && (
          <dl className="npc-card__attrs">
            {attrs.map((a) => {
              const value = num(npc[a.key]) ?? 0;
              return <div key={a.key}><dt>{a.label}</dt><dd>{value}{config.attrDetail && <small>{config.attrDetail(value)}</small>}</dd></div>;
            })}
          </dl>
        )}
        <div className="npc-card__cols">
          {attacks.length > 0 && (
            <section>
              <h4>Ataques</h4>
              <ul className="npc-attacks">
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
              <h4>Itens</h4>
              <ul className="npc-attacks">{items.map((it, i) => <li key={i}><span><b>{it.name}</b><small>{joinText(it.type, it.detail)}</small></span></li>)}</ul>
            </section>
          )}
          {skills.length > 0 && (
            <section>
              <h4>Perícias</h4>
              <ul className="npc-chips">{skills.map((s) => <li key={s.skillId}>{config.skills?.options.find((o) => o.id === s.skillId)?.name ?? s.skillId} <b>+{s.value}</b></li>)}</ul>
            </section>
          )}
          {texts.map((f) => <section key={f.key}><h4>{f.label}</h4><p>{text(npc[f.key])}</p></section>)}
        </div>
      </div>
    </article>
  );
}
