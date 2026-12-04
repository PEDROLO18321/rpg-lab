interface Combatant { id: string; characterId: string | null; order: number; initiative?: number; dex?: number; init?: number }

/** O que a iniciativa usa da campanha aberta; as seis campanhas cabem aqui. */
export interface InitiativeApi {
  campaign: { combatants: Combatant[] };
  addChild: (resource: "combatants", data: Record<string, unknown>) => Promise<unknown>;
  editChild: (resource: "combatants", id: string, data: Record<string, unknown>) => Promise<void>;
}

/** Cthulhu ordena por Destreza e Ordem chama a coluna de `init`. */
export type InitiativeField = "initiative" | "dex" | "init";

/** Grava o novo valor e põe todos do maior para o menor; empate mantém a ordem. */
export async function placeInInitiative(api: InitiativeApi, field: InitiativeField, id: string, value: number) {
  const sorted = api.campaign.combatants
    .map((c) => (c.id === id ? { ...c, [field]: value } : c))
    .sort((a, b) => (b[field] ?? 0) - (a[field] ?? 0));
  await Promise.all(sorted.map((c, order) => {
    const data = { ...(c.id === id && { [field]: value }), ...(c.order !== order && { order }) };
    return Object.keys(data).length > 0 && api.editChild("combatants", c.id, data);
  }));
}
