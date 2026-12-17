"use client";

import { useState } from "react";
import { Clock3, Minus, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Input, Panel, Segmented, Select } from "@/components/kit";
import { ToolHead } from "./MesaFrame";
import type { ClockKind, ClockLite, Mutations } from "./api";

type ClocksApi = Mutations<"clocks"> & { campaign: { clocks: ClockLite[] } };

const TONE: Record<ClockKind, string> = { ameaca: "bad", missao: "good", neutro: "cyan" };
const SEGMENTS = [4, 6, 8, 10, 12];

function Dial({ segments, filled }: { segments: number; filled: number }) {
  const size = 96, c = size / 2, r = c - 4;
  return (
    <svg className="mesa-clock__dial" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${filled} de ${segments} preenchidos`}>
      {Array.from({ length: segments }, (_, i) => {
        const a0 = (i / segments) * 2 * Math.PI - Math.PI / 2;
        const a1 = ((i + 1) / segments) * 2 * Math.PI - Math.PI / 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const d = `M ${c} ${c} L ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`;
        return <path key={i} d={d} data-on={i < filled} />;
      })}
      <circle cx={c} cy={c} r={r} />
    </svg>
  );
}

/** Relógios de tensão: ameaças que avançam, investigações que se completam. */
export function Clocks({ api, labels, lead, namePlaceholder }: {
  api: ClocksApi; labels: Record<ClockKind, string>; lead: string; namePlaceholder: string;
}) {
  const clocks = api.campaign.clocks;
  const [name, setName] = useState("");
  const [segments, setSegments] = useState(4);
  const [kind, setKind] = useState<ClockKind>("ameaca");

  async function add() {
    if (!name.trim()) return;
    await api.addChild("clocks", { name: name.trim(), segments, filled: 0, kind });
    setName("");
  }
  const tick = (c: ClockLite, delta: number) =>
    api.editChild("clocks", c.id, { filled: Math.max(0, Math.min(c.segments, c.filled + delta)) });

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Clock3 />} title="Relógios" lead={lead} />

      <Panel title="Novo relógio" pad="normal">
        <form className="k-row" style={{ alignItems: "flex-end" }} onSubmit={(e) => { e.preventDefault(); add(); }}>
          <Field label="O que está em andamento?" htmlFor="rel-nome" className="mesa-grow">
            <Input id="rel-nome" value={name} placeholder={namePlaceholder} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Etapas" htmlFor="rel-seg">
            <Select id="rel-seg" value={segments} onChange={(e) => setSegments(Number(e.target.value))}>
              {SEGMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Segmented<ClockKind> label="Tipo de relógio" value={kind} onChange={setKind}
            options={(["ameaca", "missao", "neutro"] as const).map((k) => ({ id: k, label: labels[k] }))} />
          <Button type="submit" variant="primary" icon={<Plus />} disabled={!name.trim()}>Criar relógio</Button>
        </form>
      </Panel>

      {clocks.length === 0 ? (
        <Empty icon={<Clock3 />} title="Nenhum relógio correndo">
          Crie um relógio para qualquer coisa que avança aos poucos: um ritual, uma perseguição, uma investigação.
        </Empty>
      ) : (
        <div className="k-grid k-stagger" style={{ "--k-min": "210px" } as React.CSSProperties}>
          {clocks.map((c, i) => {
            const done = c.filled >= c.segments;
            return (
              <div key={c.id} className={`mesa-clock mesa-tone--${TONE[c.kind]}`} data-done={done} style={{ "--i": i } as React.CSSProperties}>
                <div className="mesa-clock__top">
                  <Badge tone={c.kind === "ameaca" ? "bad" : c.kind === "missao" ? "good" : "neutral"}>{labels[c.kind]}</Badge>
                  <IconButton size="sm" label={`Excluir o relógio ${c.name}`} onClick={() => api.removeChild("clocks", c.id)}><Trash2 /></IconButton>
                </div>
                <Dial segments={c.segments} filled={c.filled} />
                <p className="mesa-clock__name">{c.name}</p>
                <p className="k-num" aria-live="polite">{c.filled}/{c.segments}{done ? " · completo" : ""}</p>
                <div className="mesa-clock__ctl">
                  <IconButton label={`Tirar uma etapa de ${c.name}`} onClick={() => tick(c, -1)} disabled={c.filled <= 0}><Minus /></IconButton>
                  <IconButton label={`Avançar uma etapa de ${c.name}`} onClick={() => tick(c, 1)} disabled={done}><Plus /></IconButton>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
