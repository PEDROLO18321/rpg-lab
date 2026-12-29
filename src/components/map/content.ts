"use client";

// Tudo que dá para arrastar para a mesa, na mesma forma: fichas, NPCs, criaturas
// do bestiário, itens e pistas da campanha, e marcadores de cenário.
import { useEffect, useMemo, useState } from "react";
import { useParty } from "@/components/party/useParty";
import { SYSTEM_NAME } from "@/components/ui/systemArt";
import type { SystemKey } from "@/lib/campaign/registry";
import { COLORS, type TokenKind } from "@/lib/map/board";
import type { Monster } from "@/lib/dnd/monsters";
import { OBJECTS } from "@/lib/map/objects";
import type { MapTable } from "@/lib/map/service";
import type { MapIcon } from "./Face";

export interface Entry {
  ref: string;
  kind: TokenKind;
  /** Título da seção na lista. */
  group: string;
  name: string;
  detail: string;
  /** Texto longo, lido no cartão da peça. */
  text?: string;
  portrait?: string | null;
  icon?: MapIcon;
  hp?: number;
  hpMax?: number;
  /** Lado em quadrados; `h` só quando a altura é outra. */
  size?: number;
  h?: number;
  /** Ficha completa, quando quem está na mesa pode abri-la. */
  href?: string;
}

export const KIND_COLOR: Record<TokenKind, string> = {
  hero: COLORS[0], beast: COLORS[1], npc: COLORS[2], item: COLORS[3], clue: COLORS[4], marker: COLORS[5], object: COLORS[5],
};

const marker = (id: string, name: string, icon: MapIcon, kind: TokenKind = "marker", group = "Cenário"): Entry =>
  ({ ref: `marker:${id}`, kind, group, name, detail: "", icon });

const MARKERS: Entry[] = [
  marker("aliado", "Aliado", "user", "npc", "Peças avulsas"),
  marker("inimigo", "Inimigo", "sword", "beast", "Peças avulsas"),
  marker("porta", "Porta", "door"), marker("bau", "Baú", "box"),
  marker("armadilha", "Armadilha", "trap"), marker("fogo", "Fogo", "flame"),
  marker("arvore", "Árvore", "pine"), marker("acampamento", "Acampamento", "tent"),
  marker("chave", "Chave", "key"), marker("perigo", "Perigo", "skull"),
  marker("ponto", "Ponto de interesse", "mapPin"), marker("luz", "Luz", "lightbulb"),
];

const SCENERY = Object.entries(OBJECTS).map(([id, o]): Entry =>
  ({ ref: `object:${id}`, kind: "object", group: o.group, name: o.name, detail: "", size: o.w, h: o.h }));

// ── Bestiário ────────────────────────────────────────────────────────────────

const SIDES: Record<string, number> = { Grande: 2, Enorme: 3, Imenso: 4, Colossal: 4 };

const beast = (id: string, name: string, detail: string, hp: number, size?: string): Entry =>
  ({ ref: `beast:${id}`.slice(0, 80), kind: "beast", group: "Bestiário", name, detail, hp, hpMax: hp, size: SIDES[size ?? ""] ?? 1 });

// Cada bestiário é grande: só desce quando a aba Criaturas é aberta.
const dndBeast = (m: Monster) => beast(m.id, m.name, `ND ${m.cr} · ${m.type}`, m.hp, m.size);
const dndBeasts = async () => (await import("@/lib/dnd/monsters")).MONSTERS.map(dndBeast);

const BESTIARY: Record<SystemKey, () => Promise<Entry[]>> = {
  dnd: dndBeasts,
  dnd5: async () => [
    ...await dndBeasts(),
    ...(await import("@/lib/dnd/complete/monsters")).EXTRA_MONSTERS.map(dndBeast),
  ],
  tormenta: async () => (await import("@/lib/tormenta/bestiary")).BESTIARY
    .map((m) => beast(m.id, m.nome, `ND ${m.ndTexto} · ${m.tipo}`, m.pv, m.tamanho)),
  cthulhu: async () => [], // sem Mapa para Cthulhu (ver NO_MAP em lib/map/rules.ts)
  ordem: async () => (await import("@/lib/ordem/bestiary")).BESTIARY
    .map((m) => beast(m.name, m.name, `VD ${m.vd} · ${m.element}`, m.pv, m.size)),
  starwars: async () => (await import("@/lib/starwars/bestiary")).BESTIARY
    .map((m) => beast(m.id, m.name, `Nível ${m.level} · ${m.category}`, m.pv, m.size)),
  cyberpunk: async () => {
    const { BESTIARY: list, THREAT_LABEL } = await import("@/lib/cyberpunk/bestiary");
    return list.map((m) => beast(m.key, m.name, THREAT_LABEL[m.tier], m.hp));
  },
};

