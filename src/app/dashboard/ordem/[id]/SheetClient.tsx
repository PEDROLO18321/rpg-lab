"use client";

import { useState, useRef, useCallback } from "react";
import { BookOpen, Dices, Pencil, TrendingUp } from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { ExportJsonButton } from "@/components/dashboard/ExportJsonButton";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { PLAY_THEME } from "@/components/play/theme";
import { Badge, Button, Monogram, Page, Tabs } from "@/components/kit";
import {
  ATTR_LABEL, type AttrKey, SKILL_BY_ID, TRAIN_LABEL, type TrainDegree,
  CLASS_BY_ID, patenteForPP, rollSkill,
} from "@/lib/ordem/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import {
  WEAPON_BY_ID, PROTECTION_BY_ID, GENERAL_BY_ID,
  armorDefenseBonus, loadStatus, OVERLOAD_DEFENSE_PENALTY, OVERLOAD_MOVE_PENALTY,
} from "@/lib/ordem/items";
import {
  normalizeItems, weaponSpaceDelta, protectionSpaceDelta, accessorySpaceDelta, isAccessory,
  weaponEffectSummary, effectiveCrit, threatRange, type ConfiguredItem,
} from "@/lib/ordem/modifications";
import { parseDice, rollTerms, type RollOutcome } from "@/lib/dice/expression";
import { summarizeOutcome } from "@/lib/items/custom";
import { sanityStatus, lifeStatus } from "@/lib/ordem/sanity";
import { nextNexValue } from "@/lib/ordem/leveling";
import type { ClassId } from "@/lib/ordem/data";
import { LevelUpModal } from "./LevelUpModal";
import { SheetSummary } from "./SheetSummary";
import { SheetPlay } from "./SheetPlay";
import { SheetEdit } from "./SheetEdit";
import { parse, type AnyChar, type InsanityData, type Pool, type RollLog, type SheetCtx } from "./sheet-types";
import "./ordem-sheet.css";

type SheetMode = "ficha" | "jogar" | "editar";

