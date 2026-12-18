"use client";

import { Line, Paper, PaperHead, Prose, Sec, SkillTable, Traits, Value, Vital, Words, type Live } from "@/components/ficha/paper";
import { ATTR_ABBR, ATTR_LABEL, SKILLS, type AttrKey } from "@/lib/ordem/data";
import { categoryLimit, DAMAGE_TYPE_LABEL } from "@/lib/ordem/items";
import { ELEMENT_LABEL_PT, RITUAL_BY_ID, RITUAL_COST } from "@/lib/ordem/rituals";
import { attackLines, diceText, gearLines, roman, signed, skillTest, testText, type OrdemModel } from "./model";
import "./sheet.css";

/** Parte da ficha que cada etapa da Forja preenche. */
export type SheetPart = "attrs" | "origin" | "class" | "rituais" | "skills" | "equipment" | "background";

// Agilidade no topo, Força e Intelecto dos lados, Presença e Vigor embaixo.
const RING: AttrKey[] = ["agi", "for", "int", "pre", "vig"];

/**
 * Ficha do agente num documento só, na ordem da ficha de papel: quem é, atributos
 * em roda com vida, esforço, sanidade e defesa ao lado das perícias, com os ataques;
 * habilidades e rituais; inventário com patente e carga; descrição.
 */
