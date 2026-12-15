"use client";

import { useState } from "react";
import { Crosshair, Dices, Minus, Plus, RefreshCw, Wrench, X } from "lucide-react";
import { ARMORS, armorToSheetSlot } from "@/lib/cyberpunk/armor";
import { BODY_CRITICALS, HEAD_CRITICALS, getCriticalByKey, rollCriticalInjury, type CritLocation } from "@/lib/cyberpunk/criticalInjuries";
import { SKILLS_MAP } from "@/lib/cyberpunk/data";
import { applyDamage, effectiveSp } from "@/lib/cyberpunk/rules";
import { QUALITY_LABEL, WEAPONS, WEAPONS_MAP, qualityAttackBonus, type WeaponQuality } from "@/lib/cyberpunk/weapons";
import { summarizeOutcome } from "@/lib/items/custom";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { Badge, Button, Empty, Field, IconButton, Input, Note, Panel, Select } from "@/components/kit";
import { vars } from "../parts";
import { autoModifier, skillLabel, type ArmorSlot, type SheetInjury, type SheetWeapon, type TabProps } from "../sheetModel";

type SlotKey = "head" | "body" | "shield";
const SLOT_LABEL: Record<SlotKey, string> = { head: "Cabeça", body: "Corpo", shield: "Escudo (HP)" };

