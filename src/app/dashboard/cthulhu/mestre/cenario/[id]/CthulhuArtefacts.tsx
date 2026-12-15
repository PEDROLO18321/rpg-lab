"use client";

import { ItemsPanel, type ItemTypeOption } from "@/components/mesa/ItemsPanel";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

const TYPES: ItemTypeOption[] = [
  { value: "tomo", label: "Tomo proibido", tone: "brand", dot: "var(--magenta)" },
  { value: "artefato", label: "Artefato do Mythos", tone: "bad", dot: "var(--danger)" },
  { value: "arma", label: "Arma", tone: "gold", dot: "var(--gold)" },
  { value: "equipamento", label: "Equipamento", tone: "accent", dot: "var(--accent)" },
  { value: "misc", label: "Outro", tone: "neutral", dot: "var(--text-muted)" },
];

export function CthulhuArtefacts({ api }: { api: CthulhuApi }) {
  return <ItemsPanel api={api} types={TYPES} title="Artefatos" flagKey="mythos" flagLabel="Ligado ao Mythos"
    flagFilter={{ all: "Mythos e comuns", only: "Só do Mythos", none: "Só comuns" }}
    generalLabel="Geral (cenário)" namePlaceholder="Ex.: Necronomicon, amuleto esverdeado"
    descPlaceholder="Propriedades, origem, rituais, o que custa à sanidade de quem usa…"
    lead="Tomos, relíquias e equipamento que os investigadores podem achar. Abra um item para editar, ligar a uma sessão ou configurar as rolagens." />;
}
