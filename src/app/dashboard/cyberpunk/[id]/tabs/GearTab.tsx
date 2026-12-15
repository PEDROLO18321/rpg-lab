"use client";

import { useState } from "react";
import { Backpack, Plus, X } from "lucide-react";
import { ALL_GEAR, GEAR_MAP, LIFESTYLES, sheetGearItem } from "@/lib/cyberpunk/gear";
import { Button, Empty, Field, IconButton, Input, Panel, Select } from "@/components/kit";
import { Nudge, vars } from "../parts";
import { clamp, type TabProps } from "../sheetModel";

export function GearTab({ sh, patch }: TabProps) {
  const [amount, setAmount] = useState(100);
  const [pick, setPick] = useState("");
  const [custom, setCustom] = useState("");

  function money(sign: 1 | -1) {
    patch({ eurobucks: Math.max(0, sh.eurobucks + sign * Math.max(0, amount)) });
  }

  function addGear() {
    const def = GEAR_MAP[pick];
    if (def) {
      const i = sh.gear.findIndex((g) => g.name === def.name);
      patch({
        gear: i < 0
          ? [...sh.gear, sheetGearItem(def, crypto.randomUUID())]
          : sh.gear.map((g, j) => (j === i ? { ...g, qty: g.qty + 1 } : g)),
      });
      setPick("");
    } else if (custom.trim()) {
      patch({ gear: [...sh.gear, { id: crypto.randomUUID(), name: custom.trim(), qty: 1, cost: 0, notes: "" }] });
    }
    setCustom("");
  }

  function setQty(id: string, qty: number) {
    patch({ gear: qty <= 0 ? sh.gear.filter((g) => g.id !== id) : sh.gear.map((g) => (g.id === id ? { ...g, qty } : g)) });
  }

  return (
    <div className="k-split" style={vars({ "--k-aside": "340px" })}>
      <Panel title="Mochila" eyebrow={`${sh.gear.length} item(ns)`}>
        <div className="k-stack">
          {sh.gear.length === 0 && <Empty icon={<Backpack />} title="Mochila vazia">Pegue algo do catálogo ou escreva um item próprio logo abaixo.</Empty>}
          {sh.gear.map((g) => (
            <div key={g.id} className="cpx-row" style={{ alignItems: "center" }}>
              <div className="cpx-row__body">
                <p className="cpx-row__name">{g.name}{g.cost > 0 && <span className="k-small"> · {g.cost} eb</span>}</p>
                {g.notes && <p className="k-text">{g.notes}</p>}
              </div>
              <Nudge label={g.name} value={g.qty} onMinus={() => setQty(g.id, g.qty - 1)} onPlus={() => setQty(g.id, g.qty + 1)} />
              <IconButton size="sm" label={`Remover ${g.name}`} onClick={() => patch({ gear: sh.gear.filter((x) => x.id !== g.id) })}><X /></IconButton>
            </div>
          ))}
          <div className="cpx-actions">
            <Select aria-label="Item do catálogo" value={pick} onChange={(e) => setPick(e.target.value)} style={{ flex: "1 1 200px" }}>
              <option value="">Do catálogo…</option>
              {ALL_GEAR.map((g) => <option key={g.key} value={g.key}>{g.name} · {g.cost} eb</option>)}
            </Select>
            <Input aria-label="Item próprio" value={custom} placeholder="ou nome de um item seu" maxLength={60} onChange={(e) => setCustom(e.target.value)} style={{ flex: "1 1 180px", width: "auto" }} />
            <Button variant="primary" icon={<Plus />} onClick={addGear} disabled={!pick && !custom.trim()}>Guardar</Button>
          </div>
        </div>
      </Panel>

      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel title="Eurobucks" tone="glow">
          <div className="k-stack">
            <p className="cpx-money">{sh.eurobucks.toLocaleString("pt-BR")} <span className="k-text">eb</span></p>
            <div className="cpx-actions" style={{ alignItems: "flex-end" }}>
              <Field label="Valor" htmlFor="cp-amount" className="cpx-grow">
                <Input id="cp-amount" type="number" numeric min={0} value={amount} onChange={(e) => setAmount(parseInt(e.target.value) || 0)} />
              </Field>
              <Button variant="danger" onClick={() => money(-1)}>Gastar</Button>
              <Button variant="primary" onClick={() => money(1)}>Receber</Button>
            </div>
          </div>
        </Panel>

        <Panel title="Reputação">
          <div className="k-row">
            <Nudge label="reputação" value={<span className="k-num" style={{ fontSize: "1.4rem" }}>{sh.reputation}</span>}
              onMinus={() => patch({ reputation: clamp(sh.reputation - 1, 0, 10) })} onPlus={() => patch({ reputation: clamp(sh.reputation + 1, 0, 10) })}
              minDisabled={sh.reputation <= 0} plusDisabled={sh.reputation >= 10} />
            <span className="k-small">de 0 a 10</span>
          </div>
        </Panel>

        <Panel title="Custo de vida" eyebrow="Por mês">
          <ul className="k-list">
            {LIFESTYLES.map((l) => <li key={l.key} className="k-list__item"><span>{l.name}</span><b>{l.cost} eb</b></li>)}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
