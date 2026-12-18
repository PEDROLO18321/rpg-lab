"use client";

import { Attrs, Gear, Line, Paper, PaperHead, Prose, Sec, SkillTable, Traits, Vital, Words, type Live } from "@/components/ficha/paper";
import { ATTR_KEYS, ATTR_LABEL } from "@/lib/tormenta/data";
import { WEAPON_BY_ID } from "@/lib/tormenta/items";
import { attackLines, itemName, loadOf, signed, skillLines, wornArmor, type TormentaModel } from "./model";

/** Parte da ficha que cada etapa da Forja preenche. */
export type SheetPart = "race" | "class" | "god" | "origin" | "attrs" | "spells" | "equipment" | "desc";

/**
 * Ficha de Fantasia Épica num documento só, na ordem da ficha de papel: quem é,
 * atributos, PV e PM, ataques e defesa, habilidades, e as perícias com a conta
 * aberta (metade do nível + atributo + treino).
 */
export function TormentaSheet({ model: m, live }: { model: TormentaModel; live?: Live<SheetPart> }) {
  const attacks = attackLines(m);
  const { armor, shield } = wornArmor(m.equipment);
  const penalty = (armor?.armorPenalty ?? 0) + (shield?.armorPenalty ?? 0);
  const circles = [...new Set(m.spells.map((s) => s.circle))].sort();

  return (
    <Paper live={!!live} system="tormenta">
      <PaperHead live={!!live} name={m.name} portraitUrl={m.portraitUrl}>
        <Line label="Raça" value={m.race} now={live?.part === "race"} />
        <Line label="Origem" value={m.origin} now={live?.part === "origin"} />
        <Line label="Classe" value={m.className} now={live?.part === "class"} />
        <Line label="Nível" value={String(m.level)} />
        <Line label="Divindade" value={m.god} now={live?.part === "god"} />
        <Line label="Tamanho" value={m.size} now={live?.part === "race"} />
      </PaperHead>

      <Sec title="Atributos" part="attrs" live={live}>
        <Attrs items={ATTR_KEYS.map((k) => ({
          label: ATTR_LABEL[k],
          value: m.attrs ? String(m.attrs[k]).replace("-", "−") : "",
          ...(m.attrs ? {} : { sub: m.racial[k] ? `${signed(m.racial[k])} da raça` : "Sem valor" }),
        }))} />
      </Sec>

      <dl className="fx-vitals fx-vitals--top">
        <Vital label="Pontos de vida" value={m.pv} big />
        <Vital label="Pontos de mana" value={m.pm} big />
        <Vital label="Defesa" value={m.defense} big />
        <Vital label="Deslocamento" value={m.movement} />
        <Vital label="Penalidade de armadura" value={penalty ? String(penalty).replace("-", "−") : "0"} />
        {m.spellDc && <Vital label="CD das magias" value={m.spellDc} />}
      </dl>

      <div className="fx-cols">
        <div className="fx-col">
          <Sec title="Ataques" part="equipment" live={live} empty={attacks.length === 0} waiting="A arma inicial aparece aqui.">
            <table className="fx-table">
              <thead><tr><th scope="col">Arma</th><th scope="col">Teste</th><th scope="col">Dano</th><th scope="col">Crítico</th><th scope="col">Alcance</th></tr></thead>
              <tbody>
                {attacks.map((a) => (
                  <tr key={a.id}><td>{a.name}</td><td><b>{a.hit || "–"}</b></td><td><b>{a.damage}</b> {a.type.toLowerCase()}</td><td>{a.critical}</td><td>{a.range || "–"}</td></tr>
                ))}
              </tbody>
            </table>
          </Sec>

          <Sec title="Armadura e escudo" part="equipment" live={live} empty={!armor && !shield} waiting="Só para as classes que treinam com armadura.">
            <table className="fx-table">
              <thead><tr><th scope="col">Proteção</th><th scope="col">Defesa</th><th scope="col">Penalidade</th></tr></thead>
              <tbody>
                {[armor, shield].map((a) => a && (
                  <tr key={a.id}><td>{a.name}</td><td><b>+{a.defenseBonus}</b></td><td>{a.armorPenalty ? `−${Math.abs(a.armorPenalty)}` : "0"}</td></tr>
                ))}
              </tbody>
            </table>
          </Sec>

          <Sec title="Proficiências" part="class" live={live} empty={m.proficiencies.length === 0} waiting="Vêm da classe.">
            <Words label="Treinado em" items={m.proficiencies} />
          </Sec>

          <Sec title="Habilidades de raça e origem" part="race" live={live} empty={m.raceTraits.length === 0} waiting="Vêm da raça e da origem.">
            <Traits items={m.raceTraits} closed={!!live} />
          </Sec>

          <Sec title="Habilidades de classe e poderes" part="class" live={live} empty={m.classTraits.length === 0} waiting="Vêm da classe e da divindade.">
            <Traits items={m.classTraits} closed={!!live} />
          </Sec>
        </div>

        <div className="fx-col">
          <Sec title="Perícias" part="attrs" live={live}>
            <SkillTable head={["Total", "½ nível", "Atributo", "Treino"]} rows={skillLines(m)} />
            <p className="fx-note">* só com treino. + sofre a penalidade de armadura.</p>
          </Sec>

          <Sec title="Equipamento" part="equipment" live={live} empty={m.weaponIds.length + m.equipment.length === 0} waiting="Preenchido com a classe e a origem.">
            <Gear items={[
              ...m.weaponIds.map((id, i) => ({ id: `w${i}`, name: WEAPON_BY_ID[id]?.name ?? id, note: "arma" })),
              ...m.equipment.map((e, i) => ({ id: `e${i}`, name: itemName(e) })),
            ]} />
            <dl className="fx-fields fx-fields--foot">
              <Line label="Moedas (M$)" value={m.money} />
              <Line label="Espaços de carga" value={loadOf(m)} />
            </dl>
          </Sec>
        </div>
      </div>

      <Sec title="Magias" part="spells" live={live} empty={m.spells.length === 0} waiting={m.className ? "Só para quem conjura no 1º nível." : "Aparecem com a classe."}>
        {circles.map((c) => (
          <Words key={c} label={c > 0 ? `${c}º círculo` : "Outras"} items={m.spells.filter((s) => s.circle === c).map((s) => (s.school ? `${s.name} (${s.school.toLowerCase()})` : s.name))} />
        ))}
      </Sec>

      <Sec title="Descrição e história" part="desc" live={live} empty={m.story.length === 0} waiting="Aparência, personalidade, história e objetivo.">
        <Prose items={m.story} />
      </Sec>
    </Paper>
  );
}
