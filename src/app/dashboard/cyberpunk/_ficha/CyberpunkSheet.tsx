"use client";

import { Attrs, Gear, Line, Paper, PaperHead, Prose, Sec, SkillList, Traits, Vital, type Live } from "@/components/ficha/paper";
import { getRole, STATS } from "@/lib/cyberpunk/data";
import { CYBERDECK, getProgram, netActionsForRank } from "@/lib/cyberpunk/netrunning";
import { currentEmp, moveDistance, seriousThreshold } from "@/lib/cyberpunk/rules";
import { cyberPlace, deathPenalty, LIFE_FIELDS, money, relationsOf, signed, skillGroups, STAT_SHORT, weaponSkill } from "./model";
import { autoModifier, moveOf, type SheetState } from "./state";
import "./sheet.css";

/** Parte da ficha que cada etapa da Forja preenche. */
export type SheetPart = "role" | "stats" | "skills" | "lifepath" | "equipment";

const SLOTS = [["head", "Cabeça"], ["body", "Corpo"], ["shield", "Escudo"]] as const;

/**
 * Ficha do edgerunner num documento só, na ordem da ficha de papel: quem é e o
 * papel; os dez atributos; vida, humanidade e morte; armas e armadura; perícias
 * por categoria; e, depois, o caminho de vida, o ciberware e o equipamento.
 */