export function SheetClient({ character }: { character: AnyChar }) {
  const sheet = character.ordemSheet;
  const cls = sheet.className ? CLASS_BY_ID[sheet.className as ClassId] : null;
  const origin = sheet.origin ? ORIGIN_BY_ID[sheet.origin] : null;
  const editor = useSheetAccess()?.editor;

  const [mode, setMode] = useState<SheetMode>("ficha");
  const [showLevelUp, setShowLevelUp] = useState(false);
  const closeLevelUp = useCallback(() => setShowLevelUp(false), []);

  // ── Estado editável ──────────────────────────────────────────────────────────
  const [pv, setPv] = useState<Pool>({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp });
  const [pe, setPe] = useState<Pool>({ cur: sheet.peCurrent, max: sheet.peMax, temp: sheet.peTemp });
  const [san, setSan] = useState<Pool>({ cur: sheet.sanCurrent, max: sheet.sanMax, temp: sheet.sanTemp });
  const skills = parse(sheet.skills, {} as Record<string, TrainDegree>);
  const [notes, setNotes] = useState<string>(sheet.notes ?? "");

  // Condições e insanidade moram aqui: se ficassem na aba, trocar de aba
  // remontaria o painel lendo a ficha velha e desfaria o que acabou de salvar.
  const [conditions, setConditions] = useState<string[]>(() => parse<string[]>(sheet.conditions, []));
  const [insanity, setInsanity] = useState<InsanityData>(() => {
    const raw = parse<Partial<InsanityData>>(sheet.insanity, {});
    return { traumas: Array.isArray(raw.traumas) ? raw.traumas : [], notes: raw.notes ?? "" };
  });

  // Subir NEX traz um `sheet` novo do servidor: PV, PE e SAN acompanham sem F5.
  const [syncedSheet, setSyncedSheet] = useState(sheet);
  if (syncedSheet !== sheet) {
    setSyncedSheet(sheet);
    setPv({ cur: sheet.pvCurrent, max: sheet.pvMax, temp: sheet.pvTemp });
    setPe({ cur: sheet.peCurrent, max: sheet.peMax, temp: sheet.peTemp });
    setSan({ cur: sheet.sanCurrent, max: sheet.sanMax, temp: sheet.sanTemp });
  }

  // Atributo-base escolhido por perícia. A chave do localStorage não pode mudar,
  // senão todo personagem perde as escolhas em silêncio.
  const [skillAttr, setSkillAttr] = useState<Record<string, AttrKey>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(`ordem-skillattr-${character.id}`);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  });
  function setSkillAttrFor(id: string, k: AttrKey) {
    setSkillAttr((prev) => {
      const sk = SKILL_BY_ID[id];
      const next = { ...prev };
      if (k === sk.attr) delete next[id]; else next[id] = k; // o padrão não precisa ser salvo
      try { localStorage.setItem(`ordem-skillattr-${character.id}`, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }

  // ── Dados derivados ──────────────────────────────────────────────────────────
  const attrs = { agi: sheet.agi, for: sheet.forca, int: sheet.int, pre: sheet.pre, vig: sheet.vig };
  const weapons = normalizeItems(parse<unknown[]>(sheet.weapons, []));
  const background = parse<Record<string, string | undefined>>(sheet.background, {});
  const inventory = parse<{ kind: string; id: string; mods?: string[]; curses?: string[] }[]>(sheet.inventory, []);
  const protections = normalizeItems(inventory.filter((i) => i.kind === "protection"));
  const generals = normalizeItems(inventory.filter((i) => i.kind === "general"));
  const armorBonus = armorDefenseBonus(protections.map((c) => c.id));
  const bonusSpaces = generals.reduce((a, c) => a + (GENERAL_BY_ID[c.id]?.capacityBonus ?? 0), 0);
  const usedSpaces = [
    ...weapons.map((c) => Math.max(0, (WEAPON_BY_ID[c.id]?.spaces ?? 0) + weaponSpaceDelta(c.mods))),
    ...protections.map((c) => Math.max(0, (PROTECTION_BY_ID[c.id]?.spaces ?? 0) + protectionSpaceDelta(c.mods))),
    ...generals.map((c) => {
      const g = GENERAL_BY_ID[c.id];
      const delta = g && isAccessory(g) ? accessorySpaceDelta(c.mods) : 0;
      return Math.max(0, (g?.spaces ?? 0) + delta);
    }),
  ].reduce((a, b) => a + b, 0);
  const load = loadStatus(usedSpaces, sheet.forca, bonusSpaces);
  const effectiveDefense = sheet.defense + armorBonus - (load.overloaded ? OVERLOAD_DEFENSE_PENALTY : 0);
  const effectiveMove = sheet.movement - (load.overloaded ? OVERLOAD_MOVE_PENALTY : 0);
  const nex: number = sheet.nex;
  const patente = patenteForPP(sheet.prestige ?? 0);
  const sanStatus = sanityStatus(san.cur, san.max);
  const lifeStat = lifeStatus(pv.cur, pv.max);

  // ── Rolagens ─────────────────────────────────────────────────────────────────
  const [log, setLog] = useState<RollLog[]>([]);
  const [fxRoll, setFxRoll] = useState<DiceFxRoll | null>(null);
  const rollId = useRef(0);

  // ── Autosave ─────────────────────────────────────────────────────────────────
  const [saved, setSaved] = useState<"idle" | "saving" | "ok">("idle");
  const save = useCallback((payload: Record<string, unknown>) => {
    setSaved("saving");
    saveSheet(`/api/ordem/characters/${character.id}`, payload)
      .then(() => { setSaved("ok"); setTimeout(() => setSaved("idle"), 1500); });
  }, [character.id]);

  function pushLog(raw: Omit<RollLog, "id"> & { id?: number; faces?: number }) {
    const { faces = 20, ...dados } = raw;
    const entry: RollLog = { ...dados, id: dados.id ?? ++rollId.current };
    setLog((l) => [entry, ...l].slice(0, 5));
    // Toda rolagem anima; `faces` existe porque dano e dado livre não são d20.
    setFxRoll({ id: entry.id, label: entry.label, dice: faces, total: entry.total });
  }

  function rollSkillRow(id: string) {
    const sk = SKILL_BY_ID[id];
    const degree = skills[id] ?? "destreinado";
    if (sk.trainedOnly && degree === "destreinado") return;
    const baseAttr = (skillAttr[id] ?? sk.attr) as AttrKey;
    const res = rollSkill(attrs[baseAttr], degree);
    pushLog({ ...res, id: ++rollId.current, label: `${sk.name} (${TRAIN_LABEL[degree]})` });
  }

  function rollAttribute(k: AttrKey) {
    const res = rollSkill(attrs[k], "destreinado");
    pushLog({ ...res, id: ++rollId.current, label: ATTR_LABEL[k] });
  }

  // Aceita qualquer expressão da mesa ("2d6 + 1d8 + 2"); "1d8/1d10" rola a primeira parte.
  function rollDamage(expr: string, label: string) {
    let out;
    try { out = rollTerms(parseDice(expr.split("/")[0])); } catch { return; }
    logOutcome(out, `Dano · ${label}`);
  }

  function logOutcome(out: RollOutcome, label: string) {
    const s = summarizeOutcome(out);
    pushLog({ dice: s.dice, chosen: out.total - s.bonus, bonus: s.bonus, total: out.total, worstChosen: false, id: ++rollId.current, label, faces: s.sides });
  }

  // Luta no corpo a corpo, Pontaria no resto; soma o bônus das modificações e
  // avisa a ameaça de crítico pela margem já ajustada.
  function rollWeaponAttack(item: ConfiguredItem) {
    const w = WEAPON_BY_ID[item.id]; if (!w) return;
    const skillId = w.kind === "corpo" ? "luta" : "pontaria";
    const degree = skills[skillId] ?? "destreinado";
    const attr = (skillAttr[skillId] ?? SKILL_BY_ID[skillId].attr) as AttrKey;
    const eff = weaponEffectSummary(w, item.mods, item.curses);
    const res = rollSkill(attrs[attr], degree);
    const threat = threatRange(effectiveCrit(w.crit, eff.threatBonus, eff.critMultBonus));
    const ameaca = !res.worstChosen && res.chosen >= threat;
    pushLog({ ...res, bonus: res.bonus + eff.attackBonus, total: res.total + eff.attackBonus, id: ++rollId.current, label: `Ataque · ${w.name}${ameaca ? " · ameaça de crítico!" : ""}` });
  }

  const ctx: SheetCtx = {
    character, sheet, cls, origin, attrs, nex, patente, pv, pe, san, skills, weapons, protections, generals,
    load, armorBonus, effectiveDefense, effectiveMove, background, sanStatus, lifeStat, conditions, insanity,
  };

  const nextNex = cls ? nextNexValue(nex) : null;

  return (
    <Page width="wide">
      <header className="k-panel k-panel--pad k-panel--ring ox-head">
        <Monogram name={character.name} src={character.portraitUrl} size={92} />
        <div className="k-stack ox-head__id">
          <span className="k-eyebrow">Ordem Paranormal</span>
          <h1 className="k-h1">{character.name}</h1>
          <div className="k-row" style={{ "--k-gap": "6px" } as React.CSSProperties}>
            {cls && <Badge tone="accent">{cls.name}</Badge>}
            {origin && <Badge>{origin.name}</Badge>}
            <Badge>{patente.name}</Badge>
            <Badge tone="gold">NEX {nex}%</Badge>
          </div>
        </div>
        <div className="k-row ox-head__acts">
          <span className="k-small ox-save" role="status" aria-live="polite">{saved === "saving" ? "Salvando…" : saved === "ok" ? "Salvo" : ""}</span>
          {!editor && <ShareSheetButton characterId={character.id} />}
          <ExportJsonButton exportUrl={`/api/ordem/characters/${character.id}/export`} characterName={character.name} systemSlug="ordem" />
          {nextNex != null && (
            <Button variant="brand" icon={<TrendingUp />} onClick={() => setShowLevelUp(true)}>Evoluir para NEX {nextNex}%</Button>
          )}
        </div>
      </header>

      <Tabs<SheetMode>
        label="Modo da ficha"
        value={mode}
        onChange={setMode}
        items={[
          { id: "ficha", label: "Resumo", icon: <BookOpen /> },
          { id: "jogar", label: "Jogar", icon: <Dices /> },
          { id: "editar", label: "Editar", icon: <Pencil /> },
        ]}
      />

      {showLevelUp && (
        <LevelUpModal character={character} current={{ pv: pv.cur, pe: pe.cur, san: san.cur }} onClose={closeLevelUp} />
      )}

      {mode === "ficha" && <SheetSummary ctx={ctx} />}
      {mode === "jogar" && (
        <SheetPlay
          ctx={ctx}
          a={{
            setPv, setPe, setSan, notes, setNotes, skillAttr, setSkillAttrFor, log,
            rollSkillRow, rollAttribute, rollDamage, rollWeaponAttack, logOutcome, pushLog,
            clearLog: () => setLog([]), save,
            onConditions: (v) => { setConditions(v); save({ conditions: v }); },
            onInsanity: (v) => { setInsanity(v); save({ insanity: v }); },
          }}
        />
      )}
      {mode === "editar" && (
        <SheetEdit character={character} sheet={sheet} onSaved={() => { setSaved("ok"); setTimeout(() => setSaved("idle"), 1500); }} />
      )}

      <RollToast roll={fxRoll} color={PLAY_THEME.ordem.accent} edgeColor={PLAY_THEME.ordem.accentLight} emissive={PLAY_THEME.ordem.dieEmissive} />
    </Page>
  );
}
