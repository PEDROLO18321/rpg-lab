"use client";

import type { ReactNode } from "react";
import { Monogram } from "@/components/kit";
import type { AbilityKey } from "@/lib/dnd/races";
import { ABILITIES, CURRENCY_LABEL, SAVE_ABILITY, SKILL_MAP, mod, signed } from "../[id]/sheetShared";
import type { Coin, SheetModel } from "./model";
import "./character-sheet.css";

/** Parte da ficha que cada etapa da Forja preenche. */
export type SheetPart = "race" | "class" | "background" | "attrs" | "desc" | "equipment" | "spells";

const ABILITY_NAME: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição", int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};
const COINS: Coin[] = ["pp", "gp", "ep", "sp", "cp"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

interface Props {
  model: SheetModel;
  /** Na Forja: a ficha mostra os espaços vazios e acende a parte em edição. */
  live?: { part: SheetPart | null; canEdit: (p: SheetPart) => boolean; onEdit: (p: SheetPart) => void };
}

/**
 * Ficha da 5ª Edição do RPG Lab, num documento só. Cada atributo carrega o
 * próprio teste de resistência e as próprias perícias, em vez de três listas
 * separadas. Usada na Forja (ao vivo) e na aba Ficha do personagem salvo.
 */
export function CharacterSheet({ model: m, live }: Props) {
  const Name = live ? "h2" : "h1";
  const skillBonus = (skill: string, key: AbilityKey) =>
    mod(m.scores![key]) + (m.expertise.has(skill) ? m.prof * 2 : m.skills.has(skill) ? m.prof : 0);
  const hasCoins = COINS.some((c) => m.coins[c]);

  const section = (title: string, part: SheetPart, empty: boolean, waiting: string, children: ReactNode) => {
    if (empty && !live) return null;
    return (
      <section className="fx-sec" data-part={part} data-now={live?.part === part || undefined}>
        <header className="fx-sec__head">
          <h3>{title}</h3>
          {live && live.part !== part && live.canEdit(part) && (
            <button type="button" className="fx-edit" aria-label={`Mudar: ${title}`} onClick={() => live.onEdit(part)}>Mudar</button>
          )}
        </header>
        {empty ? <p className="fx-wait">{waiting}</p> : children}
      </section>
    );
  };

  return (
    <article className="fx" data-live={live ? true : undefined} aria-label={live ? "Ficha sendo preenchida" : "Ficha do personagem"}>
      <header className="fx-head">
        <Monogram name={m.name || "?"} src={m.portraitUrl} size={72} />
        <div className="fx-head__name">
          <Name className="fx-name" data-empty={!m.name || undefined}>{m.name || "Sem nome"}</Name>
          <span className="fx-label">Nome do personagem</span>
        </div>
        <dl className="fx-fields">
          <Line label="Raça" value={m.race} now={live?.part === "race"} />
          <Line label="Classe" value={m.className} now={live?.part === "class"} />
          <Line label="Subclasse" value={m.subclass} now={live?.part === "class"} />
          <Line label="Antecedente" value={m.background} now={live?.part === "background"} />
          <Line label="Alinhamento" value={m.alignment} now={live?.part === "desc"} />
          <Line label="Nível" value={m.level} />
        </dl>
      </header>

      <dl className="fx-vitals">
        <Vital label="Pontos de vida" value={m.hp} big />
        <Vital label="Classe de armadura" value={m.ac} big />
        <Vital label="Iniciativa" value={m.scores ? signed(mod(m.scores.dex)) : ""} />
        <Vital label="Deslocamento" value={m.speed} />
        <Vital label="Proficiência" value={signed(m.prof)} />
        <Vital label="Percepção passiva" value={m.scores ? String(10 + skillBonus("Percepção", "wis")) : ""} />
        <Vital label="Dado de vida" value={m.hitDie} />
      </dl>

      <section className="fx-sec" data-part="attrs" data-now={live?.part === "attrs" || undefined}>
        <header className="fx-sec__head">
          <h3>Atributos, resistências e perícias</h3>
          {live && live.part !== "attrs" && live.canEdit("attrs") && (
            <button type="button" className="fx-edit" aria-label="Mudar: atributos" onClick={() => live.onEdit("attrs")}>Mudar</button>
          )}
        </header>
        <div className="fx-abils">
          {ABILITIES.map((k) => {
            const score = m.scores?.[k];
            const saveProf = m.saves.some((s) => SAVE_ABILITY[s] === k);
            return (
              <div key={k} className="fx-abil">
                <div className="fx-abil__top">
                  <Value v={score === undefined ? "" : signed(mod(score))} className="fx-abil__mod" />
                  <div>
                    <h4>{ABILITY_NAME[k]}</h4>
                    <span className="fx-label">{score !== undefined ? `Valor ${score}` : m.racial[k] ? `+${m.racial[k]} da raça` : "Sem valor"}</span>
                  </div>
                </div>
                <ul>
                  <Skill name="Resistência" on={saveProf} value={score === undefined ? "" : signed(mod(score) + (saveProf ? m.prof : 0))} />
                  {Object.entries(SKILL_MAP).filter(([, a]) => a === k).map(([skill]) => (
                    <Skill
                      key={skill}
                      name={skill}
                      on={m.skills.has(skill)}
                      expert={m.expertise.has(skill)}
                      value={score === undefined ? "" : signed(skillBonus(skill, k))}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <div className="fx-cols">
        <div className="fx-col">
          {section("Ataques", "equipment", m.attacks.length === 0, m.scores ? "Nenhuma arma ainda." : "Aparecem com a classe e os atributos.", (
            <table className="fx-table">
              <thead><tr><th scope="col">Arma</th><th scope="col">Acerto</th><th scope="col">Dano</th></tr></thead>
              <tbody>
                {m.attacks.map((a) => (
                  <tr key={a.id}><td>{a.name}</td><td><b>{a.hit}</b></td><td><b>{a.damage}</b> {a.type}</td></tr>
                ))}
              </tbody>
            </table>
          ))}

          {section("Magias", "spells", !m.spells, m.className ? "Esta classe não conjura no 1º nível." : "Aparecem com a classe.", m.spells && (
            <>
              <dl className="fx-fields">
                <Line label="Habilidade" value={m.spells.ability} />
                <Line label="CD" value={m.spells.dc} />
                <Line label="Ataque" value={m.spells.hit} />
              </dl>
              <Words label="Espaços" items={[m.spells.slots]} />
              <Words label="Truques" items={m.spells.cantrips} />
              <Words label="Magias" items={m.spells.known} />
            </>
          ))}

          {section("Traços e características", "class", m.traits.length === 0, "Vêm da raça, da classe e do antecedente.", m.traits.map((g) => (
            <div key={g.label} className="fx-traits">
              <p className="fx-label">{g.label}</p>
              {g.items.map((t, i) => t.text ? (
                <details key={i} open={!live}>
                  <summary>{t.name}</summary>
                  <p>{cap(t.text)}</p>
                </details>
              ) : <p key={i} className="fx-trait">{t.name}</p>)}
            </div>
          )))}
        </div>

        <div className="fx-col">
          {section("Proficiências e idiomas", "class", m.proficiencies.every((p) => p.items.length === 0), "Vêm da classe, da raça e do antecedente.",
            m.proficiencies.filter((p) => p.items.length > 0).map((p) => <Words key={p.label} label={p.label} items={p.items} />))}

          {section("Mochila", "equipment", m.gear.length === 0 && !hasCoins, live ? "Preenchida com a classe e o antecedente." : "Vazia.", (
            <>
              <ul className="fx-gear">
                {m.gear.map((g) => <li key={g.id} data-on={g.on || undefined}>{cap(g.name)}{g.qty > 1 && <b> ×{g.qty}</b>}{g.on && <small>equipado</small>}</li>)}
              </ul>
              <dl className="fx-coins">
                {COINS.map((c) => <div key={c}><dt>{CURRENCY_LABEL[c]}</dt><dd><Value v={String(m.coins[c] ?? 0)} /></dd></div>)}
              </dl>
            </>
          ))}

          {section("Aparência", "desc", m.looks.length === 0, "Idade, altura, olhos, pele e cabelo.", (
            <dl className="fx-fields">{m.looks.map(([l, v]) => <Line key={l} label={l} value={v} />)}</dl>
          ))}
        </div>
      </div>

      {section("Personalidade e história", "desc", m.persona.length === 0 && !m.backstory, "Traço, ideal, vínculo, fraqueza e de onde ele veio.", (
        <div className="fx-persona">
          {m.persona.map(([l, v]) => <div key={l}><p className="fx-label">{l}</p><p>{v}</p></div>)}
          {m.backstory && <div data-wide><p className="fx-label">História</p><p>{m.backstory}</p></div>}
        </div>
      ))}
    </article>
  );
}

/** O valor remonta quando muda, e a remontagem acende o número na Forja. */
function Value({ v, className }: { v: string; className?: string }) {
  return <span key={v} className={`fx-v${className ? ` ${className}` : ""}`} data-empty={!v || undefined}>{v || "–"}</span>;
}

function Line({ label, value, now }: { label: string; value: string; now?: boolean }) {
  return <div className="fx-line" data-now={now || undefined}><dt className="fx-label">{label}</dt><dd><Value v={value} /></dd></div>;
}

function Vital({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return <div className="fx-vital" data-big={big || undefined}><dt className="fx-label">{label}</dt><dd><Value v={value} /></dd></div>;
}

function Skill({ name, on, expert, value }: { name: string; on: boolean; expert?: boolean; value: string }) {
  return (
    <li data-on={on || undefined}>
      <i data-expert={expert || undefined} aria-hidden />
      <span>{name}{on && <span className="sr-only"> ({expert ? "especialista" : "treinado"})</span>}</span>
      <Value v={value} />
    </li>
  );
}

function Words({ label, items }: { label: string; items: string[] }) {
  return <p className="fx-words"><span className="fx-label">{label}</span><Value v={items.map(cap).join(", ")} /></p>;
}
