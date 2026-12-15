"use client";

import { useId, useState } from "react";
import { Minus, Plus, Timer, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Input, Panel, Segmented, Select } from "@/components/kit";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import type { CyberpunkClock } from "@/lib/cyberpunk/cyberpunkCampaignClient";
import { ToolHead } from "./mesa-parts";

type Kind = CyberpunkClock["kind"];
const KIND_LABEL: Record<Kind, string> = { ameaca: "Ameaça", missao: "Missão", neutro: "Neutro" };
const KIND_OPTIONS = (["ameaca", "missao", "neutro"] as const).map((k) => ({ id: k, label: KIND_LABEL[k] }));
const SEGMENT_OPTIONS = [4, 6, 8, 10, 12];

function ClockDial({ segments, filled }: { segments: number; filled: number }) {
  const size = 104, c = size / 2, r = size / 2 - 4;
  const slices = Array.from({ length: segments }, (_, i) => {
    const a0 = (i / segments) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / segments) * 2 * Math.PI - Math.PI / 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    return `M ${c} ${c} L ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`;
  });
  return (
    <svg className="cpm-dial" viewBox={`0 0 ${size} ${size}`} aria-hidden>
      {slices.map((d, i) => <path key={i} d={d} data-on={i < filled ? "" : undefined} />)}
      <circle cx={c} cy={c} r={r} />
    </svg>
  );
}

export function CampaignClocks({ api }: { api: CyberpunkApi }) {
  const clocks = api.campaign.clocks;
  const uid = useId();
  const [name, setName] = useState("");
  const [segments, setSegments] = useState(4);
  const [kind, setKind] = useState<Kind>("ameaca");

  async function add() { if (!name.trim()) return; await api.addChild("clocks", { name: name.trim(), segments, filled: 0, kind }); setName(""); }
  function tick(c: CyberpunkClock, delta: number) { api.editChild("clocks", c.id, { filled: Math.max(0, Math.min(c.segments, c.filled + delta)) }); }

  return (
    <div className="cpm-tool">
      <ToolHead
        icon={<Timer />}
        title="Relógios"
        lead="Um perigo que se aproxima ou um plano que avança, uma fatia por vez. Quando o relógio enche, algo acontece."
      />

      <Panel title="Novo relógio" tone="glow">
        <form className="k-stack" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <div className="cpm-form2">
            <Field label="O que está em andamento?" htmlFor={`${uid}-n`} className="cpm-wide">
              <Input id={`${uid}-n`} value={name} placeholder="Ex: A patrulha fecha o cerco" onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Fatias" htmlFor={`${uid}-s`}>
              <Select id={`${uid}-s`} value={segments} onChange={(e) => setSegments(Number(e.target.value))}>{SEGMENT_OPTIONS.map((s) => <option key={s} value={s}>{s} fatias</option>)}</Select>
            </Field>
            <div className="k-field">
              <span className="k-field__label">Natureza</span>
              <Segmented label="Natureza do relógio" options={KIND_OPTIONS} value={kind} onChange={setKind} />
            </div>
          </div>
          <div><Button type="submit" variant="primary" icon={<Plus />} disabled={!name.trim()}>Criar relógio</Button></div>
        </form>
      </Panel>

      {clocks.length === 0 ? (
        <Panel><Empty icon={<Timer />} title="Nenhum relógio correndo">Use relógios para ameaças que crescem, missões com prazo ou qualquer coisa que precise de contagem visível.</Empty></Panel>
      ) : (
        <div className="k-grid k-stagger" style={{ "--k-min": "210px" } as React.CSSProperties}>
          {clocks.map((c: CyberpunkClock, i) => {
            const done = c.filled >= c.segments;
            return (
              <Panel key={c.id} as="article" className="cpm-clock" pad="tight" style={{ "--i": Math.min(i, 8) } as React.CSSProperties}>
                <div className="cpm-clock__top">
                  <span className="cpm-clock__tone">{KIND_LABEL[c.kind]}</span>
                  <IconButton size="sm" label={`Apagar o relógio ${c.name}`} onClick={() => api.removeChild("clocks", c.id)}><Trash2 /></IconButton>
                </div>
                <ClockDial segments={c.segments} filled={c.filled} />
                <h3 className="k-h3">{c.name}</h3>
                <div className="cpm-clock__count" role="status">{c.filled} / {c.segments}</div>
                {done && <Badge tone="gold">Completo</Badge>}
                <div className="cpm-clock__steps">
                  <IconButton label={`Voltar uma fatia de ${c.name}`} disabled={c.filled <= 0} onClick={() => tick(c, -1)}><Minus /></IconButton>
                  <Button variant="primary" size="sm" icon={<Plus />} disabled={done} onClick={() => tick(c, 1)}>Avançar</Button>
                </div>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
