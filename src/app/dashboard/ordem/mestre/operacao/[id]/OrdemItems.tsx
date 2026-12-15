"use client";

import { ItemsPanel, type ItemTypeOption } from "@/components/mesa/ItemsPanel";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

const TYPES: ItemTypeOption[] = [
  { value: "arma", label: "Arma", tone: "gold", dot: "var(--gold)" },
  { value: "protecao", label: "Proteção", tone: "accent", dot: "var(--cyan)" },
  { value: "item-paranormal", label: "Item paranormal", tone: "bad", dot: "var(--danger)" },
  { value: "equipamento", label: "Equipamento", tone: "good", dot: "var(--green)" },
  { value: "ritual", label: "Ritual", tone: "brand", dot: "var(--magenta)" },
  { value: "misc", label: "Outro", tone: "neutral", dot: "var(--text-muted)" },
];

export function OrdemItems({ api }: { api: OperacaoApi }) {
  return <ItemsPanel api={api} types={TYPES} title="Itens" flagKey="paranormal" flagLabel="Paranormal"
    flagFilter={{ all: "Paranormais e comuns", only: "Só paranormais", none: "Só comuns" }}
    generalLabel="Geral (operação)" namePlaceholder="Ex.: Pistola, Medalhão Profano, Ritual de Sangue"
    descPlaceholder="Categoria, dano, espaços, elemento, custo de PE, perda de SAN…"
    lead="Armas, proteções e objetos paranormais da operação. Abra um item para editar, ligar a uma sessão ou configurar as rolagens." />;
}
