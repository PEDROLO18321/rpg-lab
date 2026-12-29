"use client";

// Aba Iniciativa da gaveta. A ordem mora no tabuleiro e sincroniza com quem
// estiver na mesa; só entram peças que estão no mapa. O mestre pode puxar a
// ordem que já montou no Combate da campanha.
import { useState, type CSSProperties } from "react";
import { ChevronLeft, Download, ListOrdered, Play, Plus, RotateCcw, X } from "lucide-react";
import { Badge, Button, Empty, IconButton, Note } from "@/components/kit";
import type { Initiative, MapBoard, MapToken } from "@/lib/map/board";
import type { SystemKey } from "@/lib/campaign/registry";
import type { Entry } from "./content";
import { Face } from "./Face";

const d20 = () => Math.floor(Math.random() * 20) + 1;

/** Linha do Combate da campanha; o nome da coluna da iniciativa muda entre sistemas. */
interface Combatant { id: string; name: string; characterId: string | null; initiative?: number; init?: number; order: number }

/** Peça do mapa para cada combatente: pela ficha, pela linha da iniciativa, pelo NPC ou pelo nome. */
export function matchCombatants(list: Combatant[], tokens: MapToken[]) {
  const people = tokens.filter((t) => t.kind !== "object");
  const used = new Set<string>();
  const found: { token: string; value: number }[] = [];
  const missing: string[] = [];
  for (const c of [...list].sort((a, b) => a.order - b.order)) {
    const token = people.find((t) => !used.has(t.id) && (
      (c.characterId && t.ref === `hero:${c.characterId}`) || t.ref === `foe:${c.id}`
    )) ?? people.find((t) => !used.has(t.id) && t.name.trim().toLowerCase() === c.name.trim().toLowerCase());
    if (!token) { missing.push(c.name); continue; }
    used.add(token.id);
    found.push({ token: token.id, value: c.initiative ?? c.init ?? 0 });
  }
  return { found, missing };
}

interface Props {
  board: MapBoard;
  entries: Map<string, Entry>;
  players: Record<string, string>;
  editable: boolean;
  /** Campanha de onde puxar, só para o dono da mesa. */
  campaign: { system: SystemKey; id: string } | null;
  onChange: (initiative: Initiative) => void;
  onPick: (tokenId: string) => void;
}

