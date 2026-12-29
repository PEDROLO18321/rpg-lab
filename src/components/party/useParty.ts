"use client";

// Fichas de jogadores vinculadas à campanha, ao vivo. Usado pela aba do mestre e
// pelo Mapa.
import { useEffect, useState } from "react";

export interface Vital { label: string; current: number; max: number; temp: number }
interface Attr { label: string; value: number; detail?: string }
interface Stat { label: string; value: string }
interface Skill { name: string; detail: string }
interface ListItem { name: string; detail?: string }
interface List { title: string; items: ListItem[] }

export interface PartySheet {
  id: string;
  name: string;
  portraitUrl: string | null;
  ownerName: string;
  ownerId: string;
  linkedAt: string;
  canEdit: boolean;
  subtitle: string;
  vitals: Vital[];
  attrs: Attr[];
  stats: Stat[];
  skills: Skill[];
  /** Poderes, magias, armas... Opcional para respostas antigas do servidor. */
  lists?: List[];
  conditions: string[];
  notes: string | null;
  combatant: Record<string, number>;
}

const REFRESH_MS = 2000;

/** Sem campanha, a lista fica vazia e nada é consultado. */
export function useParty(system: string | null, campaignId: string) {
  const [party, setParty] = useState<PartySheet[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const base = system && `/api/campaigns/${system}/${campaignId}/party`;

  // Ao vivo: o que o jogador muda na ficha aparece aqui sem recarregar.
  useEffect(() => {
    if (!base) return;
    let alive = true;
    let loading = false;
    let revs: Record<string, string> | null = null;

    async function load() {
      if (loading || (revs && document.visibilityState !== "visible")) return;
      loading = true;
      try {
        const res = await fetch(`${base}?seen=${Object.values(revs ?? {}).join()}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!alive) return;
        if (!revs) setError(null);
        revs = data.revs;
        const ids = Object.keys(data.revs);
        const changed: PartySheet[] = data.party;
        setParty((prev) => prev && changed.length === 0 && ids.length === prev.length
          ? prev
          : ids.flatMap((id) => [...changed, ...(prev ?? [])].find((p) => p.id === id) ?? []));
      } catch {
        // Já com as fichas na tela, uma falha passageira espera a próxima consulta.
        if (alive && !revs) setError("Não foi possível carregar as fichas.");
      } finally {
        loading = false;
      }
    }

    load();
    const timer = setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [base]);

  return { party, setParty, error, setError, base };
}
