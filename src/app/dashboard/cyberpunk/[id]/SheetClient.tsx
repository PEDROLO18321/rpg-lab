"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Backpack, Cpu, Fingerprint, LayoutDashboard, ListChecks, NotebookPen, SlidersHorizontal, Swords, Terminal, TrendingUp,
} from "lucide-react";
import { ExportJsonButton } from "@/components/dashboard/ExportJsonButton";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { Button, Monogram, Page, Workspace, type TabItem } from "@/components/kit";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { PLAY_THEME } from "@/components/play/theme";
import type { DiceResult } from "@/components/play/DicePanel";
import { getRole } from "@/lib/cyberpunk/data";
import { rollCheck, beatsDv } from "@/lib/cyberpunk/rules";
import { rollWeaponDamage } from "@/lib/cyberpunk/weapons";
import { parseJsonField } from "@/lib/characterTransfer";
import "./sheet.css";
import type { RollEntry, RollOpts, SheetState, TabProps } from "./sheetModel";
import { ImproveModal } from "./ImproveModal";
import { VitalsBand } from "./VitalsBand";
import { FichaTab } from "./tabs/FichaTab";
import { SkillsTab } from "./tabs/SkillsTab";
import { CombatTab } from "./tabs/CombatTab";
import { CyberwareTab } from "./tabs/CyberwareTab";
import { NetrunningTab } from "./tabs/NetrunningTab";
import { GearTab } from "./tabs/GearTab";
import { LifepathTab } from "./tabs/LifepathTab";
import { NotesTab } from "./tabs/NotesTab";
import { EditTab } from "./tabs/EditTab";

interface Props {
  character: {
    id: string; name: string; portraitUrl: string | null; customItems?: unknown;
    cyberpunkSheet: Record<string, unknown>;
    user?: { name: string | null } | null;
  };
}

const BASE_TABS: TabItem<string>[] = [
  { id: "ficha", label: "Painel", icon: <LayoutDashboard /> },
  { id: "pericias", label: "Perícias", icon: <ListChecks /> },
  { id: "combate", label: "Combate", icon: <Swords /> },
  { id: "cyberware", label: "Ciberware", icon: <Cpu /> },
  { id: "netrunning", label: "Netrunning", icon: <Terminal /> },
  { id: "equipamento", label: "Mochila", icon: <Backpack /> },
  { id: "lifepath", label: "Passado", icon: <Fingerprint /> },
  { id: "notas", label: "Diário", icon: <NotebookPen /> },
  { id: "editar", label: "Ajustes", icon: <SlidersHorizontal /> },
];

function initialState(c: Props["character"]): SheetState {
  const r = c.cyberpunkSheet;
  const num = (k: string, d: number): number => (typeof r[k] === "number" ? r[k] : d);
  return {
    name: c.name, portraitUrl: c.portraitUrl,
    role: typeof r.role === "string" ? r.role : "solo", roleRank: num("roleRank", 4), creationMethod: typeof r.creationMethod === "string" ? r.creationMethod : "streetrat",
    int: num("int", 5), ref: num("ref", 5), dex: num("dex", 5), tech: num("tech", 5), cool: num("cool", 5),
    will: num("will", 5), luck: num("luck", 5), move: num("move", 5), body: num("body", 5), emp: num("emp", 5),
    luckCurrent: num("luckCurrent", 5), hpMax: num("hpMax", 35), hpCurrent: num("hpCurrent", 35),
    humanityMax: num("humanityMax", 50), humanity: num("humanity", 50),
    deathSavePenalty: num("deathSavePenalty", 0), improvementPoints: num("improvementPoints", 0),
    eurobucks: num("eurobucks", 0), reputation: num("reputation", 0),
    skills: parseJsonField(r.skills, {}),
    armor: parseJsonField(r.armor, {}),
    weapons: parseJsonField(r.weapons, []),
    cyberware: parseJsonField(r.cyberware, []),
    gear: parseJsonField(r.gear, []),
    criticalInjuries: parseJsonField(r.criticalInjuries, []),
    lifepath: parseJsonField(r.lifepath, {}),
    background: parseJsonField(r.background, {}),
    notes: typeof r.notes === "string" ? r.notes : "",
  };
}

