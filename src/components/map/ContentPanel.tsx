"use client";

// Gaveta de peças da mesa. Arrastar solta onde você quiser; tocar põe no centro da tela.
import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, MapPin, Package, Skull, TreePine, User, Users } from "lucide-react";
import { Chip, Input } from "@/components/kit";
import { objectId } from "@/lib/map/objects";
import { DRAG_TYPE } from "./Board";
import { KIND_COLOR, type Entry } from "./content";
import { Face } from "./Face";
import { ObjectArt } from "./objectArt";

export type ContentTab = "hero" | "npc" | "beast" | "item" | "object" | "marker";

const TABS: { id: ContentTab; label: string; icon: ReactNode; empty: string }[] = [
  { id: "hero", label: "Heróis", icon: <Users aria-hidden />, empty: "Nenhum herói por aqui. Crie um personagem ou peça o link de compartilhamento de uma ficha." },
  { id: "npc", label: "NPCs", icon: <User aria-hidden />, empty: "Sem NPCs ainda. Eles nascem na Mesa desta campanha, na aba de NPCs." },
  { id: "beast", label: "Bestiário", icon: <Skull aria-hidden />, empty: "Abrindo o bestiário…" },
  { id: "item", label: "Itens e pistas", icon: <Package aria-hidden />, empty: "Nada aqui ainda. Itens e pistas são cadastrados na Mesa desta campanha." },
  { id: "object", label: "Objetos", icon: <TreePine aria-hidden />, empty: "" },
  { id: "marker", label: "Marcadores", icon: <MapPin aria-hidden />, empty: "" },
];

/** A aba sai da origem da peça; quem já está na iniciativa fica junto dos NPCs. */
const TAB_OF: Record<string, ContentTab> = {
  hero: "hero", npc: "npc", foe: "npc", beast: "beast", item: "item", clue: "item", marker: "marker", object: "object",
};

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Bestiários passam de 300 criaturas: a lista mostra o começo e a busca acha o resto. */
const PAGE = 60;

function EntryFace({ entry: e }: { entry: Entry }) {
  const object = objectId(e.ref);
  if (object) return <span className="mt-thumb"><ObjectArt id={object} w={e.size ?? 1} h={e.h ?? 1} /></span>;
  return <span className="mt-face" data-kind={e.kind}><Face name={e.name} portrait={e.portrait} icon={e.icon} /></span>;
}

interface Props {
  entries: Entry[];
  hasCampaign: boolean;
  tab: ContentTab;
  onTab: (tab: ContentTab) => void;
  /** Origem das peças que já estão na mesa. */
  placed: Set<string>;
  onPlace: (ref: string) => void;
}

export function ContentPanel({ entries, hasCampaign, tab, onTab, placed, onPlace }: Props) {
  const [search, setSearch] = useState("");
  const tabs = TABS.filter((t) => hasCampaign || t.id === "hero" || t.id === "object" || t.id === "marker");
  const all = entries.filter((e) => TAB_OF[e.ref.split(":")[0]] === tab);
  const found = all.filter((e) => plain(`${e.name} ${e.detail}`).includes(plain(search.trim())));
  const shown = found.slice(0, PAGE);

  return (
    <div>
      <div className="mt-cats" role="group" aria-label="Tipo de peça">
        {tabs.map((t) => (
          <Chip key={t.id} on={tab === t.id} onClick={() => { onTab(t.id); setSearch(""); }}>{t.icon}{t.label}</Chip>
        ))}
      </div>

      {all.length > 8 && tab !== "marker" && (
        <Input type="search" placeholder="Filtrar por nome" aria-label="Filtrar peças por nome" value={search} onChange={(e) => setSearch(e.target.value)} style={{ marginBottom: "var(--sp-3)" }} />
      )}

      {all.length === 0 && <p className="k-text">{TABS.find((t) => t.id === tab)!.empty}</p>}
      {all.length > 0 && found.length === 0 && <p className="k-text">Nada encontrado com esse nome.</p>}
      {[...new Set(shown.map((e) => e.group))].map((group) => (
        <section key={group} className="mt-group">
          <h3>{group}</h3>
          <div className="mt-entries" data-tiles={tab === "marker" || tab === "object" || undefined}>
            {shown.filter((e) => e.group === group).map((e) => (
              // `div` e não `button`: o Firefox não arrasta botões.
              <div
                key={e.ref} role="button" tabIndex={0} draggable className="mt-entry" data-kind={e.kind}
                style={{ "--token": KIND_COLOR[e.kind] } as CSSProperties}
                aria-label={`Colocar ${e.name} no mapa`} title="Arraste até o mapa ou toque para colocar no centro"
                onClick={() => onPlace(e.ref)}
                onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onPlace(e.ref); } }}
                onDragStart={(ev) => { ev.dataTransfer.setData(DRAG_TYPE, e.ref); ev.dataTransfer.effectAllowed = "copy"; }}
              >
                <EntryFace entry={e} />
                <span className="mt-entry__text"><b>{e.name}</b>{e.detail && <small>{e.detail}</small>}</span>
                {e.kind === "hero" && placed.has(e.ref) && <Check aria-label="Já está no mapa" size={16} />}
              </div>
            ))}
          </div>
        </section>
      ))}
      {found.length > PAGE && <p className="k-small" style={{ marginTop: "var(--sp-3)" }}>Mostrando {PAGE} de {found.length}. Filtre pelo nome para achar o resto.</p>}
    </div>
  );
}