export function CombatTab({ sh, patch, roll, push, rollDamage, characterId, customItems }: TabProps & { characterId: string; customItems: unknown }) {
  const [dv, setDv] = useState("");
  const [pick, setPick] = useState("");
  const [dmg, setDmg] = useState(0);
  const [loc, setLoc] = useState<CritLocation>("body");
  const [melee, setMelee] = useState(false);
  const [crit, setCrit] = useState(false);
  const [ignore, setIgnore] = useState(false);
  const [lastApplied, setLastApplied] = useState<string | null>(null);
  const [critPick, setCritPick] = useState("");

  const dvNum = dv.trim() === "" ? null : Number(dv);
  const owned = sh.criticalInjuries.map((c) => c.key);

  function attack(w: SheetWeapon) {
    const def = SKILLS_MAP[w.skill];
    const stat = def?.stat ?? "ref";
    if (w.mag !== null && (w.ammo ?? 0) > 0) updateWeapon(w.id, { ammo: (w.ammo ?? 0) - 1 });
    const q = qualityAttackBonus(w.quality);
    roll(`Ataque · ${w.name}${q ? " (excelente +1)" : ""}`, sh[stat], sh.skills[w.skill] ?? 0, { modifier: autoModifier(sh, stat) + q, dv: dvNum });
  }

  function updateWeapon(id: string, p: Partial<SheetWeapon>) {
    patch({ weapons: sh.weapons.map((w) => (w.id === id ? { ...w, ...p } : w)) });
  }

  function addWeapon() {
    const w = WEAPONS_MAP[pick];
    if (!w) return;
    patch({
      weapons: [...sh.weapons, {
        id: crypto.randomUUID(), name: w.name, skill: w.skill, damage: w.damage, rof: w.rof, mag: w.mag, ammo: w.mag,
        hands: w.hands, concealable: w.concealable, quality: w.quality, notes: w.notes,
      }],
    });
    setPick("");
  }

  function setSlot(slot: SlotKey, value: ArmorSlot | undefined) {
    const armor = { ...sh.armor };
    if (value) armor[slot] = value; else delete armor[slot];
    patch({ armor });
  }

  function equip(slot: "head" | "body", key: string) {
    const a = ARMORS.find((x) => x.key === key);
    if (a) setSlot(slot, armorToSheetSlot(a));
  }

  // Cálculo de dano recebido. O local "cabeça" já implica tiro mirado.
  const slot = sh.armor[loc];
  const calc = applyDamage({
    sp: slot?.sp ?? 0, damage: dmg, melee, headshot: loc === "head",
    crackedSkull: owned.includes("crackedSkull"), critical: crit, ignoreArmor: ignore,
  });

  function applyIncoming() {
    if (dmg <= 0 && !crit) return;
    const hp = Math.max(0, sh.hpCurrent - calc.damageTaken);
    const p: Parameters<typeof patch>[0] = { hpCurrent: hp };
    if (slot && calc.newSp !== slot.sp) p.armor = { ...sh.armor, [loc]: { ...slot, sp: calc.newSp } };
    let msg = `−${calc.damageTaken} HP${calc.newSp !== (slot?.sp ?? 0) ? ` · PA ${slot?.sp} → ${calc.newSp}` : ""}`;
    if (crit) {
      const inj = rollCriticalInjury(loc, owned);
      p.criticalInjuries = [...sh.criticalInjuries, { id: crypto.randomUUID(), key: inj.key, name: inj.name, location: inj.location, effect: inj.effect }];
      msg += ` · Ferimento crítico: ${inj.name}`;
    }
    patch(p);
    setLastApplied(msg);
    setCrit(false);
  }

  function addInjury(key: string) {
    const c = getCriticalByKey(key);
    if (!c || owned.includes(key)) return;
    patch({ criticalInjuries: [...sh.criticalInjuries, { id: crypto.randomUUID(), key: c.key, name: c.name, location: c.location, effect: c.effect }] });
    setCritPick("");
  }

  function removeInjury(i: SheetInjury) {
    patch({ criticalInjuries: sh.criticalInjuries.filter((x) => x.id !== i.id) });
  }

  return (
    <div className="k-split" style={vars({ "--k-aside": "380px" })}>
      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel
          title="Armas" eyebrow="Arsenal"
          actions={
            <Field label="DV do alvo" htmlFor="cp-dv-atk" className="cpx-dvfield">
              <Input id="cp-dv-atk" type="number" numeric value={dv} placeholder="—" onChange={(e) => setDv(e.target.value)} style={{ width: 90, minHeight: 36 }} />
            </Field>
          }
        >
          <div className="k-stack">
            {sh.weapons.length === 0 && <Empty icon={<Crosshair />} title="Mãos vazias">Escolha uma arma abaixo para ter ataque e dano a um toque.</Empty>}
            {sh.weapons.map((w) => {
              const def = SKILLS_MAP[w.skill];
              const base = (def ? sh[def.stat] : 0) + (sh.skills[w.skill] ?? 0);
              const empty = w.mag !== null && (w.ammo ?? 0) <= 0;
              return (
                <div key={w.id} className="cpx-row" style={{ flexDirection: "column" }}>
                  <div className="k-row k-row--between" style={{ width: "100%", alignItems: "flex-start" }}>
                    <div className="cpx-row__body">
                      <p className="cpx-row__name">{w.name}</p>
                      <p className="k-small">{w.damage} · ROF {w.rof} · {def ? skillLabel(w.skill) : w.skill} {base} · {w.hands} mão(s)</p>
                      {w.notes && <p className="k-small">{w.notes}</p>}
                    </div>
                    {w.mag !== null && (
                      <div className="k-row" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                        <Badge tone={empty ? "bad" : "accent"}>Munição {w.ammo ?? 0}/{w.mag}</Badge>
                        <Button size="sm" icon={<RefreshCw />} onClick={() => updateWeapon(w.id, { ammo: w.mag })}>Recarregar</Button>
                      </div>
                    )}
                  </div>
                  <div className="cpx-actions">
                    <Button variant="primary" size="sm" icon={<Crosshair />} onClick={() => attack(w)} disabled={empty}>Atacar</Button>
                    <Button size="sm" icon={<Dices />} onClick={() => rollDamage(`Dano · ${w.name}`, w.damage)}>Dano {w.damage}</Button>
                    <Select aria-label={`Qualidade de ${w.name}`} title="Excelente: +1 no ataque" value={w.quality in QUALITY_LABEL ? w.quality : "standard"}
                      onChange={(e) => updateWeapon(w.id, { quality: e.target.value })} style={{ width: "auto", minHeight: 36 }}>
                      {(Object.keys(QUALITY_LABEL) as WeaponQuality[]).map((k) => <option key={k} value={k}>{QUALITY_LABEL[k]}{k === "excellent" ? " (+1 ataque)" : ""}</option>)}
                    </Select>
                    <IconButton size="sm" label={`Remover ${w.name}`} onClick={() => patch({ weapons: sh.weapons.filter((x) => x.id !== w.id) })}><X /></IconButton>
                  </div>
                </div>
              );
            })}
            <div className="cpx-actions">
              <Select aria-label="Escolher arma do catálogo" value={pick} onChange={(e) => setPick(e.target.value)} style={{ flex: "1 1 220px" }}>
                <option value="">Escolher arma…</option>
                {WEAPONS.map((w) => <option key={w.key} value={w.key}>{w.name} · {w.damage}</option>)}
              </Select>
              <Button variant="primary" icon={<Plus />} onClick={addWeapon} disabled={!pick}>Pegar arma</Button>
            </div>
          </div>
        </Panel>

        <CustomItemsPanel characterId={characterId} initial={customItems}
          onRoll={(o, label) => { const s = summarizeOutcome(o); push({ label, total: o.total, sides: s.sides, detail: `${o.formula} → ${s.detail}` }); }} />

        <Panel title="Armadura" eyebrow="PA por local">
          <div className="k-stack">
            {(["head", "body", "shield"] as SlotKey[]).map((k) => {
              const a = sh.armor[k];
              return (
                <div key={k} className="cpx-row" style={{ flexDirection: "column" }}>
                  <div className="k-row k-row--between" style={{ width: "100%" }}>
                    <div className="cpx-row__body">
                      <span className="k-eyebrow">{SLOT_LABEL[k]}</span>
                      <p className="cpx-row__name">{a ? a.name : "Sem proteção"}{a && a.penalty < 0 && <span className="k-small"> · {a.penalty} REF/DES/MOV</span>}</p>
                    </div>
                    {a && (
                      <span className="cpx-qty">
                        <IconButton size="sm" label={`Menos 1 em ${SLOT_LABEL[k]}`} onClick={() => setSlot(k, { ...a, sp: Math.max(0, a.sp - 1) })}><Minus /></IconButton>
                        <b style={{ color: a.sp < a.spMax ? "var(--gold)" : undefined }}>{a.sp}/{a.spMax}</b>
                        <IconButton size="sm" label={`Mais 1 em ${SLOT_LABEL[k]}`} onClick={() => setSlot(k, { ...a, sp: Math.min(a.spMax, a.sp + 1) })}><Plus /></IconButton>
                      </span>
                    )}
                  </div>
                  <div className="cpx-actions">
                    {k !== "shield" && (
                      <Select aria-label={`Vestir ${SLOT_LABEL[k]}`} value="" onChange={(e) => equip(k, e.target.value)} style={{ flex: "1 1 180px", minHeight: 36 }}>
                        <option value="">Trocar armadura…</option>
                        {ARMORS.filter((x) => x.slots.includes(k)).map((x) => <option key={x.key} value={x.key}>{x.name} · PA {x.sp}</option>)}
                      </Select>
                    )}
                    {a && <Button size="sm" icon={<Wrench />} onClick={() => setSlot(k, { ...a, sp: a.spMax })}>Reparar</Button>}
                    {a && <IconButton size="sm" label={`Tirar ${SLOT_LABEL[k]}`} onClick={() => setSlot(k, undefined)}><X /></IconButton>}
                  </div>
                </div>
              );
            })}
            <p className="k-small">A PA não soma entre camadas e cai 1 cada vez que um ataque a atravessa. A penalidade de REF/DES/MOV vem da pior peça.</p>
          </div>
        </Panel>
      </div>

      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel title="Levar dano" eyebrow="Calculadora" tone="glow">
          <div className="k-stack">
            <div className="k-grid" style={vars({ "--k-min": "140px" })}>
              <Field label="Dano rolado" htmlFor="cp-dmg">
                <Input id="cp-dmg" type="number" numeric min={0} value={dmg} onChange={(e) => setDmg(Math.max(0, parseInt(e.target.value) || 0))} />
              </Field>
              <Field label="Onde pegou" htmlFor="cp-loc">
                <Select id="cp-loc" value={loc} onChange={(e) => setLoc(e.target.value as CritLocation)}>
                  <option value="body">Corpo</option>
                  <option value="head">Cabeça (×2 no que passa)</option>
                </Select>
              </Field>
            </div>
            <div className="cpx-checks">
              <label className="cpx-check"><input type="checkbox" checked={melee} onChange={(e) => setMelee(e.target.checked)} /> Arma branca (metade da PA)</label>
              <label className="cpx-check"><input type="checkbox" checked={crit} onChange={(e) => setCrit(e.target.checked)} /> Crítico (dois 6)</label>
              <label className="cpx-check"><input type="checkbox" checked={ignore} onChange={(e) => setIgnore(e.target.checked)} /> Ignora armadura</label>
            </div>
            <div className="cpx-calc" aria-live="polite">
              PA do local: <b>{slot?.sp ?? 0}</b>{melee && !ignore && <> (efetiva <b>{effectiveSp(slot?.sp ?? 0, true)}</b>)</>}<br />
              Atravessa: <b>{calc.throughArmor}</b>{loc === "head" && calc.throughArmor > 0 && <> × {owned.includes("crackedSkull") ? 3 : 2}</>}{crit && <> + 5 (crítico)</>}<br />
              Dano ao HP: <b data-bad="true">{calc.damageTaken}</b>
              {calc.newSp !== (slot?.sp ?? 0) && <> · PA fica em <b>{calc.newSp}</b></>}
            </div>
            <div className="cpx-actions">
              <Button variant="danger" onClick={applyIncoming} disabled={dmg <= 0 && !crit}>Aplicar na ficha</Button>
              {lastApplied && <span className="k-small" style={{ color: "var(--gold)" }}>{lastApplied}</span>}
            </div>
          </div>
        </Panel>

        <Panel title="Ferimentos críticos" eyebrow={`${sh.criticalInjuries.length} ativo(s)`}>
          <div className="k-stack">
            {sh.criticalInjuries.length === 0 && <p className="k-small">Nenhum ferimento crítico. Bom sinal.</p>}
            {sh.criticalInjuries.map((i) => (
              <div key={i.id} className="cpx-row cpx-row--bad">
                <div className="cpx-row__body">
                  <p className="cpx-row__name" style={{ color: "var(--danger)" }}>{i.name} <span className="k-small">({i.location === "head" ? "cabeça" : "corpo"})</span></p>
                  <p className="k-text">{i.effect}</p>
                </div>
                <Button size="sm" onClick={() => removeInjury(i)} title="Marcar como curado">Curado</Button>
              </div>
            ))}
            <Select aria-label="Registrar ferimento crítico" value={critPick} onChange={(e) => addInjury(e.target.value)}>
              <option value="">Registrar ferimento…</option>
              <optgroup label="Corpo">{BODY_CRITICALS.filter((c) => !owned.includes(c.key)).map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</optgroup>
              <optgroup label="Cabeça">{HEAD_CRITICALS.filter((c) => !owned.includes(c.key)).map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</optgroup>
            </Select>
            <Note>Alguns ferimentos aumentam a penalidade-base da Salvaguarda contra a Morte; a ficha soma isso sozinha.</Note>
          </div>
        </Panel>
      </div>
    </div>
  );
}
