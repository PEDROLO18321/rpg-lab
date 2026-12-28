"use client";

import { Line, Paper, PaperHead, Sec, Traits, Value, Vital, Words, cap, type Live } from "@/components/ficha/paper";
import type { AbilityKey } from "@/lib/dnd/races";
import { ABILITIES, CURRENCY_LABEL, SAVE_ABILITY, SKILL_MAP, mod, signed } from "../[id]/sheetShared";
import type { Coin, SheetModel } from "./model";

/** Parte da ficha que cada etapa da Forja preenche. */
export type SheetPart = "race" | "class" | "background" | "attrs" | "desc" | "equipment" | "spells";

const ABILITY_NAME: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição", int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};
const COINS: Coin[] = ["pp", "gp", "ep", "sp", "cp"];

interface Props {
  model: SheetModel;
  /** Na Forja: a ficha mostra os espaços vazios e acende a parte em edição. */
  live?: Live<SheetPart>;
}

/**
 * Ficha da 5ª Edição do Ficha Forge, num documento só. Cada atributo carrega o
 * próprio teste de resistência e as próprias perícias, em vez de três listas
 * separadas. Usada na Forja (ao vivo) e na aba Ficha do personagem salvo.
 */
export function CharacterSheet({ model: m, live }: Props) {
  const skillBonus = (skill: string, key: AbilityKey) =>
    mod(m.scores![key]) + (m.expertise.has(skill) ? m.prof * 2 : m.skills.has(skill) ? m.prof : 0);
  const hasCoins = COINS.some((c) => m.coins[c]);

  return (
    <Paper live={!!live} system="dnd">
      <PaperHead live={!!live} name={m.name} portraitUrl={m.portraitUrl}>
          <Line label="Raça" value={m.race} now={live?.part === "race"} />
          <Line label="Classe" value={m.className} now={live?.part === "class"} />
          <Line label="Subclasse" value={m.subclass} now={live?.part === "class"} />
          <Line label="Antecedente" value={m.background} now={live?.part === "background"} />
          <Line label="Alinhamento" value={m.alignment} now={live?.part === "desc"} />
          <Line label="Nível" value={m.level} />
      </PaperHead>

      <dl className="fx-vitals">
        <Vital label="Pontos de vida" value={m.hp} big />
        <Vital label="Classe de armadura" value={m.ac} big />
        <Vital label="Iniciativa" value={m.scores ? signed(mod(m.scores.dex)) : ""} />
        <Vital label="Deslocamento" value={m.speed} />
        <Vital label="Proficiência" value={signed(m.prof)} />
        <Vital label="Percepção passiva" value={m.scores ? String(10 + skillBonus("Percepção", "wis")) : ""} />
        <Vital label="Dado de vida" value={m.hitDie} />
      </dl>

      <Sec title="Atributos, resistências e perícias" part="attrs" live={live}>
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
      </Sec>

      <div className="fx-cols">
        <div className="fx-col">
          <Sec title="Ataques" part="equipment" live={live} empty={m.attacks.length === 0} waiting={m.scores ? "Nenhuma arma ainda." : "Aparecem com a classe e os atributos."}>
            <table className="fx-table">
              <thead><tr><th scope="col">Arma</th><th scope="col">Acerto</th><th scope="col">Dano</th></tr></thead>
              <tbody>
                {m.attacks.map((a) => (
                  <tr key={a.id}><td>{a.name}</td><td><b>{a.hit}</b></td><td><b>{a.damage}</b> {a.type}</td></tr>
                ))}
              </tbody>
            </table>
          </Sec>

          <Sec title="Magias" part="spells" live={live} empty={!m.spells} waiting={m.className ? "Esta classe não conjura no 1º nível." : "Aparecem com a classe."}>
            {m.spells && (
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
            )}
          </Sec>

          <Sec title="Traços e características" part="class" live={live} empty={m.traits.length === 0} waiting="Vêm da raça, da classe e do antecedente.">
            {m.traits.map((g) => <Traits key={g.label} label={g.label} items={g.items} closed={!!live} />)}
          </Sec>
        </div>

        <div className="fx-col">
          <Sec title="Proficiências e idiomas" part="class" live={live} empty={m.proficiencies.every((p) => p.items.length === 0)} waiting="Vêm da classe, da raça e do antecedente.">
            {m.proficiencies.filter((p) => p.items.length > 0).map((p) => <Words key={p.label} label={p.label} items={p.items} />)}
          </Sec>

          <Sec title="Mochila" part="equipment" live={live} empty={m.gear.length === 0 && !hasCoins} waiting={live ? "Preenchida com a classe e o antecedente." : "Vazia."}>
            <ul className="fx-gear">
              {m.gear.map((g) => <li key={g.id} data-on={g.on || undefined}>{cap(g.name)}{g.qty > 1 && <b> ×{g.qty}</b>}{g.on && <small>equipado</small>}</li>)}
            </ul>
            <dl className="fx-coins">
              {COINS.map((c) => <div key={c}><dt>{CURRENCY_LABEL[c]}</dt><dd><Value v={String(m.coins[c] ?? 0)} /></dd></div>)}
            </dl>
          </Sec>

          <Sec title="Aparência" part="desc" live={live} empty={m.looks.length === 0} waiting="Idade, altura, olhos, pele e cabelo.">
            <dl className="fx-fields">{m.looks.map(([l, v]) => <Line key={l} label={l} value={v} />)}</dl>
          </Sec>
        </div>
      </div>

      <Sec title="Personalidade e história" part="desc" live={live} empty={m.persona.length === 0 && !m.backstory} waiting="Traço, ideal, vínculo, fraqueza e de onde ele veio.">
        <div className="fx-persona">
          {m.persona.map(([l, v]) => <div key={l}><p className="fx-label">{l}</p><p>{v}</p></div>)}
          {m.backstory && <div data-wide><p className="fx-label">História</p><p>{m.backstory}</p></div>}
        </div>
      </Sec>
    </Paper>
  );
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
