"use client";

import { Attrs, Gear, Line, Paper, PaperHead, Prose, Sec, SkillList, Vital, Words, type Live } from "@/components/ficha/paper";
import { fifth, half } from "@/lib/cthulhu/data";
import { attrItems, creditTier, moneyOf, skillLines, totalById, weaponDamage, weaponLines, type CthulhuModel } from "./model";
import "./sheet.css";

/** Parte da ficha que cada etapa da Forja preenche. */
export type SheetPart = "attrs" | "skills" | "background" | "equipment";

/**
 * Ficha do investigador num documento só, na ordem da ficha de papel: quem é,
 * características com metade e quinto, vida e sanidade, perícias em colunas,
 * armas e combate e, depois, o passado, os pertences e o dinheiro.
 */
export function CthulhuSheet({ model: m, live }: { model: CthulhuModel; live?: Live<SheetPart> }) {
  const weapons = weaponLines(m);
  const credit = m.points.nivel_credito ?? 0;
  const money = moneyOf(credit);
  const known = m.attrs.des !== undefined;

  return (
    <Paper live={!!live} system="cthulhu">
      <PaperHead live={!!live} name={m.name} portraitUrl={m.portraitUrl} nameLabel="Investigador">
        <Line label="Ocupação" value={m.occupation} now={live?.part === "skills"} />
        <Line label="Idade" value={m.age} now={live?.part === "attrs"} />
        <Line label="Era" value={m.era} now={live?.part === "attrs"} />
      </PaperHead>

      <Sec title="Características" part="attrs" live={live}>
        <div className="cs-attrs"><Attrs items={attrItems(m)} /></div>
      </Sec>

      <dl className="fx-vitals fx-vitals--top">
        <Vital label="Pontos de vida" value={m.pv} big />
        <Vital label="Sanidade" value={m.san} big />
        <Vital label="Sorte" value={m.luck} big />
        <Vital label="Pontos de magia" value={m.pm} big />
      </dl>

      <Sec title="Perícias do investigador" part="skills" live={live}>
        <SkillList head={["Total", "½", "⅕"]} rows={skillLines(m)} trained="com pontos" />
        <p className="fx-note">Em negrito, as que receberam pontos. A caixa marcada é de perícia usada com sucesso, que pode melhorar no fim da sessão.</p>
      </Sec>

      <Sec title="Armas" part="equipment" live={live} empty={weapons.length === 0} waiting="As armas escolhidas aparecem aqui.">
        <div className="cs-tablewrap">
          <table className="fx-table">
            <thead><tr>{["Arma", "Normal", "Difícil", "Extremo", "Dano", "Alcance", "Ataques", "Munição"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>
              {weapons.map(({ w, total }) => (
                <tr key={w.id}>
                  <td>{w.name}</td><td><b>{total}</b></td><td>{half(total)}</td><td>{fifth(total)}</td>
                  <td><b>{weaponDamage(w)}</b></td><td>{w.range}</td><td>{w.attacks}</td><td>{w.ammo ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Sec>

      <dl className="fx-vitals fx-vitals--top">
        <Vital label="Dano extra (DX)" value={m.damageBonus} />
        <Vital label="Corpo" value={m.build} />
        <Vital label="Esquivar" value={known ? String(totalById("esquivar", m.attrs, m.points)) : ""} />
        <Vital label="Movimento" value={m.move} />
      </dl>

      <Sec title="Passado" part="background" live={live} empty={m.story.length === 0} waiting="Aparência, crenças, pessoas e lugares que importam.">
        <Prose items={m.story} />
      </Sec>

      <div className="fx-cols">
        <div className="fx-col">
          <Sec title="Equipamento e pertences" part="equipment" live={live} empty={m.equipment.length === 0} waiting="Um item por linha, na etapa da bolsa.">
            <Gear items={m.equipment.map((e, i) => ({ id: String(i), name: e }))} />
          </Sec>
        </div>
        <div className="fx-col">
          <Sec title="Dinheiro e bens" part="skills" live={live}>
            <dl className="fx-fields">
              <Line label="Nível de crédito" value={credit ? String(credit) : ""} />
              <Line label="Padrão de vida" value={credit || !live ? creditTier(credit) : ""} />
              <Line label="Dinheiro" value={credit ? `$${money.cash.toLocaleString("pt-BR")}` : ""} />
              <Line label="Patrimônio" value={credit ? `$${money.assets.toLocaleString("pt-BR")}` : ""} />
            </dl>
          </Sec>
          {m.mind.length > 0 && (
            <Sec title="Mente">{m.mind.map((g) => <Words key={g.label} label={g.label} items={g.items} />)}</Sec>
          )}
          {m.spells.length > 0 && (
            <Sec title="Feitiços">
              <table className="fx-table">
                <thead><tr><th scope="col">Feitiço</th><th scope="col">PM</th><th scope="col">Sanidade</th><th scope="col">Tempo</th></tr></thead>
                <tbody>{m.spells.map((s) => <tr key={s.name}><td>{s.name}</td><td><b>{s.mpCost}</b></td><td>{s.sanCost}</td><td>{s.castingTime}</td></tr>)}</tbody>
              </table>
            </Sec>
          )}
        </div>
      </div>
    </Paper>
  );
}
