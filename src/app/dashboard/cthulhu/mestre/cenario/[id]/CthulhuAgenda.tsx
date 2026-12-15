"use client";

import { Agenda } from "@/components/mesa/Agenda";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

export function CthulhuAgenda({ api }: { api: CthulhuApi }) {
  return <Agenda api={api} lead="Marque quando a mesa volta a se reunir. A data aparece no topo da mesa." />;
}