export function CyberpunkSheet({ sh, started = true, live }: {
  sh: SheetState;
  /** Na Forja, falso enquanto os atributos não existem: os números ficam em branco. */
  started?: boolean;
  live?: Live<SheetPart>;
}) {
  const role = getRole(sh.role);
  const val = (v: string | number) => (started ? String(v) : "");
  const penalty = deathPenalty(sh);
  const deck = (sh.background.deck ?? []).map(getProgram).filter((p) => !!p);
  const relations = relationsOf(sh.lifepath);
  const life = LIFE_FIELDS.filter(([k]) => sh.lifepath[k]);
  const prose: [string, string][] = [["Aparência", sh.background.appearance ?? ""], ["História", sh.background.history ?? ""], ["Roupas e observações", sh.background.notes ?? ""], ["Diário", sh.notes]];
  const story = prose.filter(([, t]) => t.trim());

  /** O que muda agora: pontos gastos, ferimento e peso da armadura. */
  function nowOf(key: (typeof STATS)[number]["key"]) {
    if (!started) return undefined;
    const now = key === "luck" ? sh.luckCurrent : key === "emp" ? currentEmp(sh.humanity) : key === "move" ? moveOf(sh) : sh[key] + autoModifier(sh, key);
    return now === sh[key] ? undefined : `agora ${now}`;
  }

  return (
    <Paper live={!!live} system="cyberpunk">
      <PaperHead live={!!live} name={sh.name} portraitUrl={sh.portraitUrl} nameLabel="Edgerunner">
        <Line label="Papel" value={role?.name ?? sh.role} now={live?.part === "role"} />
        <Line label="Habilidade de papel" value={role?.abilityName ?? ""} />
        <Line label="Grau" value={String(sh.roleRank)} />
        <Line label="Reputação" value={String(sh.reputation)} />
        <Line label="Pontos de melhoria" value={String(sh.improvementPoints)} />
        <Line label="Eurobucks" value={money(sh.eurobucks)} now={live?.part === "equipment"} />
      </PaperHead>

      <Sec title="Atributos" part="stats" live={live}>
        <div className="cx-stats"><Attrs items={STATS.map((s) => ({ label: s.short, value: val(sh[s.key]), sub: nowOf(s.key) }))} /></div>
      </Sec>

      <dl className="fx-vitals fx-vitals--top">
        <Vital label="Pontos de vida" value={val(`${sh.hpCurrent}/${sh.hpMax}`)} big />
        <Vital label="Humanidade" value={val(`${sh.humanity}/${sh.humanityMax}`.replace("-", "−"))} big />
        <Vital label="Gravemente ferido" value={val(`< ${seriousThreshold(sh.hpMax)}`)} />
        <Vital label={penalty ? `Teste de morte (dado +${penalty})` : "Teste de morte"} value={val(`< ${sh.body}`)} />
        <Vital label="Movimento" value={val(`${moveDistance(moveOf(sh))} m`)} />
      </dl>

      <div className="fx-cols">
        <div className="fx-col">
          <Sec title="Armas" part="equipment" live={live} empty={sh.weapons.length === 0} waiting="As armas do kit e as compradas aparecem aqui.">
            <table className="fx-table cx-table">
              <thead><tr>{["Arma", "Base", "Dano", "CdT", "Munição"].map((h) => <th key={h} scope="col" title={h === "CdT" ? "Cadência de tiro" : undefined}>{h}</th>)}</tr></thead>
              <tbody>
                {sh.weapons.map((w, i) => {
                  const s = weaponSkill(sh, w.skill);
                  return (
                    <tr key={i}>
                      <td>{w.name}<small>{[`${s.name} (${STAT_SHORT[s.stat]})`, w.hands > 1 && "duas mãos", w.concealable && "oculta", w.notes].filter(Boolean).join(", ")}</small></td>
                      <td><b>{started ? s.base : "–"}</b></td><td><b>{w.damage}</b></td><td>{w.rof}</td><td>{w.mag === null ? "–" : `${w.ammo ?? 0}/${w.mag}`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Sec>
          <Sec title={role?.abilityName ?? "Habilidade de papel"} part="role" live={live}>
            <p>{role?.abilityShort}</p>
            {sh.role === "netrunner" && <p className="fx-note">Ações de NET por turno: {netActionsForRank(sh.roleRank)}.</p>}
          </Sec>
        </div>
        <div className="fx-col">
          <Sec title="Armadura" part="equipment" live={live}>
            <table className="fx-table cx-table">
              <thead><tr>{["Local", "Proteção", "PA", "Penalidade"].map((h) => <th key={h} scope="col" title={h === "PA" ? "Poder de absorção" : undefined}>{h}</th>)}</tr></thead>
              <tbody>
                {SLOTS.map(([k, label]) => {
                  const a = sh.armor[k];
                  return <tr key={k}><td>{label}</td><td>{a?.name ?? "–"}</td><td><b>{a ? `${a.sp}/${a.spMax}` : "–"}</b></td><td>{a?.penalty ? signed(a.penalty) : "–"}</td></tr>;
                })}
              </tbody>
            </table>
          </Sec>
          {sh.criticalInjuries.length > 0 && (
            <Sec title="Ferimentos críticos">
              <Traits items={sh.criticalInjuries.map((i) => ({ name: `${i.name} (${i.location === "head" ? "cabeça" : "corpo"})`, text: i.effect }))} />
            </Sec>
          )}
        </div>
      </div>

      <Sec title="Perícias" part="skills" live={live}>
        <div className="cx-skills">
          {skillGroups(sh.skills).map((g) => (
            <SkillList
              key={g.title} title={g.title} head={["Base", "Nível", "Atributo"]}
              rows={g.rows.map((r) => ({
                id: r.key, on: r.level > 0,
                name: <>{r.name}{r.def.x2 && " (×2)"} <small>{STAT_SHORT[r.def.stat]}</small></>,
                cells: [val(sh[r.def.stat] + r.level), r.level ? String(r.level) : "", val(sh[r.def.stat])],
              }))}
            />
          ))}
        </div>
        <p className="fx-note">Teste: base + 1d10. Um 10 no dado soma outro d10 e um 1 subtrai. As perícias (×2) custam o dobro para subir.</p>
      </Sec>

      <div className="fx-cols">
        <div className="fx-col">
          <Sec title="Caminho de vida" part="lifepath" live={live} empty={life.length === 0 && relations.length === 0} waiting="Origem, personalidade, família e quem marcou o caminho.">
            <dl className="cx-life">{life.map(([k, label]) => <div key={k}><dt className="fx-label">{label}</dt><dd>{sh.lifepath[k]}</dd></div>)}</dl>
            {relations.map(([label, items]) => <Traits key={label} label={label} items={items.map((name) => ({ name }))} />)}
          </Sec>
        </div>
        <div className="fx-col">
          <Sec title="Ciberware" part="equipment" live={live} empty={sh.cyberware.length === 0} waiting="Implantes do kit e comprados, com a Humanidade que custam.">
            <table className="fx-table cx-table">
              <thead><tr>{["Implante", "Local", "Perda"].map((h) => <th key={h} scope="col" title={h === "Perda" ? "Humanidade perdida" : undefined}>{h}</th>)}</tr></thead>
              <tbody>
                {sh.cyberware.map((c, i) => <tr key={i}><td>{c.name}</td><td>{cyberPlace(c.category)}</td><td><b>{c.humanityLoss}</b></td></tr>)}
              </tbody>
            </table>
          </Sec>
          {deck.length > 0 && (
            <Sec title={`Ciberdeck (${deck.length} de ${CYBERDECK.slots} espaços)`}>
              <Gear items={deck.map((p, i) => ({ id: String(i), name: p.name, note: `Ataque ${p.atk}, defesa ${p.def}, REZ ${p.rez}` }))} />
            </Sec>
          )}
          <Sec title="Equipamento" part="equipment" live={live} empty={sh.gear.length === 0} waiting="O que couber no orçamento.">
            <Gear items={sh.gear.map((g, i) => ({ id: String(i), name: g.name, note: g.qty > 1 ? `×${g.qty}` : undefined }))} />
          </Sec>
        </div>
      </div>

      <Sec title="Aparência e história" part="lifepath" live={live} empty={story.length === 0} waiting="O que as pessoas notam primeiro.">
        <Prose items={story} />
      </Sec>
    </Paper>
  );
}
