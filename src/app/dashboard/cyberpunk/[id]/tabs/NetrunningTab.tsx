"use client";

import { useState } from "react";
import { Dices, Plus, X } from "lucide-react";
import { BLACK_ICE, BLACK_ICE_SLOTS, CYBERDECK, CYBERDECK_HARDWARE, INTERFACE_ABILITIES, PROGRAMS, getProgram, netActionsForRank } from "@/lib/cyberpunk/netrunning";
import { Badge, Button, IconButton, Note, Panel, Select, Stat } from "@/components/kit";
import { vars } from "../parts";
import { autoModifier, type TabProps } from "../sheetModel";

const CLASS_LABEL = { booster: "Reforço", defender: "Defensor", antiProgram: "Anti-programa", antiPersonnel: "Anti-pessoal" } as const;

export function NetrunningTab({ sh, patch, roll }: TabProps) {
  const [pick, setPick] = useState("");
  // O deck não tem coluna própria no banco: vive no JSON `background`, que
  // aceita chaves extras, para não exigir migração só por causa de uma aba.
  const deck = sh.background.deck ?? [];
  const used = deck.length;
  const mod = autoModifier(sh, "int");
  const actions = netActionsForRank(sh.roleRank);

  function setDeck(next: string[]) {
    patch({ background: { ...sh.background, deck: next } });
  }

  function add() {
    if (!pick || used >= CYBERDECK.slots) return;
    setDeck([...deck, pick]);
    setPick("");
  }

  // Interface é a habilidade de papel: o Grau entra como "perícia" e não há atributo somado.
  return (
    <div className="k-split" style={vars({ "--k-aside": "360px" })}>
      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel title="Interface" eyebrow="Ações na NET">
          <div className="k-stack">
            <div className="k-grid" style={vars({ "--k-min": "150px" })}>
              <Stat accent label="Grau (Interface)" value={sh.roleRank} />
              <Stat accent label="Ações por turno" value={actions} />
            </div>
            <div className="k-grid" style={vars({ "--k-min": "210px", "--k-gap": "var(--sp-2)" })}>
              {INTERFACE_ABILITIES.map((a) => (
                <button key={a.key} type="button" className="k-pick" onClick={() => roll(`Interface · ${a.name}`, 0, sh.roleRank, { modifier: mod })}>
                  <span className="k-h3"><Dices size={15} aria-hidden /> {a.name}</span>
                  <span className="k-small">{a.desc}</span>
                </button>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="Ciberdeck" eyebrow={`${used}/${CYBERDECK.slots} espaços`}>
          <div className="k-stack">
            {deck.length === 0 && <p className="k-small">Nenhum programa instalado.</p>}
            {deck.map((key, i) => {
              const p = getProgram(key);
              if (!p) return null;
              return (
                <div key={`${key}-${i}`} className="cpx-row">
                  <div className="cpx-row__body">
                    <p className="cpx-row__name">{p.name} <Badge>{CLASS_LABEL[p.cls]}</Badge></p>
                    <p className="k-small">ATQ {p.atk} · DEF {p.def} · REZ {p.rez}</p>
                    <p className="k-text">{p.effect}</p>
                  </div>
                  {p.atk > 0 && <Button size="sm" icon={<Dices />} onClick={() => roll(`NET · ${p.name}`, 0, sh.roleRank, { modifier: mod + p.atk })}>ATQ</Button>}
                  <IconButton size="sm" label={`Remover ${p.name}`} onClick={() => setDeck(deck.filter((_, j) => j !== i))}><X /></IconButton>
                </div>
              );
            })}
            <div className="cpx-actions">
              <Select aria-label="Escolher programa" value={pick} onChange={(e) => setPick(e.target.value)} style={{ flex: "1 1 220px" }}>
                <option value="">Escolher programa…</option>
                {PROGRAMS.map((p) => <option key={p.key} value={p.key}>{p.name} · {CLASS_LABEL[p.cls]} · {p.cost} eb</option>)}
              </Select>
              <Button variant="primary" icon={<Plus />} onClick={add} disabled={!pick || used >= CYBERDECK.slots}>Instalar</Button>
            </div>
            <Note>Cada programa ocupa 1 espaço; Black ICE ocupa {BLACK_ICE_SLOTS}. {CYBERDECK_HARDWARE.map((h) => `${h.name}: ${h.effect}`).join(" ")}</Note>
          </div>
        </Panel>
      </div>

      <Panel title="Black ICE" eyebrow="Consulta rápida">
        <div className="k-stack">
          <p className="k-small">PER, VEL, ATQ, DEF e REZ de cada Black ICE estão no livro básico.</p>
          {BLACK_ICE.map((b) => (
            <div key={b.key} className="cpx-row" style={{ flexDirection: "column" }}>
              <p className="cpx-row__name">{b.name} <Badge>{b.cls === "antiPersonnel" ? "anti-pessoal" : "anti-programa"}</Badge> <Badge tone="gold">{b.cost} eb</Badge></p>
              <p className="k-text">{b.effect}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
