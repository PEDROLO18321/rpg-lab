"use client";

import { useId, useState } from "react";
import { Hourglass, Minus, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Panel, Select } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import type { TormentaClock } from "@/lib/tormenta/tormentaCampaignClient";
import { TextField, ToolHead } from "../../mesa-ui";

type Kind = TormentaClock["kind"];

// A cor do relógio diz o clima da contagem: ameaça pesa, missão avança, o resto fica neutro.
const KIND_COLOR: Record<Kind, string> = { ameaca: "var(--danger)", missao: "var(--green)", neutro: "var(--cyan)" };
const KIND_LABEL: Record<Kind, string> = { ameaca: "Ameaça", missao: "Missão", neutro: "Neutro" };
const KIND_TONE: Record<Kind, "bad" | "good" | "neutral"> = { ameaca: "bad", missao: "good", neutro: "neutral" };
const SEGMENT_OPTIONS = [4, 6, 8, 10, 12];

function ClockDial({ segments, filled, color, size = 96 }: { segments: number; filled: number; color: string; size?: number }) {
  const cx = size / 2, cy = size / 2, r = size / 2 - 4;
  const slices = Array.from({ length: segments }, (_, i) => {
    const a0 = (i / segments) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / segments) * 2 * Math.PI - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return { d: `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`, on: i < filled };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${filled} de ${segments} segmentos preenchidos`}>
      {slices.map((s, i) => <path key={i} d={s.d} style={{ fill: s.on ? color : "transparent", fillOpacity: s.on ? 0.85 : 0 }} stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" />)}
      <circle cx={cx} cy={cy} r={r} fill="none" style={{ stroke: color }} strokeWidth="1.6" />
    </svg>
  );
}

export function CampaignClocks({ api }: { api: TormentaApi }) {
  const clocks = api.campaign.clocks;
  const [name, setName] = useState("");
  const [segments, setSegments] = useState(4);
  const [kind, setKind] = useState<Kind>("ameaca");
  const segId = useId();
  const kindId = useId();

  async function add() { if (!name.trim()) return; await api.addChild("clocks", { name: name.trim(), segments, filled: 0, kind }); setName(""); }
  function tick(c: TormentaClock, delta: number) { api.editChild("clocks", c.id, { filled: Math.max(0, Math.min(c.segments, c.filled + delta)) }); }

  return (
    <div className="mz-tool">
      <ToolHead icon={<Hourglass />} title="Relógios" lead="Contagens que avançam a cada decisão do grupo: uma ameaça chegando, um ritual, uma fuga." />

      <Panel title="Novo relógio" tone="glow">
        <form className="mz-inline" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <TextField className="mz-grow" label="Nome" value={name} onChange={setName} placeholder="Ex.: o exército cruza a fronteira" />
          <Field label="Segmentos" htmlFor={segId}>
            <Select id={segId} value={segments} onChange={(e) => setSegments(Number(e.target.value))}>
              {SEGMENT_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Field label="Natureza" htmlFor={kindId}>
            <Select id={kindId} value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
              {(["ameaca", "missao", "neutro"] as const).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
            </Select>
          </Field>
          <Button type="submit" variant="primary" icon={<Plus />} disabled={!name.trim()}>Criar relógio</Button>
        </form>
      </Panel>

      {clocks.length === 0 ? (
        <Empty icon={<Hourglass />} title="Nenhum relógio correndo">Crie um relógio para deixar a pressão da história visível na mesa.</Empty>
      ) : (
        <div className="k-grid k-stagger mz-clocks">
          {clocks.map((c, i) => {
            const color = KIND_COLOR[c.kind];
            const done = c.filled >= c.segments;
            return (
              <Panel key={c.id} pad="tight" tone={done ? "glow" : "plain"} className="mz-clock" style={{ "--i": i } as React.CSSProperties}>
                <div className="k-row k-row--between">
                  <Badge tone={KIND_TONE[c.kind]}>{KIND_LABEL[c.kind]}</Badge>
                  <IconButton size="sm" label={`Excluir relógio ${c.name}`} onClick={() => api.removeChild("clocks", c.id)}><Trash2 /></IconButton>
                </div>
                <ClockDial segments={c.segments} filled={c.filled} color={color} />
                <p className="k-h3 mz-center">{c.name}</p>
                <p className="mz-tally k-num" style={{ color: done ? color : undefined }}>{c.filled}/{c.segments}{done ? " · estourou" : ""}</p>
                <div className="k-row">
                  <IconButton label={`Recuar ${c.name}`} disabled={c.filled <= 0} onClick={() => tick(c, -1)}><Minus /></IconButton>
                  <IconButton label={`Avançar ${c.name}`} disabled={done} onClick={() => tick(c, 1)}><Plus /></IconButton>
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