export function OrdemSheet({ model: m, live }: { model: OrdemModel; live?: Live<SheetPart> }) {
  const attacks = attackLines(m);
  const gear = gearLines(m.kit);
  const rituals = m.rituals.map((id) => RITUAL_BY_ID[id]).filter(Boolean);
  const occultist = rituals.length > 0 || !!live?.canEdit("rituais");
  const heavy = m.kit.protections.some((c) => c.id === "pesada");
  const limits = [1, 2, 3, 4].map((c) => `${roman(c)}: ${categoryLimit(m.patente.id, c)}`).join(" · ");

  return (
    <Paper live={!!live} system="ordem">
      <PaperHead live={!!live} name={m.name} portraitUrl={m.portraitUrl} nameLabel="Personagem">
        <Line label="Origem" value={m.origin} now={live?.part === "origin"} />
        <Line label="Classe" value={m.className} now={live?.part === "class"} />
        <Line label="Trilha" value={m.trail} />
        <Line label="Patente" value={m.patente.name} />
        <Line label="PE por turno" value={String(m.peTurn)} />
        <Line label="Afinidade" value={m.affinity} />
      </PaperHead>

      <div className="fx-cols">
        <div className="fx-col">
          <Sec title="Atributos" part="attrs" live={live}>
            <dl className="ox-ring">
              {RING.map((k) => <div key={k}><dt title={ATTR_LABEL[k]}>{ATTR_ABBR[k]}</dt><dd><Value v={String(m.attrs[k])} /></dd></div>)}
              <div className="ox-ring__nex"><dt>NEX</dt><dd>{m.nex}%</dd></div>
            </dl>
          </Sec>
          <dl className="fx-vitals fx-vitals--top">
            <Vital label="Pontos de vida" value={m.pv} big />
            <Vital label="Pontos de esforço" value={m.pe} big />
            <Vital label="Sanidade" value={m.san} big />
          </dl>
          <dl className="fx-vitals fx-vitals--top">
            <Vital label="Defesa" value={String(m.defense)} big />
            <Vital label="Proteção" value={signed(m.armor)} />
            <Vital label="Deslocamento" value={`${m.move} m`} />
          </dl>
          <Sec title="Proteções e proficiências" part="class" live={live}>
            <Words label="Vestindo" items={gear.filter((g) => g.kind === "protections").map((g) => g.name)} />
            <Words label="Resistências" items={heavy ? ["2 contra balístico, corte, impacto e perfuração"] : []} />
            <Words label="Proficiências" items={m.proficiencies} />
            {m.state.map(([label, items]) => <Words key={label} label={label} items={items} />)}
          </Sec>
          <Sec title="Ataques" part="equipment" live={live} empty={attacks.length === 0} waiting="As armas escolhidas aparecem aqui.">
            <table className="fx-table ox-attacks">
              <thead><tr>{["Ataque", "Teste", "Dano", "Crítico"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>
                {attacks.map((a) => (
                  <tr key={a.key}>
                    <td>{a.w.name}<small>{[a.w.range ? `Alcance ${a.w.range.toLowerCase()}` : "Corpo a corpo", DAMAGE_TYPE_LABEL[a.w.type].toLowerCase(), ...a.notes].join(", ")}</small></td>
                    <td><b>{testText(a.test.dice, a.bonus)}</b></td><td><b>{a.damage.expr}</b></td><td>{a.crit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Sec>
        </div>
        <div className="fx-col ox-skills">
          <Sec title="Perícias" part="skills" live={live}>
            <SkillTable
              head={["Dados", "Bônus", "Treino", "Outros"]}
              rows={SKILLS.map((s) => {
                const t = skillTest(m, s);
                return {
                  id: s.id, on: t.degree !== "destreinado",
                  name: <span data-off={t.blocked || undefined}>{s.name}{s.trainedOnly && "*"}<small>{ATTR_ABBR[t.attr]}</small></span>,
                  cells: t.blocked ? ["", "", "", ""] : [diceText(t.dice), signed(t.bonus), String(t.train), String(t.other).replace("-", "−")],
                };
              })}
            />
            <p className="fx-note">* Só quem é treinado usa. Role os dados, fique com o maior e some o bônus; com ↓, fique com o menor.</p>
          </Sec>
        </div>
      </div>

      <div className="fx-cols">
        <div className="fx-col">
          <Sec title="Habilidades" part="origin" live={live} empty={m.traits.length === 0} waiting="Origem e classe trazem as primeiras.">
            {m.traits.map((g) => <Traits key={g.label} label={g.label} items={g.items} closed={!!live} />)}
          </Sec>
          {occultist && (
            <Sec title="Rituais" part="rituais" live={live} empty={rituals.length === 0} waiting="Três rituais de 1º círculo.">
              <dl className="fx-fields">
                <Line label="Dificuldade para resistir" value={String(10 + m.peTurn + m.attrs.pre)} />
              </dl>
              <Traits
                closed
                items={rituals.map((r) => ({
                  name: `${r.name} · ${ELEMENT_LABEL_PT[r.element]} ${r.circle} · ${RITUAL_COST[r.circle]} PE`,
                  text: `${r.execution}, alcance ${r.range}, duração ${r.duration}${r.resistance ? `, ${r.resistance}` : ""}. ${r.description}`,
                }))}
              />
            </Sec>
          )}
        </div>
        <div className="fx-col">
          <Sec title="Inventário" part="equipment" live={live}>
            <dl className="fx-fields">
              <Line label="Prestígio" value={String(m.prestige)} />
              <Line label="Crédito" value={m.patente.credit} />
              <Line label="Carga" value={`${m.load.used} de ${m.load.capacity}${m.load.overloaded ? " (sobrecarga)" : ""}`} />
              <Line label="Itens por categoria" value={limits} />
            </dl>
            {gear.length > 0 ? (
              <table className="fx-table" style={{ marginTop: "var(--sp-4)" }}>
                <thead><tr><th scope="col">Item</th><th scope="col">Categoria</th><th scope="col">Espaços</th></tr></thead>
                <tbody>
                  {gear.map((g, i) => (
                    <tr key={`${g.id}-${i}`}><td>{g.name}{g.extras.length > 0 && ` (${g.extras.join(", ")})`}</td><td>{roman(g.category)}</td><td>{g.spaces}</td></tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="fx-note">Nada na mochila.</p>}
          </Sec>
        </div>
      </div>

      <Sec title="Descrição" part="background" live={live} empty={m.story.length === 0} waiting="Aparência, personalidade, história e objetivo.">
        <Prose items={m.story} />
      </Sec>
    </Paper>
  );
}
