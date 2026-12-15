"use client";

import { useId, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Badge, Button, Field, Input, Panel } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { ToolHead } from "../../mesa-ui";

// O servidor guarda ISO em UTC; o campo datetime-local quer a hora do relógio de quem está vendo.
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso); const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function CampaignAgenda({ api }: { api: TormentaApi }) {
  const [value, setValue] = useState(toLocalInput(api.campaign.nextSessionAt));
  const dateId = useId();

  function save() { api.patch({ nextSessionAt: value ? new Date(value).toISOString() : null }); }
  function clear() { setValue(""); api.patch({ nextSessionAt: null }); }

  const next = api.campaign.nextSessionAt ? new Date(api.campaign.nextSessionAt) : null;
  const dated = api.campaign.sessions.filter((s) => s.sessionDate);

  return (
    <div className="mz-tool">
      <ToolHead icon={<CalendarDays />} title="Agenda" lead="Marque quando a mesa volta a se reunir e consulte as datas das sessões já registradas." />

      <div className="k-split mz-split-sm">
        <Panel title="Próxima sessão" tone="glow">
          <form className="k-stack" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <Field label="Dia e hora" htmlFor={dateId}>
              <Input id={dateId} type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} />
            </Field>
            <div className="k-row">
              <Button type="submit" variant="primary">Marcar sessão</Button>
              {api.campaign.nextSessionAt && <Button variant="ghost" onClick={clear}>Desmarcar</Button>}
            </div>
          </form>
        </Panel>

        <Panel title="Em breve">
          {next ? (
            <div className="k-stack">
              <p className="k-h2 k-hl">{next.toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}</p>
              <p className="k-num mz-clock-time">{next.toLocaleString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p>
            </div>
          ) : (
            <p className="k-text">Nenhuma sessão marcada. Escolha um dia e uma hora ao lado.</p>
          )}
        </Panel>
      </div>

      {dated.length > 0 && (
        <Panel title="Sessões com data">
          <div className="k-list">
            {dated.map((s) => (
              <div key={s.id} className="k-list__item">
                <span>Sessão {s.number}{s.name ? ` · ${s.name}` : ""}</span>
                <Badge>{s.sessionDate}</Badge>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
