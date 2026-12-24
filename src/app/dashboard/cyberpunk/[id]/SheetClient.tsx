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
import { getRole } from "@/lib/cyberpunk/data";
import { CyberpunkSheet } from "../_ficha/CyberpunkSheet";
import { openSheet, type Save, type SheetState } from "../_ficha/state";
import { SheetEdit } from "./SheetEdit";
import "./sheet.css";

// Dinâmicos: só abrem por clique, e levam o dado 3D e os catálogos.
// O chunk é pedido já ao passar o mouse na aba (preload) e, até chegar, o esqueleto ocupa o lugar.
const preloadPlay = () => { void import("./PlayMode"); };
const PlayMode = dynamic(() => import("./PlayMode").then((m) => m.PlayMode), { ssr: false, loading: () => <PlaySkeleton /> });
const ImproveModal = dynamic(() => import("./ImproveModal").then((m) => m.ImproveModal), { ssr: false, loading: () => null });

interface Props {
  character: { id: string; name: string; portraitUrl: string | null; customItems?: unknown; cyberpunkSheet: Record<string, unknown> };
}

export function SheetClient({ character }: Props) {
  const editor = useSheetAccess()?.editor;
  const [mode, setMode] = useState<SheetMode>("ficha");
  const [improving, setImproving] = useState(false);
  const closeImprove = useCallback(() => setImproving(false), []);
  const [sh, setSh] = useState<SheetState>(() => openSheet(character));
  const role = getRole(sh.role);

  const save: Save = (patch) => {
    setSh((prev) => ({ ...prev, ...patch }));
    return saveSheet(`/api/cyberpunk/characters/${character.id}`, patch);
  };

  return (
    <SheetPage
      preload={preloadPlay}
      mode={mode}
      onMode={setMode}
      name={sh.name}
      portraitUrl={sh.portraitUrl}
      subtitle={[role?.name, role && `${role.abilityName} ${sh.roleRank}`].filter(Boolean).join(" · ")}
      manage={{ characterId: character.id, system: "cyberpunk", redirectTo: "/dashboard/cyberpunk/jogador" }}
      actions={
        <>
          <Button variant="brand" icon={<TrendingUp />} onClick={() => setImproving(true)}>Evoluir com IP</Button>
          {!editor && <ShareSheetButton characterId={character.id} />}
        </>
      }
    >
      {improving && <ImproveModal sh={sh} save={save} onClose={closeImprove} />}

      {mode === "editar" ? <SheetEdit s={sh} save={save} />
        : mode === "jogar" ? <PlayMode characterId={character.id} customItems={character.customItems} sh={sh} save={save} />
        : <CyberpunkSheet sh={sh} />}
    </SheetPage>
  );
}
