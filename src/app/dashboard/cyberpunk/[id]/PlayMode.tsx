"use client";

// ─── Cyberpunk RED — Modo Jogar ──────────────────────────────────────────────
// Tudo em linhas: no alto, a mesa (vida, humanidade, sorte, números, dados e
// histórico); embaixo, uma aba por assunto, com uma linha por teste.

import { useRef, useState, type CSSProperties } from "react";
import { Backpack, Cpu, Crosshair, Dices, Minus, NotebookPen, Plus, RefreshCw, ShieldPlus, Target, Terminal, X } from "lucide-react";
import { ARMORS, armorToSheetSlot } from "@/lib/cyberpunk/armor";
import { BODY_CRITICALS, HEAD_CRITICALS, getCriticalByKey, rollCriticalInjury, type CritLocation } from "@/lib/cyberpunk/criticalInjuries";
import { CYBERWARE, CYBERWARE_MAP, CYBER_CATEGORY_LABEL, cyberwareToSheetItem, rollHumanityLoss, slotsFree } from "@/lib/cyberpunk/cyberware";
import { getRole, STATS } from "@/lib/cyberpunk/data";
import { ALL_GEAR, GEAR_MAP, LIFESTYLES, sheetGearItem, THERAPY } from "@/lib/cyberpunk/gear";
import { BLACK_ICE, BLACK_ICE_SLOTS, CYBERDECK, CYBERDECK_HARDWARE, getProgram, INTERFACE_ABILITIES, netActionsForRank, PROGRAMS } from "@/lib/cyberpunk/netrunning";
import {
  applyDamage, beatsDv, currentEmp, deathSaveSucceeds, isCyberpsycho, moveDistance, rollCheck, rollD, rollDice, rollInitiative, seriousThreshold,
} from "@/lib/cyberpunk/rules";
import { QUALITY_LABEL, qualityAttackBonus, rollWeaponDamage, WEAPONS, WEAPONS_MAP, type WeaponQuality } from "@/lib/cyberpunk/weapons";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { DicePanel } from "@/components/play/DicePanel";
import { RollHistory } from "@/components/play/RollHistory";
import { VitalBar } from "@/components/play/VitalBar";
import { InfoRow, Line, RollRow, Rows } from "@/components/play/rows";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { summarizeOutcome } from "@/lib/items/custom";
import { Button, IconButton, Input, Select, Stat, Tabs, Textarea, type TabItem } from "@/components/kit";
import { cyberPlace, deathPenalty, money, signed, skillGroups, STAT_SHORT, weaponSkill } from "../_ficha/model";
import { autoModifier, clamp, moveOf, woundOf, type ArmorSlot, type Save, type SheetState, type SheetWeapon } from "../_ficha/state";

type Aba = "pericias" | "combate" | "ciberware" | "rede" | "mochila" | "diario";
type SlotKey = "head" | "body" | "shield";

const WOUND_LABEL = { ok: "Ileso", leve: "Levemente ferido", grave: "Gravemente ferido: −2 em ações", mortal: "Mortalmente ferido" } as const;
const SLOT_LABEL: Record<SlotKey, string> = { head: "Cabeça", body: "Corpo", shield: "Escudo" };
const CLASS_LABEL = { booster: "reforço", defender: "defensor", antiProgram: "antiprograma", antiPersonnel: "antipessoal" } as const;
const CYBER_CATEGORIES = [...new Set(CYBERWARE.map((c) => c.category))];

/** − valor + dentro de uma linha. */
function Count({ label, value, onMinus, onPlus }: { label: string; value: string | number; onMinus: () => void; onPlus: () => void }) {
  return (
    <span className="cx-count">
      <IconButton size="sm" label={`Diminuir ${label}`} onClick={onMinus}><Minus /></IconButton>
      <b>{value}</b>
      <IconButton size="sm" label={`Aumentar ${label}`} onClick={onPlus}><Plus /></IconButton>
    </span>
  );
}

