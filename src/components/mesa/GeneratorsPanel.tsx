"use client";

import { useState } from "react";
import { Dices, Save, Sparkles } from "lucide-react";
import { Button, Note, Panel } from "@/components/kit";
import { ToolHead } from "./MesaFrame";

export interface Table { label: string; make: () => string }
interface Line { label: string; value: string }

const rand = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
export { rand };

/** Sorteios para improvisar: um NPC com segredo e tabelas rápidas. */
export function GeneratorsPanel<T extends { name: string }>({ make, lines, save, tables, lead }: {
  make: () => T; lines: (t: T) => Line[]; save: (t: T) => Promise<void>; tables: Table[]; lead: string;
}) {
  const [npc, setNpc] = useState<T | null>(null);
  const [feed, setFeed] = useState<Line[]>([]);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);

  async function keep() {
    if (!npc) return;
    setFailed(false);
    try { await save(npc); setSaved(true); setTimeout(() => setSaved(false), 3500); } catch { setFailed(true); }
  }

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Sparkles />} title="Geradores" lead={lead} />
      <div className="mesa-cols" style={{ alignItems: "start" }}>
        <Panel title="NPC na hora" eyebrow="Improviso">
          <div className="k-stack">
            {npc ? (
              <div className="mesa-spark">
                <strong className="k-h3">{npc.name}</strong>
                <dl>{lines(npc).map((l) => (<div key={l.label} style={{ display: "contents" }}><dt>{l.label}</dt><dd>{l.value}</dd></div>))}</dl>
              </div>
            ) : (
              <p className="k-text">Sorteie um coadjuvante com traço, motivação e segredo. Se gostar, mande para a aba de NPCs.</p>
            )}
            <div className="k-row">
              <Button variant={npc ? "secondary" : "primary"} icon={<Sparkles />} onClick={() => { setNpc(make()); setSaved(false); }}>{npc ? "Sortear outro" : "Sortear NPC"}</Button>
              {npc && <Button variant="primary" icon={<Save />} onClick={keep}>Guardar nos NPCs</Button>}
            </div>
            {saved && <Note tone="good">NPC guardado na aba de NPCs.</Note>}
            {failed && <Note tone="bad">Não foi possível guardar o NPC. Tente de novo.</Note>}
          </div>
        </Panel>

        <Panel title="Tabelas rápidas" eyebrow="Sorteio">
          <div className="k-stack">
            <div className="k-row">
              {tables.map((t) => (
                <Button key={t.label} icon={<Dices />} onClick={() => setFeed((f) => [{ label: t.label, value: t.make() }, ...f].slice(0, 12))}>{t.label}</Button>
              ))}
            </div>
            {feed.length === 0 ? (
              <p className="k-text">Toque numa tabela para sortear. Os últimos resultados ficam aqui embaixo.</p>
            ) : (
              <ul className="mesa-feed" aria-live="polite">
                {feed.map((r, i) => (<li key={`${feed.length - i}-${r.label}`}><b>{r.label}</b><span>{r.value}</span></li>))}
              </ul>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
