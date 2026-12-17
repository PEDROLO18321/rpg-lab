"use client";

import { useId, useMemo, useState } from "react";
import { Coins, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, IconButton, Input, Panel, Stat } from "@/components/kit";
import { PATENTES, patenteForPP } from "@/lib/ordem/data";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";
import { ToolHead } from "@/components/mesa/MesaFrame";

export function OrdemEconomy({ api }: { api: OperacaoApi }) {
  const rewards = api.campaign.rewards;
  const players = api.campaign.combatants.filter((c) => c.isPlayer);
  const [agent, setAgent] = useState("");
  const [prestige, setPrestige] = useState("");
  const [reason, setReason] = useState("");
  const listId = useId();

  const totals = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of rewards) map.set(r.agentName || "—", (map.get(r.agentName || "—") ?? 0) + r.prestige);
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [rewards]);

  const n = Number(prestige);
  const valid = agent.trim() !== "" && Number.isFinite(n) && n !== 0;
  async function add() {
    if (!valid) return;
    await api.addChild("rewards", { agentName: agent.trim(), prestige: n, reason: reason.trim() });
    setPrestige(""); setReason("");
  }

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Coins />} title="Prestígio" lead="Os pontos de prestígio (PP) definem a patente e o limite de crédito de cada agente na Ordem. Conceda por boas missões; tire por mau comportamento." />

      {totals.length > 0 && (
        <div className="k-grid k-stagger" style={{ "--k-min": "200px" } as React.CSSProperties}>
          {totals.map(([name, pp], i) => {
            const pat = patenteForPP(pp);
            return (
              <div key={name} style={{ "--i": i } as React.CSSProperties}>
                <Stat label={name} value={`${pp} PP`} accent sub={<><Badge tone="accent">{pat.name}</Badge> <Badge tone="good">Crédito {pat.credit}</Badge></>} />
              </div>
            );
          })}
        </div>
      )}

      <Panel title="Registrar pontos" eyebrow="Concessão ou perda">
        <form className="mesa-cols" onSubmit={(e) => { e.preventDefault(); add(); }}>
          <Field label="Agente" htmlFor="pp-agente">
            <Input id="pp-agente" list={players.length ? listId : undefined} value={agent} placeholder="Nome do agente" onChange={(e) => setAgent(e.target.value)} />
            <datalist id={listId}>{players.map((p) => <option key={p.id} value={p.name} />)}</datalist>
          </Field>
          <Field label="Pontos" htmlFor="pp-pontos" hint="Use negativo para tirar">
            <Input id="pp-pontos" numeric type="number" value={prestige} placeholder="+10 ou -5" onChange={(e) => setPrestige(e.target.value)} />
          </Field>
          <Field label="Motivo" htmlFor="pp-motivo" className="mesa-span">
            <Input id="pp-motivo" value={reason} placeholder="Ex.: Missão concluída sem baixas" onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="mesa-span"><Button type="submit" variant="primary" icon={<Plus />} disabled={!valid}>Registrar pontos</Button></div>
        </form>
      </Panel>

      <Panel title={`Histórico (${rewards.length})`}>
        {rewards.length === 0 ? (
          <Empty icon={<Coins />} title="Nenhum ponto registrado">Quando um agente merecer (ou perder) prestígio, registre acima.</Empty>
        ) : (
          <ul className="k-list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {rewards.map((r) => (
              <li key={r.id} className="k-list__item">
                <span className="k-row" style={{ flexWrap: "nowrap" }}>
                  <strong className="k-num" style={{ color: r.prestige >= 0 ? "var(--green)" : "var(--danger)", minWidth: 48 }}>{r.prestige >= 0 ? "+" : ""}{r.prestige}</strong>
                  <span><span style={{ display: "block", fontWeight: 700 }}>{r.agentName}</span>{r.reason && <span className="k-small">{r.reason}</span>}</span>
                </span>
                <IconButton size="sm" label={`Excluir o lançamento de ${r.agentName}`} onClick={() => api.removeChild("rewards", r.id)}><Trash2 /></IconButton>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Patentes da Ordem">
        <ul className="k-list" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {PATENTES.map((p) => (
            <li key={p.id} className="k-list__item"><span><strong className="k-num">{p.minPP} PP</strong> · {p.name}</span><span className="k-small">Crédito {p.credit}</span></li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
