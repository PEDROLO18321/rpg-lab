"use client";

import dynamic from "next/dynamic";
import { PlaySkeleton } from "@/components/play/PlaySkeleton";
import { useCallback, useState } from "react";
import { TrendingUp } from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { Button } from "@/components/kit";
import { SheetPage, type SheetMode } from "@/components/ficha/SheetPage";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { CLASS_BY_ID, ELEMENT_LABEL, patenteForPP, peLimit, SKILL_BY_ID, type AttrKey, type Element } from "@/lib/ordem/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { TRAIL_BY_ID } from "@/lib/ordem/abilities";
import { nextNexValue } from "@/lib/ordem/leveling";
import { SANITY_STATUS_LABEL, sanityStatus } from "@/lib/ordem/sanity";
import { OrdemSheet } from "../_ficha/OrdemSheet";
import { fieldStats, loadOf, storyOf, traitGroups, type Kit, type OrdemModel } from "../_ficha/model";
import { attrsOf, openSheet, type Save, type SheetState } from "../_ficha/state";
import { SheetEdit } from "./SheetEdit";
import "./ordem-sheet.css";

// Dinâmicos: só abrem por clique, e levam o dado 3D e os catálogos.
// O chunk é pedido já ao passar o mouse na aba (preload) e, até chegar, o esqueleto ocupa o lugar.
const preloadPlay = () => { void import("./PlayMode"); };
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => <PlaySkeleton /> });
const LevelUpModal = dynamic(() => import("./LevelUpModal").then((m) => m.LevelUpModal), { ssr: false, loading: () => null });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function SheetClient({ character }: { character: any }) {
  const editor = useSheetAccess()?.editor;
  const [mode, setMode] = useState<SheetMode>("ficha");
  const [evolving, setEvolving] = useState(false);
  const closeEvolve = useCallback(() => setEvolving(false), []);
  const [s, setS] = useState<SheetState>(() => openSheet(character));

  // Subir NEX traz uma ficha nova do servidor: tudo acompanha sem F5.
  const [synced, setSynced] = useState(character.ordemSheet);
  if (synced !== character.ordemSheet) {
    setSynced(character.ordemSheet);
    setS(openSheet(character));
  }

  const save: Save = (patch) => {
    setS((prev) => ({ ...prev, ...patch }));
    return saveSheet(`/api/ordem/characters/${character.id}`, patch);
  };

  // Atributo trocado por perícia. A chave do localStorage não pode mudar, senão
  // todo personagem perde as escolhas em silêncio.
  const [skillAttr, setSkillAttr] = useState<Record<string, AttrKey>>(() => {
    if (typeof window === "undefined") return {};
    try { return JSON.parse(localStorage.getItem(`ordem-skillattr-${character.id}`) ?? "{}"); } catch { return {}; }
  });
  function changeSkillAttr(id: string, k: AttrKey) {
    const next = { ...skillAttr, [id]: k };
    if (k === SKILL_BY_ID[id].attr) delete next[id]; // o padrão não precisa ser salvo
    setSkillAttr(next);
    try { localStorage.setItem(`ordem-skillattr-${character.id}`, JSON.stringify(next)); } catch { /* armazenamento cheio ou bloqueado */ }
  }

  const attrs = attrsOf(s);
  const kit: Kit = { weapons: s.weapons, protections: s.inventory.filter((i) => i.kind === "protection"), generals: s.inventory.filter((i) => i.kind === "general") };
  const load = loadOf(kit, attrs.for);
  const pool = (cur: number, max: number, temp: number) => `${cur}/${max}${temp ? ` +${temp}` : ""}`.replace("-", "−");
  const sanity = sanityStatus(s.sanCurrent, s.sanMax);
  const state: OrdemModel["state"] = [
    ["Condições", s.conditions],
    ["Estado mental", sanity === "estavel" ? [] : [SANITY_STATUS_LABEL[sanity]]],
    ["Efeitos de insanidade", s.insanity.traumas],
  ];
  const diary: [string, string][] = [["Transtornos e gatilhos", s.insanity.notes], ["Diário", s.notes]];

  const model: OrdemModel = {
    name: s.name,
    portraitUrl: s.portraitUrl,
    origin: s.origin ? ORIGIN_BY_ID[s.origin]?.name ?? "" : "",
    className: s.className ? CLASS_BY_ID[s.className]?.name ?? "" : "",
    trail: s.abilities.trailId ? TRAIL_BY_ID[s.abilities.trailId]?.name ?? "" : "",
    nex: s.nex,
    peTurn: peLimit(s.nex),
    affinity: s.affinity ? ELEMENT_LABEL[s.affinity as Element] ?? "" : "",
    attrs,
    pv: pool(s.pvCurrent, s.pvMax, s.pvTemp),
    pe: pool(s.peCurrent, s.peMax, s.peTemp),
    san: pool(s.sanCurrent, s.sanMax, s.sanTemp),
    ...fieldStats(s, kit, load),
    proficiencies: s.className ? CLASS_BY_ID[s.className]?.proficiencies ?? [] : [],
    skills: s.skills,
    skillAttr,
    kit, load,
    traits: traitGroups(s.origin, s.className, s.nex, s.abilities),
    rituals: s.rituals,
    prestige: s.prestige,
    patente: patenteForPP(s.prestige),
    state: state.filter(([, items]) => items.length > 0),
    story: [...storyOf(s.background), ...diary.filter(([, t]) => t.trim())],
  };

  const nextNex = s.className ? nextNexValue(s.nex) : null;

  return (
    <SheetPage
      preload={preloadPlay}
      mode={mode}
      onMode={setMode}
      name={s.name}
      portraitUrl={s.portraitUrl}
      subtitle={[model.className, model.trail, model.origin, model.patente.name, `NEX ${s.nex}%`].filter(Boolean).join(" · ")}
      manage={{ characterId: character.id, system: "ordem", redirectTo: "/dashboard/ordem/jogador" }}
      actions={
        <>
          {nextNex !== null && <Button variant="brand" icon={<TrendingUp />} onClick={() => setEvolving(true)}>Evoluir para NEX {nextNex}%</Button>}
          {!editor && <ShareSheetButton characterId={character.id} />}
        </>
      }
    >
      {evolving && <LevelUpModal characterId={character.id} s={s} onClose={closeEvolve} />}

      {mode === "editar" ? <SheetEdit s={s} save={save} />
        : mode === "jogar" ? <PlayMode characterId={character.id} customItems={character.customItems} s={s} save={save} model={model} onSkillAttr={changeSkillAttr} />
        : <OrdemSheet model={model} />}
    </SheetPage>
  );
}
