"use client";

import { Attrs, Gear, Line, Paper, PaperHead, Prose, Sec, SkillTable, Traits, Vital, Words, type Live } from "@/components/ficha/paper";
import { ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, PATH_LABEL, type Path } from "@/lib/starwars/data";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { GENERAL_POWER_BY_ID, ppMaxPerTurn } from "@/lib/starwars/powers/generalPowers";
import { ITEM_BY_ID } from "@/lib/starwars/items";
import { abilityFacts, abilityGroups, damageFactor, diceText, frontierOf, itemNote, num, signed, skillTests, storyOf, weaponLines } from "./model";
import type { SheetState } from "./state";
import "./sheet.css";

/** Parte da ficha que cada etapa da Forja preenche. */
export type SheetPart = "species" | "planet" | "class" | "attrs" | "skills" | "path" | "desc";

/**
 * Ficha do viajante num documento só (o sistema é da casa, então a folha também):
 * registro de bordo no topo, atributos com os dados que rolam, os três recursos,
 * armas e habilidades ao lado das perícias, poderes, carga e história.
 */
export function StarWarsSheet({ sh, started = true, live }: {
  sh: SheetState; /** Na Forja, os recursos só existem com espécie e classe. */ started?: boolean; live?: Live<SheetPart>;
}) {
  const weapons = weaponLines(sh);
  const groups = abilityGroups(sh).filter((g) => g.items.length > 0);
  const powers = sh.generalPowers.map((id) => GENERAL_POWER_BY_ID[id]).filter(Boolean);
  const natal = sh.planet ? PLANET_BY_ID[sh.planet]?.naturalAbility : undefined;
  const story = [...storyOf(sh), ...(sh.notes.trim() ? [["Diário", sh.notes] as [string, string]] : [])];
  const frontier = frontierOf(sh);
  const classNames = Object.entries(sh.classes).map(([id, lvl]) => `${CLASS_BY_ID[id]?.name ?? id}${Object.keys(sh.classes).length > 1 ? ` ${lvl}` : ""}`).join(" / ");
  const pool = (cur: number, max: number, temp: number) => (started ? `${num(cur)}/${num(max)}${temp ? ` +${temp}` : ""}` : "");

  return (
    <Paper live={!!live} system="starwars">
      <PaperHead live={!!live} name={sh.name} portraitUrl={sh.portraitUrl} nameLabel="Viajante">
        <Line label="Espécie" value={sh.species ? SPECIES_BY_ID[sh.species]?.name ?? "" : ""} now={live?.part === "species"} />
        <Line label="Mundo natal" value={sh.planet ? PLANET_BY_ID[sh.planet]?.name ?? "" : ""} now={live?.part === "planet"} />
        <Line label="Classe" value={classNames} now={live?.part === "class"} />
        <Line label="Caminho" value={sh.path ? PATH_LABEL[sh.path as Path] ?? "" : ""} now={live?.part === "path"} />
        <Line label="Nível" value={String(sh.level)} />
        <Line label="XP" value={String(sh.xp)} />
      </PaperHead>

      <Sec title="Atributos" part="attrs" live={live}>
        <Attrs items={ATTR_KEYS.map((k) => ({ label: ATTR_LABEL[k], value: num(sh[k]), sub: diceText(sh[k]) }))} />
        <p className="fx-note">Role os dados e fique com o maior; com ↓, fique com o menor.</p>
      </Sec>

      <dl className="fx-vitals">
        <Vital label="Vida" value={pool(sh.pvCurrent, sh.pvMax, sh.pvTemp)} big />
        <Vital label="Energia da Força" value={pool(sh.peCurrent, sh.peMax, sh.peTemp)} big />
        <Vital label="Poder" value={pool(sh.ppCurrent, sh.ppMax, sh.ppTemp)} big />
        <Vital label="Poder por turno" value={String(ppMaxPerTurn(sh.level))} />
        <Vital label="Dano pelo nível" value={damageFactor(sh.level)} />
      </dl>

      <div className="fx-cols">
        <div className="fx-col">
          {(weapons.length > 0 || !live) && (
            <Sec title="Armas em mãos">
              {weapons.length > 0 ? (
                <table className="fx-table wx-weapons">
                  <thead><tr>{["Arma", "Teste", "Dano"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                  <tbody>
                    {weapons.map((w) => (
                      <tr key={w.entry.id}>
                        <td>{w.entry.name}<small>{[w.attrLabel, w.item.range, w.item.damageType].filter(Boolean).join(", ")}</small></td>
                        <td><b>{diceText(sh[w.attr])} {signed(w.bonus)}</b></td><td><b>{w.damage}</b></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p className="fx-note">Nenhuma arma equipada. Equipe na mochila, em Jogar.</p>}
            </Sec>
          )}
          {(sh.sabreForm || sh.conditions.length > 0) && (
            <Sec title="Estado">
              {sh.sabreForm && <Words label="Forma de sabre" items={[sh.sabreForm]} />}
              {sh.conditions.length > 0 && <Words label="Condições" items={sh.conditions} />}
            </Sec>
          )}
          <Sec title="Habilidade natal" part="planet" live={live} empty={!natal} waiting="O mundo natal dá +5 numa perícia.">
            <Traits items={natal ? [{ name: natal.name, text: natal.description }] : []} />
          </Sec>
          <Sec title="Habilidades de classe" part="class" live={live} empty={groups.length === 0} waiting="A classe traz a primeira.">
            {groups.map((g) => (
              <Traits key={g.classId} label={g.label} closed={!!live} items={g.items.map((a) => ({ name: a.name, text: `${abilityFacts(a, sh.level)}. ${a.description}` }))} />
            ))}
          </Sec>
          {powers.length > 0 && (
            <Sec title="Poderes gerais">
              <Traits items={powers.map((p) => ({ name: `${p.name} · ${p.cost} PP, ${p.sustain === "sustentado" ? "sustentado" : "instantâneo"}`, text: p.description }))} />
            </Sec>
          )}
          {sh.equipment.length > 0 && (
            <Sec title="Carga">
              <Gear items={sh.equipment.map((e) => {
                const item = e.itemId ? ITEM_BY_ID[e.itemId] : undefined;
                return { id: e.id, name: `${e.name}${e.qty > 1 ? ` ×${e.qty}` : ""}`, note: [e.equipped && "equipado", item && itemNote(item)].filter(Boolean).join(" · "), on: e.equipped };
              })} />
            </Sec>
          )}
        </div>
        <div className="fx-col wx-skills">
          <Sec title="Perícias" part="skills" live={live}>
            <SkillTable
              head={["Bônus", "Grau", "Natal"]}
              rows={skillTests(sh).map((t) => ({
                id: t.skill.id, on: t.grade !== "inexperiente",
                name: <span>{t.skill.name}<small>{t.skill.attrs.map((a) => ATTR_ABBR[a]).join("/")}</small></span>,
                cells: [t.total ? signed(t.total) : "0", t.grade === "inexperiente" ? "" : t.gradeLabel, t.planet ? signed(t.planet) : ""],
              }))}
            />
          </Sec>
        </div>
      </div>

      <Sec title="História" part="desc" live={live} empty={story.length === 0} waiting="Organização, aparência, personalidade, passado e objetivo.">
        <Prose items={story} />
      </Sec>
      {frontier.length > 0 && <Sec title="Além da Fronteira"><Prose items={frontier} /></Sec>}
    </Paper>
  );
}
