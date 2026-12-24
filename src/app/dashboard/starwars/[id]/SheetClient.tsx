"use client";

import dynamic from "next/dynamic";
import { PlaySkeleton } from "@/components/play/PlaySkeleton";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { BookMarked, TrendingUp } from "lucide-react";
import { saveSheet } from "@/lib/saveSheet";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { MAX_LEVEL } from "@/lib/starwars/leveling";
import { Button } from "@/components/kit";
import { SheetPage, type SheetMode } from "@/components/ficha/SheetPage";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
import { StarWarsSheet } from "../_ficha/StarWarsSheet";
import { classLine } from "../_ficha/model";
import { openSheet, type Save, type SheetState } from "../_ficha/state";
import { SheetEdit } from "./SheetEdit";
import "./ficha.css";

// Dinâmicos: só abrem por clique, e levam o dado 3D e os catálogos.
// O chunk é pedido já ao passar o mouse na aba (preload) e, até chegar, o esqueleto ocupa o lugar.
const preloadPlay = () => { void import("./PlayMode"); };
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => <PlaySkeleton /> });
const LevelUpModal = dynamic(() => import("./LevelUpModal").then((m) => m.LevelUpModal), { ssr: false, loading: () => null });
const RulesManual = dynamic(() => import("./RulesManual").then((m) => m.RulesManual), { ssr: false, loading: () => null });

interface Props {
  character: { id: string; name: string; portraitUrl: string | null; customItems?: unknown; starWarsSheet: Record<string, unknown> };
}

export function SheetClient({ character }: Props) {
  const router = useRouter();
  const editor = useSheetAccess()?.editor;
  const [mode, setMode] = useState<SheetMode>("ficha");
  // O sistema é da casa e não tem livro à venda: o manual mora junto da ficha.
  const [manual, setManual] = useState(false);
  const [evolving, setEvolving] = useState(false);
  const closeLevel = useCallback(() => setEvolving(false), []);
  const [sh, setSh] = useState<SheetState>(() => openSheet(character));

  // Subir de nível traz uma ficha nova do servidor: tudo acompanha sem F5.
  const [synced, setSynced] = useState(character.starWarsSheet);
  if (synced !== character.starWarsSheet) {
    setSynced(character.starWarsSheet);
    setSh(openSheet(character));
  }

  const save: Save = (patch) => {
    setSh((prev) => ({ ...prev, ...patch }));
    return saveSheet(`/api/starwars/characters/${character.id}`, patch);
  };

  return (
    <SheetPage
      preload={preloadPlay}
      mode={mode}
      onMode={(m) => { setMode(m); setManual(false); }}
      name={sh.name}
      portraitUrl={sh.portraitUrl}
      subtitle={[sh.species && SPECIES_BY_ID[sh.species]?.name, classLine(sh), `Nível ${sh.level}`].filter(Boolean).join(" · ")}
      manage={{ characterId: character.id, system: "starwars", redirectTo: "/dashboard/starwars/jogador" }}
      actions={
        <>
          {sh.level < MAX_LEVEL && <Button variant="brand" icon={<TrendingUp />} onClick={() => setEvolving(true)}>Evoluir para o nível {sh.level + 1}</Button>}
          <Button size="sm" icon={<BookMarked />} aria-pressed={manual} onClick={() => setManual((v) => !v)}>{manual ? "Fechar regras" : "Regras"}</Button>
          {!editor && <ShareSheetButton characterId={character.id} />}
        </>
      }
    >
      {evolving && <LevelUpModal characterId={character.id} sheet={sh} onClose={closeLevel} onDone={() => { closeLevel(); router.refresh(); }} />}

      {manual ? <RulesManual />
        : mode === "editar" ? <SheetEdit s={sh} save={save} />
        : mode === "jogar" ? <PlayMode characterId={character.id} customItems={character.customItems} s={sh} save={save} />
        : <StarWarsSheet sh={sh} />}
    </SheetPage>
  );
}