export function PlayMode({ characterId, customItems, sh, save }: { characterId: string; customItems: unknown; sh: SheetState; save: Save }) {
  const [aba, setAba] = useState<Aba>("pericias");
  const [log, setLog] = useState<PlayRollEntry[]>([]);
  const [fx, setFx] = useState<DiceFxRoll | null>(null);
  const rollId = useRef(0);
  const [mod, setMod] = useState("");
  const [dv, setDv] = useState("");
  const [hit, setHit] = useState({ damage: "", loc: "body" as CritLocation, melee: false, crit: false, ignore: false });
  const [charge, setCharge] = useState(true);
  const [amount, setAmount] = useState("100");
  const [ownItem, setOwnItem] = useState("");
  // Texto longo grava ao sair do campo, não a cada tecla.
  const [notes, setNotes] = useState(sh.notes);

  const wound = woundOf(sh);
  const penalty = deathPenalty(sh);
  const role = getRole(sh.role);
  const groups = skillGroups(sh.skills);
  const trained = groups.map((g) => ({ ...g, rows: g.rows.filter((r) => r.level > 0) })).filter((g) => g.rows.length > 0);
  const untrained = groups.flatMap((g) => g.rows).filter((r) => r.level === 0);
  const injuries = sh.criticalInjuries.map((c) => c.key);
  const deck = sh.background.deck ?? [];
  const installed = sh.cyberware.map((c) => c.key);

  const abas: TabItem<Aba>[] = [
    { id: "pericias", label: "Perícias", icon: <Target /> },
    { id: "combate", label: "Combate", icon: <Crosshair /> },
    { id: "ciberware", label: "Ciberware", icon: <Cpu /> },
    ...(sh.role === "netrunner" ? [{ id: "rede" as const, label: "Netrunning", icon: <Terminal /> }] : []),
    { id: "mochila", label: "Mochila", icon: <Backpack /> },
    { id: "diario", label: "Diário", icon: <NotebookPen /> },
  ];

  // ── Rolagens ──────────────────────────────────────────────────────────────
  function push(entry: Omit<PlayRollEntry, "id">, dice: number) {
    const id = ++rollId.current;
    setLog((prev) => [{ ...entry, id }, ...prev].slice(0, 6));
    setFx({ id, label: entry.label, dice, total: entry.total, isCrit: entry.tone === "crit", isFumble: entry.tone === "fumble" });
  }

  /** Base + 1d10, com o modificador da mesa; a DV preenchida diz se passou. */
  function check(label: string, base: number, auto: number) {
    const extra = auto + (parseInt(mod, 10) || 0);
    const r = rollCheck(base, 0, extra);
    const target = parseInt(dv, 10);
    const ok = Number.isFinite(target) ? beatsDv(r.total, target) : null;
    push({
      label, total: r.total,
      detail: `d10 ${r.natural}${r.kind === "explode" ? ` + ${r.extra}` : r.kind === "implode" ? ` − ${r.extra}` : ""} · base ${base}${extra ? ` ${signed(extra)}` : ""}`,
      tone: r.kind === "explode" ? "crit" : r.kind === "implode" ? "fumble" : ok === null ? undefined : ok ? "success" : "fail",
      badge: ok !== null ? `${ok ? "Passa" : "Falha"} (DV ${target})` : r.kind === "explode" ? "Explodiu" : r.kind === "implode" ? "Implodiu" : undefined,
    }, 10);
  }

  function damage(w: SheetWeapon) {
    const r = rollWeaponDamage(w.damage);
    push({
      label: `Dano: ${w.name}`, total: r.total, detail: `[${r.dice.join(", ")}]${r.critical ? " · dois 6: ferimento crítico e +5 direto nos PV" : ""}`,
      ...(r.critical ? { tone: "crit" as const, badge: "Crítico" } : {}),
    }, 6);
  }

  function attack(w: SheetWeapon) {
    const s = weaponSkill(sh, w.skill);
    if (w.mag !== null) setWeapon(w.id, { ammo: Math.max(0, (w.ammo ?? 0) - 1) });
    check(`Ataque: ${w.name}`, s.base, autoModifier(sh, s.stat) + qualityAttackBonus(w.quality));
  }

  function deathSave() {
    const natural = rollD(10);
    const ok = deathSaveSucceeds(sh.body, penalty, natural);
    push({
      label: "Teste de morte", total: natural, detail: `d10 ${natural}${penalty ? ` + ${penalty}` : ""}, precisa ficar abaixo de ${sh.body}`,
      tone: ok ? "success" : "fail", badge: ok ? "Sobrevive" : "Morre",
    }, 10);
    if (ok) save({ deathSavePenalty: Math.min(20, sh.deathSavePenalty + 1) });
  }

  // ── Armas, armadura e dano recebido ───────────────────────────────────────
  const setWeapon = (id: string, p: Partial<SheetWeapon>) => save({ weapons: sh.weapons.map((w) => (w.id === id ? { ...w, ...p } : w)) });

  function addWeapon(key: string) {
    const w = WEAPONS_MAP[key];
    save({
      weapons: [...sh.weapons, {
        id: crypto.randomUUID(), name: w.name, skill: w.skill, damage: w.damage, rof: w.rof, mag: w.mag, ammo: w.mag,
        hands: w.hands, concealable: w.concealable, quality: w.quality, notes: w.notes,
      }],
    });
  }

  function setSlot(slot: SlotKey, value: ArmorSlot | undefined) {
    const armor = { ...sh.armor };
    if (value) armor[slot] = value; else delete armor[slot];
    save({ armor });
  }

  const slot = sh.armor[hit.loc];
  const hitDamage = Math.max(0, parseInt(hit.damage, 10) || 0);
  const taken = applyDamage({
    sp: slot?.sp ?? 0, damage: hitDamage, melee: hit.melee, headshot: hit.loc === "head",
    crackedSkull: injuries.includes("crackedSkull"), critical: hit.crit, ignoreArmor: hit.ignore,
  });

  function takeHit() {
    const p: Partial<SheetState> = { hpCurrent: Math.max(0, sh.hpCurrent - taken.damageTaken) };
    if (slot && taken.newSp !== slot.sp) p.armor = { ...sh.armor, [hit.loc]: { ...slot, sp: taken.newSp } };
    if (hit.crit) {
      const i = rollCriticalInjury(hit.loc, injuries);
      p.criticalInjuries = [...sh.criticalInjuries, { id: crypto.randomUUID(), key: i.key, name: i.name, location: i.location, effect: i.effect }];
    }
    save(p);
    setHit({ ...hit, damage: "", crit: false });
  }

  function addInjury(key: string) {
    const c = getCriticalByKey(key);
    if (c) save({ criticalInjuries: [...sh.criticalInjuries, { id: crypto.randomUUID(), key: c.key, name: c.name, location: c.location, effect: c.effect }] });
  }

  // ── Ciberware, rede e mochila ─────────────────────────────────────────────
  function install(key: string) {
    const def = CYBERWARE_MAP[key];
    const loss = rollHumanityLoss(def);
    save({
      cyberware: [...sh.cyberware, cyberwareToSheetItem(def, crypto.randomUUID(), loss)],
      humanity: clamp(sh.humanity - loss, -100, sh.humanityMax),
      ...(charge ? { eurobucks: Math.max(0, sh.eurobucks - def.cost) } : {}),
    });
    push({ label: `Humanidade perdida: ${def.name}`, total: loss, detail: def.hlDice || "perda fixa", tone: loss > 0 ? "fail" : undefined }, 6);
  }

  function therapy(t: (typeof THERAPY)[number]) {
    const dice = /\d+d\d+/.exec(t.regains)?.[0];
    const gain = dice ? rollDice(dice) : null;
    save({ eurobucks: sh.eurobucks - t.cost, ...(gain ? { humanity: clamp(sh.humanity + gain.total, -100, sh.humanityMax) } : {}) });
    push({ label: t.name, total: gain?.total ?? 0, detail: gain ? `${dice} [${gain.dice.join(", ")}]` : t.regains, tone: "success" }, 6);
  }

  const setDeck = (next: string[]) => save({ background: { ...sh.background, deck: next } });
  const setQty = (id: string, qty: number) => save({ gear: qty <= 0 ? sh.gear.filter((g) => g.id !== id) : sh.gear.map((g) => (g.id === id ? { ...g, qty } : g)) });

  function addGear(key: string) {
    const def = GEAR_MAP[key];
    const has = sh.gear.find((g) => g.name === def.name);
    if (has) setQty(has.id, has.qty + 1);
    else save({ gear: [...sh.gear, sheetGearItem(def, crypto.randomUUID())] });
  }
  function addOwn() {
    if (!ownItem.trim()) return;
    save({ gear: [...sh.gear, { id: crypto.randomUUID(), name: ownItem.trim(), qty: 1, cost: 0, notes: "" }] });
    setOwnItem("");
  }
  const cash = Math.max(0, parseInt(amount, 10) || 0);

  const skillRow = (r: (typeof untrained)[number]) => {
    const auto = autoModifier(sh, r.def.stat);
    const base = sh[r.def.stat] + r.level;
    return (
      <RollRow
        key={r.key} on={r.level > 0} bonus={base + auto} name={r.name}
        meta={`${STAT_SHORT[r.def.stat]} ${sh[r.def.stat]} + nível ${r.level}${auto ? ` · ${signed(auto)}` : ""}`}
        onRoll={() => check(r.name, base, auto)}
      />
    );
  };

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-5, 20px)" } as CSSProperties}>
      {/* A mesa: o que serve a qualquer cena, sempre à vista. */}
      <div className="dl">
        <Line label="Pontos de vida" hint={WOUND_LABEL[wound.state]}>
          <VitalBar label="Pontos de vida" color={hpColor(sh.hpCurrent, sh.hpMax)} cur={sh.hpCurrent} max={sh.hpMax} bigStep={5} onDelta={(d) => save({ hpCurrent: clamp(sh.hpCurrent + d, 0, sh.hpMax) })} />
        </Line>
        {wound.state === "mortal" && (
          <Line label="Teste de morte" tone="bad" hint="Um por turno">
            <span className="k-text">Role 1d10{penalty > 0 && ` + ${penalty}`} e fique abaixo de {sh.body}; um 10 sempre falha. Ações −4 e movimento −6. Estabilizar: Primeiros Socorros ou Paramédico, DV {wound.stabilizeDv}.</span>
            <Button size="sm" variant="primary" icon={<Dices />} onClick={deathSave}>Rolar</Button>
            <Button size="sm" icon={<ShieldPlus />} onClick={() => save({ hpCurrent: 1, deathSavePenalty: 0 })}>Estabilizado: voltar com 1 PV</Button>
          </Line>
        )}
        <Line label="Humanidade" hint={`Empatia agora ${currentEmp(sh.humanity)} de ${sh.emp}`}>
          <VitalBar label="Humanidade" color="#a5b4fc" cur={sh.humanity} max={sh.humanityMax} min={-100} bigStep={5} onDelta={(d) => save({ humanity: clamp(sh.humanity + d, -100, sh.humanityMax) })} />
        </Line>
        {isCyberpsycho(sh.humanity) && (
          <Line label="Ciberpsicose" tone="bad"><span className="k-text">Humanidade abaixo de zero: o mestre conduz o personagem até ele fazer terapia.</span></Line>
        )}
        <Line label="Sorte" hint="Cada ponto soma 1 ao teste">
          <VitalBar label="Sorte" color={PLAY_THEME.cyberpunk.accentLight} cur={sh.luckCurrent} max={sh.luck} onDelta={(d) => save({ luckCurrent: clamp(sh.luckCurrent + d, 0, sh.luck) })} />
          <Button size="sm" variant="ghost" disabled={sh.luckCurrent === sh.luck} onClick={() => save({ luckCurrent: sh.luck })}>Nova sessão: recarregar</Button>
        </Line>
        <Line label="Números">
          <Stat label="PA da cabeça" value={sh.armor.head?.sp ?? 0} />
          <Stat label="PA do corpo" value={sh.armor.body?.sp ?? 0} />
          <Stat label="Movimento" value={`${moveDistance(moveOf(sh))} m`} />
          <Stat label="Grave abaixo de" value={seriousThreshold(sh.hpMax)} />
          <Stat label={role?.abilityName ?? "Grau"} value={sh.roleRank} />
        </Line>
        <Line label="Próximo teste" hint="Vale para tudo abaixo">
          <span className="cx-inline">Modificador<Input aria-label="Modificador" type="number" numeric value={mod} placeholder="0" onChange={(e) => setMod(e.target.value)} /></span>
          <span className="cx-inline">DV<Input aria-label="DV" type="number" numeric value={dv} placeholder="–" onChange={(e) => setDv(e.target.value)} /></span>
          <span className="k-small">Com a DV, o histórico diz se passou. Ferimento e armadura já entram sozinhos.</span>
        </Line>
        <Line label="Dados">
          <DicePanel row theme={PLAY_THEME.cyberpunk} features={{ qty: true }} defaultSides={10} onRoll={(r) => push({ label: r.label, total: r.total, detail: `[${r.rolls.join(", ")}]` }, r.sides)} />
        </Line>
        <Line label="Histórico"><RollHistory log={log} max={5} onClear={() => setLog([])} /></Line>
      </div>

      <Tabs<Aba> label="Seções do modo Jogar" items={abas} value={aba} onChange={setAba} />

      {aba === "pericias" && (
        <>
          <Rows title="Atributos">
            {STATS.map((s) => {
              const auto = autoModifier(sh, s.key);
              return <RollRow key={s.key} bonus={sh[s.key] + auto} name={s.name} meta={auto ? `${STAT_SHORT[s.key]} ${sh[s.key]} · ${signed(auto)}` : s.desc} onRoll={() => check(s.name, sh[s.key], auto)} />;
            })}
          </Rows>
          {trained.map((g) => <Rows key={g.title} title={g.title}>{g.rows.map(skillRow)}</Rows>)}
          <details className="cx-more">
            <summary>Perícias sem nível ({untrained.length})</summary>
            <Rows title="Sem nível" hint="Rolam só com o atributo">{untrained.map(skillRow)}</Rows>
          </details>
        </>
      )}

      {aba === "combate" && (
        <>
          <Rows title="Ataques" hint="Atacar gasta um tiro do carregador">
            <RollRow bonus={sh.ref} name="Iniciativa" meta="Reflexos + 1d10" onRoll={() => { const t = rollInitiative(sh.ref); push({ label: "Iniciativa", total: t, detail: `d10 ${t - sh.ref} + ${sh.ref}` }, 10); }} />
            {sh.weapons.map((w) => {
              const s = weaponSkill(sh, w.skill);
              const auto = autoModifier(sh, s.stat) + qualityAttackBonus(w.quality);
              const dry = w.mag !== null && (w.ammo ?? 0) <= 0;
              return (
                <RollRow
                  key={w.id} on bonus={s.base + auto} name={w.name} disabled={dry} title={dry ? "Sem munição" : undefined}
                  meta={[s.name, `cadência ${w.rof}`, w.hands > 1 && "duas mãos", w.mag !== null && `munição ${w.ammo ?? 0} de ${w.mag}`, w.notes].filter(Boolean).join(" · ")}
                  onRoll={() => attack(w)} damage={w.damage} onDamage={() => damage(w)}
                >
                  {w.mag !== null && <IconButton size="sm" label={`Recarregar ${w.name}`} onClick={() => setWeapon(w.id, { ammo: w.mag })}><RefreshCw /></IconButton>}
                  <Select className="cx-select" aria-label={`Qualidade de ${w.name}`} value={w.quality in QUALITY_LABEL ? w.quality : "standard"} onChange={(e) => setWeapon(w.id, { quality: e.target.value })}>
                    {(Object.keys(QUALITY_LABEL) as WeaponQuality[]).map((k) => <option key={k} value={k}>{QUALITY_LABEL[k]}</option>)}
                  </Select>
                  <IconButton size="sm" label={`Largar ${w.name}`} onClick={() => save({ weapons: sh.weapons.filter((x) => x.id !== w.id) })}><X /></IconButton>
                </RollRow>
              );
            })}
            <InfoRow name="Outra arma" meta="Entra com o carregador cheio.">
              <Select className="dl-select" aria-label="Pegar arma do catálogo" value="" onChange={(e) => addWeapon(e.target.value)}>
                <option value="">Pegar arma…</option>
                {WEAPONS.map((w) => <option key={w.key} value={w.key}>{w.name} · {w.damage}</option>)}
              </Select>
            </InfoRow>
          </Rows>

          <div className="dl">
            <Line label="Levei dano" hint="Desconta a armadura">
              <span className="cx-inline">Dano<Input aria-label="Dano" type="number" numeric min={0} value={hit.damage} placeholder="0" onChange={(e) => setHit({ ...hit, damage: e.target.value })} /></span>
              <Select className="dl-select" aria-label="Onde pegou" value={hit.loc} onChange={(e) => setHit({ ...hit, loc: e.target.value as CritLocation })}>
                <option value="body">No corpo</option>
                <option value="head">Na cabeça (dobra o que passa)</option>
              </Select>
              {([["melee", "Arma branca"], ["crit", "Crítico"], ["ignore", "Ignora armadura"]] as const).map(([k, label]) => (
                <label key={k} className="cx-check"><input type="checkbox" checked={hit[k]} onChange={(e) => setHit({ ...hit, [k]: e.target.checked })} /> {label}</label>
              ))}
              <span className="k-text" aria-live="polite">PA {slot?.sp ?? 0}{hit.melee && !hit.ignore ? " pela metade" : ""}: passam <b>{taken.damageTaken}</b>{slot && taken.newSp !== slot.sp ? ` e a PA cai para ${taken.newSp}` : ""}.</span>
              <Button size="sm" variant="danger" disabled={hitDamage === 0 && !hit.crit} onClick={takeHit}>Tirar {taken.damageTaken} PV</Button>
            </Line>
          </div>

          <Rows title="Armadura" hint="Cai 1 quando um ataque atravessa; vale a maior de cada local">
            {(["head", "body", "shield"] as const).map((k) => {
              const a = sh.armor[k];
              return (
                <InfoRow key={k} on={!!a} name={`${SLOT_LABEL[k]}: ${a?.name ?? "sem proteção"}`} meta={a?.penalty ? `${signed(a.penalty)} em Reflexos, Destreza e Movimento` : undefined}>
                  {a && <Count label={`proteção de ${SLOT_LABEL[k].toLowerCase()}`} value={`${a.sp}/${a.spMax}`} onMinus={() => setSlot(k, { ...a, sp: Math.max(0, a.sp - 1) })} onPlus={() => setSlot(k, { ...a, sp: Math.min(a.spMax, a.sp + 1) })} />}
                  {a && a.sp < a.spMax && <Button size="sm" onClick={() => setSlot(k, { ...a, sp: a.spMax })}>Reparar</Button>}
                  {k !== "shield" && (
                    <Select className="dl-select" aria-label={`Vestir em ${SLOT_LABEL[k]}`} value="" onChange={(e) => { const x = ARMORS.find((n) => n.key === e.target.value); if (x) setSlot(k, armorToSheetSlot(x)); }}>
                      <option value="">{a ? "Trocar…" : "Vestir…"}</option>
                      {ARMORS.filter((x) => x.slots.includes(k)).map((x) => <option key={x.key} value={x.key}>{x.name} · PA {x.sp}</option>)}
                    </Select>
                  )}
                  {a && <IconButton size="sm" label={`Tirar ${a.name}`} onClick={() => setSlot(k, undefined)}><X /></IconButton>}
                </InfoRow>
              );
            })}
          </Rows>

          <Rows title="Ferimentos críticos" hint="Alguns pesam no teste de morte; a ficha já soma">
            {sh.criticalInjuries.map((i) => (
              <InfoRow key={i.id} name={`${i.name} (${i.location === "head" ? "cabeça" : "corpo"})`} meta={i.effect}>
                <Button size="sm" onClick={() => save({ criticalInjuries: sh.criticalInjuries.filter((x) => x.id !== i.id) })}>Curado</Button>
              </InfoRow>
            ))}
            <InfoRow name={sh.criticalInjuries.length ? "Outro ferimento" : "Nenhum ferimento crítico"}>
              <Select className="dl-select" aria-label="Registrar ferimento crítico" value="" onChange={(e) => addInjury(e.target.value)}>
                <option value="">Registrar…</option>
                {([["Corpo", BODY_CRITICALS], ["Cabeça", HEAD_CRITICALS]] as const).map(([label, list]) => (
                  <optgroup key={label} label={label}>{list.filter((c) => !injuries.includes(c.key)).map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}</optgroup>
                ))}
              </Select>
            </InfoRow>
          </Rows>
        </>
      )}

      {aba === "ciberware" && (
        <>
          <Rows title="Implantes" hint={`${sh.cyberware.reduce((n, c) => n + c.humanityLoss, 0)} de Humanidade perdida no total`}>
            {sh.cyberware.map((c) => {
              const free = CYBERWARE_MAP[c.key]?.provides ? slotsFree(c.key, installed) : null;
              return (
                <InfoRow key={c.id} name={c.name} meta={<>{[cyberPlace(c.category), `perda ${c.humanityLoss}`, free !== null && `${free} ${free === 1 ? "espaço livre" : "espaços livres"}`].filter(Boolean).join(" · ")}{c.notes && <><br />{c.notes}</>}</>}>
                  <IconButton size="sm" label={`Remover ${c.name}; a Humanidade perdida não volta`} onClick={() => save({ cyberware: sh.cyberware.filter((x) => x.id !== c.id) })}><X /></IconButton>
                </InfoRow>
              );
            })}
            {sh.cyberware.length === 0 && <InfoRow name="Só carne e osso" meta="Nenhum implante instalado." />}
            <InfoRow name="Instalar implante" meta="Rola a Humanidade perdida na hora.">
              <label className="cx-check"><input type="checkbox" checked={charge} onChange={(e) => setCharge(e.target.checked)} /> Cobrar o preço</label>
              <Select className="dl-select" aria-label="Instalar ciberware" value="" onChange={(e) => install(e.target.value)}>
                <option value="">Escolher implante…</option>
                {CYBER_CATEGORIES.map((cat) => (
                  <optgroup key={cat} label={CYBER_CATEGORY_LABEL[cat]}>
                    {CYBERWARE.filter((c) => c.category === cat).map((c) => <option key={c.key} value={c.key}>{c.name} · {c.cost} eb · perda {c.hlDice || c.hl}</option>)}
                  </optgroup>
                ))}
              </Select>
            </InfoRow>
          </Rows>
          <Rows title="Terapia" hint={`Você tem ${money(sh.eurobucks)}`}>
            {THERAPY.map((t) => (
              <InfoRow key={t.key} name={t.name} meta={`${t.regains} · DV ${t.dv} para quem trata`}>
                <Button size="sm" variant="secondary" disabled={sh.eurobucks < t.cost} onClick={() => therapy(t)}>Fazer sessão · {t.cost} eb</Button>
              </InfoRow>
            ))}
          </Rows>
        </>
      )}

      {aba === "rede" && (
        <>
          <Rows title={`Interface ${sh.roleRank}`} hint={`${netActionsForRank(sh.roleRank)} ações de NET por turno`}>
            {INTERFACE_ABILITIES.map((a) => {
              const auto = autoModifier(sh, "int");
              return <RollRow key={a.key} bonus={sh.roleRank + auto} name={a.name} meta={a.desc} onRoll={() => check(a.name, sh.roleRank, auto)} />;
            })}
          </Rows>
          <Rows title="Ciberdeck" hint={`${deck.length} de ${CYBERDECK.slots} espaços`}>
            {deck.map((key, i) => {
              const p = getProgram(key);
              return p && (
                <InfoRow key={`${key}-${i}`} name={p.name} meta={<>{`${CLASS_LABEL[p.cls]} · ataque ${p.atk} · defesa ${p.def} · REZ ${p.rez}`}<br />{p.effect}</>}>
                  {p.atk > 0 && <Button size="sm" variant="secondary" icon={<Dices />} onClick={() => check(p.name, sh.roleRank + p.atk, autoModifier(sh, "int"))}>Atacar {signed(sh.roleRank + p.atk)}</Button>}
                  <IconButton size="sm" label={`Remover ${p.name}`} onClick={() => setDeck(deck.filter((_, j) => j !== i))}><X /></IconButton>
                </InfoRow>
              );
            })}
            <InfoRow name="Instalar programa" meta={`Cada um ocupa 1 espaço; Black ICE ocupa ${BLACK_ICE_SLOTS}. ${CYBERDECK_HARDWARE.map((h) => `${h.name}: ${h.effect}`).join(" ")}`}>
              <Select className="dl-select" aria-label="Instalar programa" value="" disabled={deck.length >= CYBERDECK.slots} onChange={(e) => setDeck([...deck, e.target.value])}>
                <option value="">Escolher programa…</option>
                {PROGRAMS.map((p) => <option key={p.key} value={p.key}>{p.name} · {CLASS_LABEL[p.cls]} · {p.cost} eb</option>)}
              </Select>
            </InfoRow>
          </Rows>
          <Rows title="Black ICE" hint="Consulta rápida">
            {BLACK_ICE.map((b) => <InfoRow key={b.key} name={b.name} meta={`${b.cls === "antiPersonnel" ? "Antipessoal" : "Antiprograma"} · ${b.cost} eb. ${b.effect}`} />)}
          </Rows>
        </>
      )}

      {aba === "mochila" && (
        <>
          <div className="dl">
            <Line label="Eurobucks">
              <b className="cx-money">{money(sh.eurobucks)}</b>
              <span className="cx-inline">Valor<Input aria-label="Valor" type="number" numeric min={0} value={amount} onChange={(e) => setAmount(e.target.value)} /></span>
              <Button size="sm" variant="danger" onClick={() => save({ eurobucks: Math.max(0, sh.eurobucks - cash) })}>Gastar</Button>
              <Button size="sm" variant="secondary" onClick={() => save({ eurobucks: Math.min(10_000_000, sh.eurobucks + cash) })}>Receber</Button>
            </Line>
            <Line label="Reputação" hint="De 0 a 10"><Count label="reputação" value={sh.reputation} onMinus={() => save({ reputation: Math.max(0, sh.reputation - 1) })} onPlus={() => save({ reputation: Math.min(10, sh.reputation + 1) })} /></Line>
            <Line label="Pontos de melhoria" hint="De 10 em 10"><Count label="pontos de melhoria" value={sh.improvementPoints} onMinus={() => save({ improvementPoints: Math.max(0, sh.improvementPoints - 10) })} onPlus={() => save({ improvementPoints: sh.improvementPoints + 10 })} /></Line>
            <Line label="Custo de vida" hint="Por mês">{LIFESTYLES.map((l) => <Stat key={l.key} label={l.name} value={`${l.cost} eb`} />)}</Line>
          </div>
          <Rows title="Equipamento" hint="">
            {sh.gear.map((g) => (
              <InfoRow key={g.id} name={g.name} meta={g.notes}>
                <Count label={g.name} value={g.qty} onMinus={() => setQty(g.id, g.qty - 1)} onPlus={() => setQty(g.id, g.qty + 1)} />
                <IconButton size="sm" label={`Tirar ${g.name}`} onClick={() => setQty(g.id, 0)}><X /></IconButton>
              </InfoRow>
            ))}
            <InfoRow name="Guardar item">
              <Select className="dl-select" aria-label="Item do catálogo" value="" onChange={(e) => addGear(e.target.value)}>
                <option value="">Do catálogo…</option>
                {ALL_GEAR.map((g) => <option key={g.key} value={g.key}>{g.name} · {g.cost} eb</option>)}
              </Select>
              <Input className="dl-select" aria-label="Item próprio" value={ownItem} maxLength={60} placeholder="Ou escreva o nome" onChange={(e) => setOwnItem(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addOwn(); }} />
              <Button size="sm" disabled={!ownItem.trim()} onClick={addOwn}>Guardar</Button>
            </InfoRow>
          </Rows>
          <div className="dl-own">
            <CustomItemsPanel
              characterId={characterId} initial={customItems}
              onRoll={(o, label) => { const r = summarizeOutcome(o); push({ label, total: o.total, detail: `${o.formula} [${r.dice.join(", ")}]` }, r.sides); }}
            />
          </div>
        </>
      )}

      {aba === "diario" && (
        <div className="dl">
          <Line label="Diário" hint="Salva ao sair do campo">
            <Textarea aria-label="Diário" rows={10} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => save({ notes })} placeholder="Contatos, dívidas, pistas, nomes de fixers…" />
          </Line>
        </div>
      )}

      <RollToast roll={fx} color={PLAY_THEME.cyberpunk.accent} edgeColor={PLAY_THEME.cyberpunk.accentLight} emissive={PLAY_THEME.cyberpunk.dieEmissive} />
    </div>
  );
}