export function SheetClient({ character }: Props) {
  const [sh, setSh] = useState<SheetState>(() => initialState(character));
  const [tab, setTab] = useState("ficha");
  const [improving, setImproving] = useState(false);
  const [log, setLog] = useState<RollEntry[]>([]);
  const [fx, setFx] = useState<DiceFxRoll | null>(null);
  const [save, setSave] = useState<{ state: "idle" | "saving" | "saved" | "error"; msg?: string }>({ state: "idle" });
  const editor = useSheetAccess()?.editor;
  const logId = useRef(0);
  // Fila: as gravações saem em ordem. Duas requisições em paralelo podem
  // chegar invertidas, e a última a chegar venceria com o valor antigo.
  const queue = useRef<Promise<void>>(Promise.resolve());

  const isNetrunner = sh.role === "netrunner";
  const tabs = isNetrunner ? BASE_TABS : BASE_TABS.filter((t) => t.id !== "netrunning");
  const activeTab = tabs.some((t) => t.id === tab) ? tab : "ficha";

  const send = useCallback((p: Partial<SheetState>, keepalive = false) => {
    queue.current = queue.current.then(async () => {
      try {
        const res = await fetch(`/api/cyberpunk/characters/${character.id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p), keepalive,
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? "Não deu para salvar. Confira a conexão e tente de novo.");
        }
        setSave({ state: "saved" });
      } catch (e) {
        setSave({ state: "error", msg: e instanceof Error ? e.message : "Não deu para salvar. Confira a conexão e tente de novo." });
      }
    });
  }, [character.id]);

  // Patches com `debounce` (segurar o botão do Stepper dispara dezenas por
  // segundo) acumulam aqui e saem juntos quando o usuário para.
  const pending = useRef<Partial<SheetState>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback((keepalive = false) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (Object.keys(pending.current).length === 0) return;
    const p = pending.current;
    pending.current = {};
    send(p, keepalive);
  }, [send]);

  const patch = useCallback((p: Partial<SheetState>, opts?: { debounce?: boolean }) => {
    setSh((prev) => ({ ...prev, ...p }));
    setSave({ state: "saving" });
    if (opts?.debounce) {
      pending.current = { ...pending.current, ...p };
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => flush(), 450);
      return;
    }
    // O que estava esperando sai junto e perde para o mais novo: sem isso, o
    // envio atrasado sobrescreveria esta gravação com o valor antigo.
    const merged = { ...pending.current, ...p };
    pending.current = {};
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    send(merged);
  }, [send, flush]);

  // Fechar a aba no meio da espera de 450 ms não pode perder o último passo.
  useEffect(() => {
    const onHide = () => flush(true);
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => { window.removeEventListener("pagehide", onHide); document.removeEventListener("visibilitychange", onHide); flush(); };
  }, [flush]);

  const push = useCallback((e: Omit<RollEntry, "id">) => {
    const entry: RollEntry = { ...e, id: ++logId.current };
    setLog((prev) => [entry, ...prev].slice(0, 20));
    setFx({ id: entry.id, label: entry.label, dice: entry.sides, total: entry.total, isCrit: entry.tone === "crit", isFumble: entry.tone === "fumble" });
  }, []);

  const roll = useCallback((label: string, stat: number, skill: number, opts: RollOpts = {}) => {
    const mod = opts.modifier ?? 0;
    const r = rollCheck(stat, skill, mod);
    const dv = opts.dv ?? null;
    const hit = dv !== null && Number.isFinite(dv) ? beatsDv(r.total, dv) : null;
    const dice = r.kind === "explode" ? `d10 ${r.natural} + ${r.extra}` : r.kind === "implode" ? `d10 ${r.natural} − ${r.extra}` : `d10 ${r.natural}`;
    const parts = [dice, `base ${stat + skill}`, ...(mod !== 0 ? [`mod ${mod > 0 ? "+" : ""}${mod}`] : [])];
    push({
      label, total: r.total, sides: 10, detail: parts.join(" · "),
      tone: r.kind === "explode" ? "crit" : r.kind === "implode" ? "fumble" : hit === null ? undefined : hit ? "success" : "fail",
      badge: hit !== null ? `${hit ? "Acerta" : "Erra"} (DV ${dv})` : r.kind === "explode" ? "Explodiu" : r.kind === "implode" ? "Implodiu" : undefined,
    });
  }, [push]);

  const rollDamage = useCallback((label: string, expr: string) => {
    const r = rollWeaponDamage(expr);
    push({
      label, total: r.total, sides: 6,
      detail: `[${r.dice.join(", ")}]${r.critical ? " · dois 6: ferimento crítico, +5 de dano direto" : ""}`,
      tone: r.critical ? "crit" : undefined, badge: r.critical ? "CRÍTICO" : undefined,
    });
    return r;
  }, [push]);

  const onDice = useCallback((r: DiceResult) => {
    push({ label: r.label, total: r.total, sides: r.sides, detail: `[${r.rolls.join(", ")}]${r.mod ? ` ${r.mod > 0 ? "+" : ""}${r.mod}` : ""}` });
  }, [push]);

  const tabProps: TabProps = { sh, patch, roll, push, rollDamage };
  const role = getRole(sh.role);
  const last = log[0];

  return (
    <Page width="wide">
      <div className="no-print k-stack" style={{ "--k-gap": "var(--sp-4)" } as React.CSSProperties}>
        <header className="cpx-head">
          <Monogram name={sh.name} src={sh.portraitUrl} size={64} />
          <div className="cpx-head__id">
            <span className="k-eyebrow">{role?.name ?? sh.role} · Grau {sh.roleRank}</span>
            <h1 className="cpx-head__name">{sh.name}</h1>
            <span className="cpx-save" role="status" data-err={save.state === "error" ? "true" : undefined}>
              {save.state === "saving" ? "Salvando…" : save.state === "saved" ? "Tudo salvo" : save.state === "error" ? save.msg : role?.abilityName}
            </span>
          </div>
          <div className="cpx-head__actions">
            <Button variant="primary" icon={<TrendingUp />} onClick={() => setImproving(true)}>Evoluir</Button>
            {!editor && <ShareSheetButton characterId={character.id} />}
            <ExportJsonButton exportUrl={`/api/cyberpunk/characters/${character.id}/export`} characterName={sh.name} systemSlug="cyberpunk" />
          </div>
        </header>

        <VitalsBand sh={sh} patch={patch} push={push} />

        {last && (
          <div className="cpx-last" aria-label="Última rolagem">
            <span className="k-text">{last.label}</span>
            <b className="cpx-last__total" data-tone={last.tone}>{last.total}</b>
            {last.badge && <b className="k-small" style={{ color: last.tone === "fail" || last.tone === "fumble" ? "var(--danger)" : "var(--green)" }}>{last.badge}</b>}
            {last.detail && <span className="k-small">{last.detail}</span>}
          </div>
        )}
      </div>

      <main id="conteudo">
        <Workspace items={tabs} value={activeTab} onChange={setTab} label="Seções da ficha">
          {activeTab === "ficha" && <FichaTab {...tabProps} log={log} onClearLog={() => setLog([])} onDice={onDice} />}
          {activeTab === "pericias" && <SkillsTab {...tabProps} />}
          {activeTab === "combate" && <CombatTab {...tabProps} characterId={character.id} customItems={character.customItems} />}
          {activeTab === "cyberware" && <CyberwareTab {...tabProps} />}
          {activeTab === "netrunning" && isNetrunner && <NetrunningTab {...tabProps} />}
          {activeTab === "equipamento" && <GearTab {...tabProps} />}
          {activeTab === "lifepath" && <LifepathTab {...tabProps} />}
          {activeTab === "notas" && <NotesTab {...tabProps} />}
          {activeTab === "editar" && <EditTab {...tabProps} />}
        </Workspace>
      </main>

      {improving && <ImproveModal sh={sh} patch={patch} onClose={() => setImproving(false)} />}

      <RollToast roll={fx} color={PLAY_THEME.cyberpunk.accent} edgeColor={PLAY_THEME.cyberpunk.accentLight} emissive={PLAY_THEME.cyberpunk.dieEmissive} />
    </Page>
  );
}
