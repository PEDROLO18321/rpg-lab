"use client";

import { useState } from "react";
import { CalendarCheck, CalendarDays, CalendarX2 } from "lucide-react";
import { Button, Field, Input, Panel } from "@/components/kit";
import { ToolHead } from "./MesaFrame";
import { sessionLabel, type SessionLite } from "./api";

// <input type="datetime-local"> espera a hora local sem fuso; o servidor guarda ISO.
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/** Dia e hora da próxima sessão, mais as datas já registradas. */
export function Agenda({ api, lead }: {
  api: { campaign: { nextSessionAt: string | null; sessions: SessionLite[] }; patch: (d: { nextSessionAt: string | null }) => Promise<void> };
  lead: string;
}) {
  const [value, setValue] = useState(toLocalInput(api.campaign.nextSessionAt));
  const next = api.campaign.nextSessionAt ? new Date(api.campaign.nextSessionAt) : null;
  const dated = api.campaign.sessions.filter((s) => s.sessionDate);

  return (
    <div className="mesa-tool">
      <ToolHead icon={<CalendarDays />} title="Agenda" lead={lead} />

      <Panel tone="glow" eyebrow="Próxima sessão" title={next ? next.toLocaleString("pt-BR", { weekday: "long", day: "2-digit", month: "long", hour: "2-digit", minute: "2-digit" }) : "Ainda sem data marcada"}>
        <form className="k-row" style={{ alignItems: "flex-end" }} onSubmit={(e) => { e.preventDefault(); api.patch({ nextSessionAt: value ? new Date(value).toISOString() : null }); }}>
          <Field label="Dia e hora" htmlFor="agenda-data" className="mesa-grow">
            <Input id="agenda-data" type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} />
          </Field>
          <Button type="submit" variant="primary" icon={<CalendarCheck />} disabled={!value}>Marcar data</Button>
          {api.campaign.nextSessionAt && (
            <Button variant="ghost" icon={<CalendarX2 />} onClick={() => { setValue(""); api.patch({ nextSessionAt: null }); }}>Desmarcar</Button>
          )}
        </form>
      </Panel>

      {dated.length > 0 && (
        <Panel title="Sessões com data">
          <ul className="k-list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {dated.map((s) => (
              <li key={s.id} className="k-list__item"><span>{sessionLabel(s)}</span><span className="k-small">{s.sessionDate}</span></li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