export function InitiativePanel({ board, entries, players, editable, campaign, onChange, onPick }: Props) {
  const { initiative } = board;
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const byId = new Map(board.tokens.map((t) => [t.id, t]));
  const outside = board.tokens.filter((t) => t.kind !== "object" && !initiative.list.some((e) => e.token === t.id));
  const set = (patch: Partial<Initiative>) => onChange({ ...initiative, ...patch });

  function add(tokens: MapToken[]) {
    set({ list: [...initiative.list, ...tokens.map((t) => ({ token: t.id, value: d20() }))] });
  }

  function step(dir: 1 | -1) {
    const { list, turn, round } = initiative;
    if (!list.length) return;
    const at = list.findIndex((e) => e.token === turn);
    if (at < 0) { set({ turn: list[0].token, round: Math.max(1, round) }); return; }
    const next = (at + dir + list.length) % list.length;
    const wrapped = dir === 1 ? next === 0 : at === 0;
    set({ turn: list[next].token, round: Math.max(1, round + (wrapped ? dir : 0)) });
  }

  async function pull() {
    if (!campaign) return;
    setBusy(true);
    setNote("");
    try {
      const res = await fetch(`/api/campaigns/${campaign.system}/${campaign.id}`);
      if (!res.ok) throw new Error();
      const { campaign: data } = await res.json() as { campaign: { combatants: Combatant[] } };
      if (!data.combatants.length) { setNote("O Combate desta campanha ainda está vazio. Monte a ordem lá ou adicione as peças aqui."); return; }
      const { found, missing } = matchCombatants(data.combatants, board.tokens);
      onChange({ round: 1, turn: null, list: found });
      setNote(missing.length
        ? `Ficaram de fora por não estarem no mapa: ${missing.join(", ")}. Coloque as peças e puxe de novo.`
        : `${found.length} na ordem, do jeito que estava no Combate.`);
    } catch {
      setNote("Não consegui ler o Combate da campanha. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  const turnName = initiative.turn ? byId.get(initiative.turn)?.name : null;

  return (
    <div className="mt-init">
      <div className="mt-init__bar">
        <span className="mt-init__round">Rodada <b className="k-num">{initiative.round}</b>{turnName && <> · vez de <b>{turnName}</b></>}</span>
        {editable && initiative.list.length > 0 && (
          <>
            <IconButton label="Turno anterior" onClick={() => step(-1)} disabled={!initiative.turn}><ChevronLeft /></IconButton>
            <Button size="sm" variant="primary" icon={<Play />} onClick={() => step(1)}>{initiative.turn ? "Próximo" : "Começar"}</Button>
          </>
        )}
      </div>

      {editable && (
        <div className="k-row">
          {campaign && <Button size="sm" icon={<Download />} disabled={busy} onClick={pull}>{busy ? "Puxando…" : "Puxar do Combate"}</Button>}
          {initiative.list.length > 1 && (
            <Button size="sm" icon={<ListOrdered />} onClick={() => set({ list: [...initiative.list].sort((a, b) => b.value - a.value) })}>Ordenar</Button>
          )}
          {initiative.list.length > 0 && (
            <Button size="sm" variant="ghost" icon={<RotateCcw />} onClick={() => onChange({ round: 1, turn: null, list: [] })}>Limpar</Button>
          )}
        </div>
      )}
      {note && <Note>{note}</Note>}

      {initiative.list.length === 0 ? (
        <Empty icon={<ListOrdered />} title="Ninguém na iniciativa">
          {editable ? "Adicione as peças que estão no mapa. Cada uma entra com um d20 rolado, que você pode trocar." : "O mestre ainda não montou a ordem de turno."}
        </Empty>
      ) : (
        <ol aria-label="Ordem de iniciativa">
          {initiative.list.map((e, i) => {
            const t = byId.get(e.token);
            if (!t) return null;
            const entry = entries.get(t.ref);
            const now = initiative.turn === t.id;
            return (
              <li key={t.id} data-turn={now || undefined} aria-current={now ? "step" : undefined}>
                <button type="button" onClick={() => onPick(t.id)} title="Mostrar a peça no mapa">
                  <span className="mt-face" data-kind={t.kind} style={{ "--token": t.color } as CSSProperties}>
                    <Face name={t.name} portrait={entry?.portrait} icon={entry?.icon} />
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <b>{t.name}</b>
                    <small>{now ? "Na vez" : `${i + 1}º`}{players[t.ref] ? ` · ${players[t.ref]}` : ""}</small>
                  </span>
                </button>
                {editable ? (
                  <input
                    className="k-input" type="number" inputMode="numeric" aria-label={`Iniciativa de ${t.name}`} value={e.value}
                    onChange={(ev) => set({ list: initiative.list.map((x) => (x.token === t.id ? { ...x, value: Number(ev.target.value) || 0 } : x)) })}
                  />
                ) : <Badge tone={now ? "accent" : "neutral"}>{e.value}</Badge>}
                {editable
                  ? <IconButton label={`Tirar ${t.name} da iniciativa`} onClick={() => set({ list: initiative.list.filter((x) => x.token !== t.id) })}><X /></IconButton>
                  : <span />}
              </li>
            );
          })}
        </ol>
      )}

      {editable && outside.length > 0 && (
        <section className="mt-group">
          <h3>No mapa, fora da ordem</h3>
          <div className="k-row" style={{ marginBottom: "var(--sp-2)" }}>
            <Button size="sm" icon={<Plus />} onClick={() => add(outside)}>Adicionar todos ({outside.length})</Button>
          </div>
          <div className="mt-entries">
            {outside.map((t) => (
              <button key={t.id} type="button" className="mt-entry" data-kind={t.kind} style={{ "--token": t.color } as CSSProperties} onClick={() => add([t])} aria-label={`Adicionar ${t.name} à iniciativa`}>
                <span className="mt-face" data-kind={t.kind}><Face name={t.name} portrait={entries.get(t.ref)?.portrait} icon={entries.get(t.ref)?.icon} /></span>
                <span className="mt-entry__text"><b>{t.name}</b><small>Toque para entrar com um d20</small></span>
                <Plus size={16} aria-hidden />
              </button>
            ))}
          </div>
        </section>
      )}
      {editable && board.tokens.every((t) => t.kind === "object") && (
        <p className="k-small">Só entram na iniciativa peças que estão no mapa. Coloque personagens, NPCs ou criaturas primeiro.</p>
      )}
    </div>
  );
}
