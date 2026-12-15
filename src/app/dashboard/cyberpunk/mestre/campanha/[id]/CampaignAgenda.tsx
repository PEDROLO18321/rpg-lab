"use client";

import { useId, useState } from "react";
import { CalendarDays, CalendarX, Save } from "lucide-react";
import { Badge, Button, Field, Input, Panel } from "@/components/kit";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import { ToolHead } from "./mesa-parts";

// O campo datetime-local trabalha na hora local; o servidor guarda ISO em UTC.
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const fmt = (d: Date) => d.toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" });

export function CampaignAgenda({ api }: { api: CyberpunkApi }) {
  const dateId = useId();
  const [value, setValue] = useState(toLocalInput(api.campaign.nextSessionAt));

  function save() { api.patch({ nextSessionAt: value ? new Date(value).toISOString() : null }); }
  function clear() { setValue(""); api.patch({ nextSessionAt: null }); }

  const next = api.campaign.nextSessionAt ? new Date(api.campaign.nextSessionAt) : null;
  const dated = api.campaign.sessions.filter((s) => s.sessionDate);

  return (
    <div className="cpm-tool">
      <ToolHead icon={<CalendarDays />} title="Agenda" lead="Marque o próximo encontro da mesa. A data aparece no topo da mesa e na lista de mesas." />

      <Panel title="Próxima sessão" tone="glow">
        <div className="k-stack">
          {next ? <Badge tone="gold" icon={<CalendarDays />}>{fmt(next)}</Badge> : <p className="k-text">Nenhuma data marcada.</p>}
          <Field label="Dia e hora" htmlFor={dateId}>
            <Input id={dateId} type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} />
          </Field>
          <div className="k-row">
            <Button variant="primary" icon={<Save />} onClick={save}>Marcar sessão</Button>
            {next && <Button variant="ghost" icon={<CalendarX />} onClick={clear}>Desmarcar</Button>}
          </div>
        </div>
      </Panel>

      {dated.length > 0 && (
        <Panel title="Sessões com data no diário">
          <div className="k-list">
            {dated.map((s) => (
              <div key={s.id} className="k-list__item"><span>Sessão {s.number}{s.name ? ` · ${s.name}` : ""}</span><span className="k-small">{s.sessionDate}</span></div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
