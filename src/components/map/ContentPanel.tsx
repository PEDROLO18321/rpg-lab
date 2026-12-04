"use client";

// Lista do que vai para a mesa. Arrastar põe onde soltar; clicar põe no meio da tela.
import { useState, type CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { DRAG_TYPE } from "./Board";
import { KIND_COLOR, type Entry } from "./content";
import { Face } from "./Face";

export type ContentTab = "hero" | "npc" | "beast" | "item" | "marker";

const TABS: { id: ContentTab; label: string; icon: IconName; empty: string }[] = [
  { id: "hero", label: "Fichas", icon: "users", empty: "Nenhuma ficha ainda. Crie uma no Laboratório ou peça o link da ficha de um jogador." },
  { id: "npc", label: "NPCs", icon: "user", empty: "Nenhum NPC ainda. Eles são criados na área do Mestre desta campanha." },
  { id: "beast", label: "Criaturas", icon: "skull", empty: "Carregando o bestiário…" },
  { id: "item", label: "Itens", icon: "box", empty: "Nenhum item ou pista ainda. Eles são criados na área do Mestre desta campanha." },
  { id: "marker", label: "Cenário", icon: "mapPin", empty: "" },
];

/** A aba sai da origem da peça; quem já está na iniciativa fica junto dos NPCs. */
const TAB_OF: Record<string, ContentTab> = {
  hero: "hero", npc: "npc", foe: "npc", beast: "beast", item: "item", clue: "item", marker: "marker",
};

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Bestiários passam de 300 criaturas: a lista mostra o começo e a busca acha o resto. */
const PAGE = 60;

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
  const tabs = TABS.filter((t) => hasCampaign || t.id === "hero" || t.id === "marker");
  const all = entries.filter((e) => TAB_OF[e.ref.split(":")[0]] === tab);
  const found = all.filter((e) => plain(`${e.name} ${e.detail}`).includes(plain(search.trim())));
  const shown = found.slice(0, PAGE);

  return (
    <>
      <div className="mapa-tabs" role="tablist" aria-label="Conteúdo">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => { onTab(t.id); setSearch(""); }}>
            <Icon name={t.icon} size={20} />{t.label}
          </button>
        ))}
      </div>

      {all.length > 8 && tab !== "marker" && (
        <input type="search" className="ui-input mapa-search" placeholder="Buscar" aria-label="Buscar conteúdo" value={search} onChange={(e) => setSearch(e.target.value)} />
      )}

      <div className="mapa-list">
        {all.length === 0 && <p className="mapa-hint">{TABS.find((t) => t.id === tab)!.empty}</p>}
        {all.length > 0 && found.length === 0 && <p className="mapa-hint">Nada com esse nome.</p>}
        {[...new Set(shown.map((e) => e.group))].map((group) => (
          <section key={group}>
            <h3>{group}</h3>
            <div className="mapa-entries" data-tiles={tab === "marker" || undefined}>
              {shown.filter((e) => e.group === group).map((e) => (
                // `div` e não `button`: o Firefox não arrasta botões.
                <div
                  key={e.ref} role="button" tabIndex={0} draggable className="mapa-entry" data-kind={e.kind}
                  style={{ "--token": KIND_COLOR[e.kind] } as CSSProperties}
                  aria-label={`Pôr ${e.name} na mesa`} title="Arraste para o mapa ou clique"
                  onClick={() => onPlace(e.ref)}
                  onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onPlace(e.ref); } }}
                  onDragStart={(ev) => { ev.dataTransfer.setData(DRAG_TYPE, e.ref); ev.dataTransfer.effectAllowed = "copy"; }}
                >
                  <span className="mapa-face" data-kind={e.kind}><Face name={e.name} portrait={e.portrait} icon={e.icon} /></span>
                  <span className="mapa-entry__text"><b>{e.name}</b>{e.detail && <small>{e.detail}</small>}</span>
                  {e.kind === "hero" && placed.has(e.ref) && <Icon name="check" size={16} label="Na mesa" />}
                </div>
              ))}
            </div>
          </section>
        ))}
        {found.length > PAGE && <p className="mapa-hint">Mostrando {PAGE} de {found.length}. Use a busca para achar o resto.</p>}
      </div>
    </>
  );
}
