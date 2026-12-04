"use client";

// ─── Hook genérico da área do Mestre ─────────────────────────────────────────
// Carrega a campanha e aplica alterações otimistas. Como a API entrega a
// campanha normalizada (`story`, `npcs`, `combatants`…), a chave do sub-recurso
// é o próprio nome do recurso — não é preciso mapear nomes por sistema.
import { useCallback, useEffect, useRef, useState } from "react";

/** Só o que o hook consome do cliente — desacopla dos genéricos de campaignClient. */
export interface CampaignDataClient<TCampaign, TResource extends string> {
  getCampaign(id: string): Promise<TCampaign>;
  patchCampaign(id: string, data: Record<string, unknown>): Promise<void>;
  createChild<T>(campaignId: string, resource: TResource, data: Record<string, unknown>): Promise<T>;
  updateChild<T>(campaignId: string, resource: TResource, itemId: string, data: Record<string, unknown>): Promise<T>;
  deleteChild(campaignId: string, resource: TResource, itemId: string): Promise<void>;
}

export interface CampaignApi<TCampaign, TStory, TResource extends string> {
  campaign: TCampaign;
  patch: (data: Record<string, unknown> & { story?: Partial<TStory> }) => Promise<void>;
  addChild: <T = unknown>(resource: TResource, data: Record<string, unknown>) => Promise<T>;
  editChild: (resource: TResource, id: string, data: Record<string, unknown>) => Promise<void>;
  removeChild: (resource: TResource, id: string) => Promise<void>;
}

export interface CampaignState<TCampaign, TStory, TResource extends string> {
  status: "loading" | "ready" | "notfound";
  api: CampaignApi<TCampaign, TStory, TResource> | null;
}

type Bag = Record<string, unknown>;

// Campanhas abertas há pouco nesta aba. Reabrir mostra a cópia na hora e busca a
// atual em seguida. Prazo curto: os formulários copiam os textos ao abrir, e uma
// cópia antiga esconderia o que foi escrito em outro aparelho.
const KEEP_MS = 2 * 60_000;
const recent = new Map<string, { campaign: unknown; at: number }>();

function recall(id: string) {
  const entry = recent.get(id);
  return entry && Date.now() - entry.at < KEEP_MS ? entry.campaign : null;
}

export function useCampaign<TCampaign, TStory, TResource extends string>(
  client: CampaignDataClient<TCampaign, TResource>,
  id: string,
  blankStory: () => TStory,
): CampaignState<TCampaign, TStory, TResource> {
  const [campaign, setCampaign] = useState(() => recall(id) as TCampaign | null);
  const [status, setStatus] = useState<CampaignState<TCampaign, TStory, TResource>["status"]>(campaign ? "ready" : "loading");
  /** Já houve mudança nesta tela: a resposta que estava a caminho ficou velha. */
  const touched = useRef(false);

  useEffect(() => {
    let alive = true;
    client.getCampaign(id)
      .then((c) => { if (alive) { if (!touched.current) setCampaign(c); setStatus("ready"); } })
      .catch(() => { recent.delete(id); if (alive) setStatus("notfound"); });
    return () => { alive = false; };
  }, [client, id]);

  useEffect(() => {
    if (campaign) recent.set(id, { campaign, at: Date.now() });
  }, [id, campaign]);

  /** Aplica uma alteração na cópia local da campanha. */
  const mutate = useCallback((fn: (prev: Bag) => Bag) => {
    touched.current = true;
    setCampaign((prev) => (prev ? (fn(prev as Bag) as TCampaign) : prev));
  }, []);

  const patch = useCallback<CampaignApi<TCampaign, TStory, TResource>["patch"]>(async (data) => {
    await client.patchCampaign(id, data);
    const { story, ...rest } = data;
    mutate((prev) => {
      const next: Bag = { ...prev, ...rest };
      if (story) next.story = { ...((prev.story as TStory) ?? blankStory()), ...story };
      return next;
    });
  }, [client, id, blankStory, mutate]);

  const addChild = useCallback<CampaignApi<TCampaign, TStory, TResource>["addChild"]>(async (resource, data) => {
    const item = await client.createChild<Bag>(id, resource, data);
    mutate((prev) => ({ ...prev, [resource]: [...((prev[resource] as unknown[]) ?? []), item] }));
    return item as never;
  }, [client, id, mutate]);

  const editChild = useCallback<CampaignApi<TCampaign, TStory, TResource>["editChild"]>(async (resource, itemId, data) => {
    mutate((prev) => {
      const items = ((prev[resource] as { id: string; order?: number }[]) ?? [])
        .map((it) => (it.id === itemId ? { ...it, ...data } : it));
      // O servidor devolve a lista por `order`; a cópia local acompanha.
      if ("order" in data) items.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return { ...prev, [resource]: items };
    });
    await client.updateChild(id, resource, itemId, data);
  }, [client, id, mutate]);

  const removeChild = useCallback<CampaignApi<TCampaign, TStory, TResource>["removeChild"]>(async (resource, itemId) => {
    mutate((prev) => ({
      ...prev,
      [resource]: ((prev[resource] as { id: string }[]) ?? []).filter((it) => it.id !== itemId),
    }));
    await client.deleteChild(id, resource, itemId);
  }, [client, id, mutate]);

  return {
    status,
    api: campaign ? { campaign, patch, addChild, editChild, removeChild } : null,
  };
}
