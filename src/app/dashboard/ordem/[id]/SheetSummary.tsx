"use client";

import { useState } from "react";
import { BookOpen, Backpack, Crosshair, Eye, ScrollText, Sparkles } from "lucide-react";
import { Badge, Empty, Meter, Note, Orb, Panel, Stat, Workspace } from "@/components/kit";
import {
  ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, peLimit, nexLevel,
} from "@/lib/ordem/data";
import { SANITY_STATUS_LABEL } from "@/lib/ordem/sanity";
import {
  getUnlockedAbilities, TRAILS_BY_CLASS, TRAIL_BY_ID, CLASS_POWERS, PARANORMAL_POWER_BY_ID,
} from "@/lib/ordem/abilities";
import { normalizeProgression } from "@/lib/ordem/leveling";
import { maxRitualCircle } from "@/lib/ordem/rituals";
import type { ClassId } from "@/lib/ordem/data";
import {
  CursePricePanel, DegreeLegend, GeneralCard, IdentityRead, ProtectionCard, RitualBook, SkillRead, StatusPanel, WeaponCard,
} from "./sheet-parts";
import { parse, type SheetCtx } from "./sheet-types";

type Section = "testes" | "poderes" | "rituais" | "equipo" | "identidade";

/** Visão de leitura: vitais no topo e o resto em seções, uma por vez. */
export function SheetSummary({ ctx }: { ctx: SheetCtx }) {
  const { sheet, cls, origin, attrs, nex, pv, pe, san, skills, weapons, protections, generals, load, armorBonus, effectiveDefense, effectiveMove, background, sanStatus, lifeStat, conditions, insanity, patente } = ctx;
  const [section, setSection] = useState<Section>("testes");

  const unlocked = cls ? getUnlockedAbilities(cls.id as ClassId, nex) : [];
  const classTrails = cls ? TRAILS_BY_CLASS[cls.id as ClassId] ?? [] : [];
  const knownRituals = parse<string[]>(sheet.rituals, []);
  const progression = normalizeProgression(parse<unknown>(sheet.abilities, null), sheet.trail);
  const chosenTrail = progression.trailId ? TRAIL_BY_ID[progression.trailId] : null;
  const chosenPowers = progression.classPowers.map((id) => CLASS_POWERS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
  const chosenParanormal = progression.paranormalPowers.map((id) => PARANORMAL_POWER_BY_ID[id]).filter(Boolean);

  const hasGear = weapons.length > 0 || protections.length > 0 || generals.length > 0;
  const hasBg = !!(background.appearance || background.personality || background.history || background.objective);
  const isOccultist = sheet.className === "ocultista";

  const items: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: "testes", label: "Atributos e perícias", icon: <Crosshair /> },
    { id: "poderes", label: "Poderes e trilha", icon: <Sparkles /> },
    ...(isOccultist ? [{ id: "rituais" as const, label: "Rituais", icon: <ScrollText /> }] : []),
    ...(hasGear ? [{ id: "equipo" as const, label: "Equipamento", icon: <Backpack /> }] : []),
    ...(hasBg ? [{ id: "identidade" as const, label: "Identidade", icon: <BookOpen /> }] : []),
  ];

  const showStatus = conditions.length > 0 || insanity.traumas.length > 0 || sanStatus !== "estavel";

  return (
    <div className="k-stack ox-mode">
      <Panel tone="ring">
        <div className="ox-vitals">
          <Meter size="lg" tone="auto" label="Pontos de Vida" value={pv.cur} max={pv.max} display={`${pv.cur + pv.temp}${pv.temp ? ` (+${pv.temp})` : ""} / ${pv.max}`} />
          <Meter size="lg" tone="accent" label="Pontos de Esforço" value={pe.cur} max={pe.max} display={`${pe.cur + pe.temp}${pe.temp ? ` (+${pe.temp})` : ""} / ${pe.max}`} />
          <Meter size="lg" tone="mana" label="Sanidade" value={san.cur} max={san.max} display={`${san.cur + san.temp}${san.temp ? ` (+${san.temp})` : ""} / ${san.max}`} />
        </div>
        <p className="k-small ox-vitals__note">
          Limite de {peLimit(nex)} PE por turno · {SANITY_STATUS_LABEL[sanStatus]}
          {lifeStat === "morrendo" ? " · Morrendo" : lifeStat === "machucado" ? " · Machucado" : ""}
        </p>
      </Panel>

      <div className="k-grid ox-strip" style={{ "--k-min": "130px" } as React.CSSProperties}>
        <Stat label="NEX" value={`${nex}%`} sub={`nível ${nexLevel(nex)}`} accent />
        <Stat label="Defesa" value={effectiveDefense} sub={armorBonus > 0 ? `+${armorBonus} de proteção` : undefined} />
        <Stat label="Deslocamento" value={`${effectiveMove}m`} />
        <Stat label="Carga" value={`${load.used}/${load.capacity}`} sub={load.overloaded ? "sobrecarregado" : "espaços"} />
        <Stat label="Prestígio" value={sheet.prestige ?? 0} sub={patente.name} />
      </div>
      {load.overloaded && <Note tone="bad">Sobrecarga ativa: Defesa e deslocamento já estão reduzidos nos números acima.</Note>}

      {showStatus && (
        <Panel title="Estado do agente"><StatusPanel conditions={conditions} insanity={insanity} sanStatus={sanStatus} /></Panel>
      )}

      <Workspace<Section> label="Seções da ficha" items={items} value={section} onChange={setSection}>
        {section === "testes" && (
          <div className="k-stack">
            <Panel title="Atributos">
              <div className="ox-orbs">
                {ATTR_KEYS.map((k) => <Orb key={k} label={ATTR_LABEL[k]} value={attrs[k]} mod={ATTR_ABBR[k]} />)}
              </div>
            </Panel>
            <Panel title="Perícias" actions={<DegreeLegend />}>
              <SkillRead skills={skills} />
            </Panel>
          </div>
        )}

        {section === "poderes" && (
          <div className="k-stack">
            {unlocked.length > 0 && (
              <Panel title={`Habilidades de ${cls?.name}`}>
                <ul className="ox-feats">
                  {unlocked.map((a) => (
                    <li key={a.nex}><Badge tone="accent">NEX {a.nex}%</Badge><p className="k-text">{a.description}</p></li>
                  ))}
                </ul>
              </Panel>
            )}
            {origin && (
              <Panel title={`Poder de origem · ${origin.powerName}`}><p className="k-text">{origin.powerDesc}</p></Panel>
            )}
            {chosenTrail ? (
              <Panel title={`Trilha · ${chosenTrail.name}`}>
                <p className="k-text ox-lead">{chosenTrail.description}</p>
                <ul className="ox-feats">
                  {chosenTrail.powers.map((p) => {
                    const open = p.nex <= nex;
                    return (
                      <li key={p.nex} data-locked={open ? undefined : ""}>
                        <Badge tone={open ? "accent" : "neutral"}>NEX {p.nex}%{open ? "" : " · bloqueado"}</Badge>
                        <div><b>{p.name}</b><p className="k-text">{p.description}</p></div>
                      </li>
                    );
                  })}
                </ul>
              </Panel>
            ) : classTrails.length > 0 && nex >= 10 ? (
              <Note>Este agente ainda não tem trilha. Use <b>Evoluir</b> para escolher uma; ela rende poderes nos NEX 10%, 40%, 65% e 99%.</Note>
            ) : null}
            {chosenPowers.length > 0 && (
              <Panel title={`Poderes de ${cls?.name}`}>
                <ul className="ox-feats">
                  {chosenPowers.map((p) => <li key={p.id}><div><b>{p.name}</b><p className="k-text">{p.description}</p></div></li>)}
                </ul>
              </Panel>
            )}
            {chosenParanormal.length > 0 && (
              <Panel title="Poderes paranormais">
                <ul className="ox-feats">
                  {chosenParanormal.map((p) => <li key={p.id}><div><b>{p.name}</b><p className="k-text">{p.description}</p></div></li>)}
                </ul>
              </Panel>
            )}
          </div>
        )}

        {section === "rituais" && (
          <Panel title={`Rituais${maxRitualCircle(nex) ? ` · até o ${maxRitualCircle(nex)}º círculo` : ""}`}>
            {knownRituals.length === 0
              ? <Empty icon={<ScrollText />} title="Nenhum ritual conhecido">Abra o modo Editar e marque os rituais que o agente domina.</Empty>
              : <RitualBook ids={knownRituals} nex={nex} />}
          </Panel>
        )}

        {section === "equipo" && (
          <div className="k-stack">
            <div className="k-grid" style={{ "--k-min": "250px" } as React.CSSProperties}>
              {weapons.map((c, i) => <WeaponCard key={`w${i}`} item={c} />)}
              {protections.map((c, i) => <ProtectionCard key={`p${i}`} item={c} />)}
              {generals.map((c, i) => <GeneralCard key={`g${i}`} item={c} />)}
            </div>
            <CursePricePanel weapons={weapons} protections={protections} generals={generals} />
          </div>
        )}

        {section === "identidade" && (
          <Panel title="Identidade" actions={<Eye aria-hidden />}><IdentityRead background={background} /></Panel>
        )}
      </Workspace>
    </div>
  );
}