// ── Campanha ─────────────────────────────────────────────────────────────────

/** O que o mapa lê da campanha; os nomes de coluna variam entre os sistemas. */
interface Row {
  id: string; name?: string; hp?: number | null; pv?: number | null; maxHp?: number | null; maxPv?: number | null; hpMax?: number | null;
  role?: string | null; occupation?: string | null; notes?: string | null;
  description?: string; type?: string; title?: string; content?: string; source?: string; discovered?: boolean;
  characterId?: string | null;
}
interface Campaign { npcs: Row[]; combatants: Row[]; items: Row[]; clues: Row[] }

function life(r: Row) {
  const hp = r.hp ?? r.pv ?? undefined;
  return { hp, hpMax: r.maxHp ?? r.maxPv ?? r.hpMax ?? hp };
}

function fromCampaign(c: Campaign): Entry[] {
  const npcNames = new Set(c.npcs.map((n) => n.name));
  return [
    ...c.npcs.map((n): Entry => ({
      ref: `npc:${n.id}`, kind: "npc", group: "NPCs da campanha", name: n.name ?? "",
      detail: n.role || n.occupation || "", text: n.notes ?? "", ...life(n),
    })),
    // Quem foi para a iniciativa pelo bestiário; NPCs e jogadores já têm a própria lista.
    ...c.combatants.filter((x) => !x.characterId && !npcNames.has(x.name)).map((x): Entry => ({
      ref: `foe:${x.id}`, kind: "beast", group: "Na iniciativa", name: x.name ?? "", detail: "Em combate", ...life(x),
    })),
    ...c.items.map((i): Entry => ({
      ref: `item:${i.id}`, kind: "item", group: "Itens", name: i.name ?? "", detail: i.type === "misc" ? "" : i.type ?? "",
      text: i.description, icon: "box",
    })),
    ...c.clues.map((q): Entry => ({
      ref: `clue:${q.id}`, kind: "clue", group: "Pistas", name: q.title || "Pista", detail: q.discovered ? "Descoberta" : "Ainda oculta",
      text: [q.content, q.source && `Fonte: ${q.source}`].filter(Boolean).join("\n\n"), icon: "search",
    })),
  ];
}

// ── Junção ───────────────────────────────────────────────────────────────────

/**
 * `limited`: convidado do link. Só as fichas dele, marcadores e objetos; nada
 * da campanha do mestre (NPCs, pistas e bestiário podem ser segredo).
 */
export function useContent({ id, system: tableSystem, sheets }: MapTable, withBestiary: boolean, limited = false) {
  const system = limited ? null : tableSystem;
  const { party } = useParty(system, id);
  const [campaign, setCampaign] = useState<Entry[]>([]);
  const [beasts, setBeasts] = useState<Entry[]>([]);

  // Volta a ler quando a aba reaparece: o mestre pode ter criado um NPC em outra.
  useEffect(() => {
    if (!system) return;
    let alive = true;
    async function load() {
      if (document.visibilityState !== "visible") return;
      const res = await fetch(`/api/campaigns/${system}/${id}`).catch(() => null);
      if (!res?.ok) return;
      const data = await res.json();
      if (alive) setCampaign(fromCampaign(data.campaign));
    }
    load();
    document.addEventListener("visibilitychange", load);
    return () => { alive = false; document.removeEventListener("visibilitychange", load); };
  }, [system, id]);

  useEffect(() => {
    if (!system || !withBestiary) return;
    let alive = true;
    BESTIARY[system]().then((list) => { if (alive) setBeasts(list); }, () => {});
    return () => { alive = false; };
  }, [system, withBestiary]);

  return useMemo(() => {
    const linked = new Set(party?.map((p) => p.id));
    const own = new Set(sheets.map((s) => s.id));
    return [
      ...(party ?? []).map((p): Entry => ({
        ref: `hero:${p.id}`, kind: "hero", group: "Jogadores", name: p.name, detail: p.subtitle, portrait: p.portraitUrl,
        hp: p.vitals[0]?.current, hpMax: p.vitals[0]?.max,
        text: [p.stats.slice(0, 3).map((s) => `${s.label}: ${s.value}`).join(" · "), p.conditions.join(", ")].filter(Boolean).join("\n"),
        href: p.canEdit || own.has(p.id) ? `/dashboard/${system}/${p.id}` : undefined,
      })),
      ...sheets.filter((s) => !linked.has(s.id)).map((s): Entry => ({
        ref: `hero:${s.id}`, kind: "hero", group: "Suas fichas", name: s.name, detail: SYSTEM_NAME[s.system],
        portrait: s.portrait, href: `/dashboard/${s.system}/${s.id}`,
      })),
      ...campaign, ...beasts, ...MARKERS, ...SCENERY,
    ];
  }, [party, sheets, campaign, beasts, system]);
}
