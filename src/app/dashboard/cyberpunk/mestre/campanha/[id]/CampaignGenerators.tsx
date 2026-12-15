"use client";

import { useState } from "react";
import { Dices, RotateCcw, Sparkles, UserPlus } from "lucide-react";
import { Button, Chip, Empty, IconButton, Note, Panel } from "@/components/kit";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import { randomCyberpunkName, randomHandle } from "@/lib/cyberpunk/names";
import { ROLES } from "@/lib/cyberpunk/data";
import { PERSONALITIES, AFFECTATIONS, VALUES } from "@/lib/cyberpunk/lifepath";
import { ToolHead } from "./mesa-parts";

function rand<T>(arr: readonly T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

const HOOKS = ["Um fixer oferece muito dinheiro por um serviço que ninguém quer.", "Um netrunner amigo some no meio de uma invasão e deixa só um endereço.", "Uma gangue cobra pedágio no bairro onde o grupo precisa passar.", "Uma corporação quer recuperar um protótipo roubado, sem testemunhas.", "Um médico de rua pede escolta para entregar um lote de ciberware.", "Uma jornalista tem provas de um acobertamento e todo mundo quer silenciá-la."];
const COMPLICATIONS = ["A polícia corporativa chega antes do previsto.", "O contratante mentiu sobre o que está em jogo.", "Um aliado vende o grupo por uma oferta melhor.", "O local está cheio de câmeras e drones.", "O equipamento falha no pior momento.", "Uma gangue rival tem o mesmo alvo."];
const PLACES = ["Boate neon no Distrito de Entretenimento", "Galpão abandonado no porto", "Mercado noturno sob a megaestrutura", "Clínica clandestina", "Arranha-céu corporativo", "Posto nômade nos arredores", "Bar de netrunners sem sinal"];
const LOOT = ["Chip de dados criptografado", "500 eb em barras de crédito", "Pistola customizada", "Kit de primeiros socorros avançado", "Agente com contatos valiosos", "Cartão de acesso de segurança"];

interface StepNpc { name?: string; handle?: string; role?: string; trait?: string; motive?: string }

const STEPS: { key: keyof StepNpc; label: string; roll: () => string }[] = [
  { key: "name", label: "Nome", roll: randomCyberpunkName },
  { key: "handle", label: "Apelido", roll: randomHandle },
  { key: "role", label: "Papel", roll: () => rand(ROLES).name },
  { key: "trait", label: "Personalidade", roll: () => rand(PERSONALITIES) },
  { key: "motive", label: "Motivação", roll: () => rand(VALUES) },
];

const TABLES: { label: string; roll: () => string }[] = [
  { label: "Nome", roll: randomCyberpunkName },
  { label: "Apelido", roll: randomHandle },
  { label: "Gancho", roll: () => rand(HOOKS) },
  { label: "Complicação", roll: () => rand(COMPLICATIONS) },
  { label: "Local", roll: () => rand(PLACES) },
  { label: "Espólio", roll: () => rand(LOOT) },
];

export function CampaignGenerators({ api }: { api: CyberpunkApi }) {
  const [npc, setNpc] = useState<StepNpc>({});
  const [rolls, setRolls] = useState<{ label: string; value: string }[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function save() {
    if (!npc.name) return;
    await api.addChild("npcs", { name: npc.handle ? `${npc.name} "${npc.handle}"` : npc.name, role: npc.role ?? "", trait: npc.trait ?? "", appearance: rand(AFFECTATIONS), notes: npc.motive ? `Valoriza: ${npc.motive}.` : "" });
    setMsg("NPC guardado na aba NPCs.");
    setTimeout(() => setMsg(null), 3000);
    setNpc({});
  }

  const push = (label: string, value: string) => setRolls((r) => [{ label, value }, ...r].slice(0, 12));
  const hasAny = STEPS.some((s) => !!npc[s.key]);

  return (
    <div className="cpm-tool">
      <ToolHead icon={<Sparkles />} title="Geradores" lead="Improviso rápido: monte um NPC aos poucos ou sorteie gancho, complicação e local para a próxima cena." />

      <div className="k-grid" style={{ "--k-min": "340px" } as React.CSSProperties}>
        <Panel title="NPC em etapas" eyebrow="Sorteie, troque, guarde" tone="glow">
          <div className="k-stack">
            <div className="cpm-stack">
              {STEPS.map((s) => (
                <div key={s.key} className="cpm-step">
                  <span className="cpm-step__k">{s.label}</span>
                  <span className="cpm-step__v" data-empty={npc[s.key] ? undefined : ""}>{npc[s.key] ?? "ainda não sorteado"}</span>
                  <IconButton size="sm" label={`${npc[s.key] ? "Sortear de novo" : "Sortear"}: ${s.label}`} onClick={() => setNpc((n) => ({ ...n, [s.key]: s.roll() }))}><Dices /></IconButton>
                </div>
              ))}
            </div>
            <div className="k-row">
              <Button variant="primary" icon={<UserPlus />} disabled={!npc.name} onClick={save}>Guardar como NPC</Button>
              <Button icon={<Dices />} onClick={() => setNpc(Object.fromEntries(STEPS.map((s) => [s.key, s.roll()])))}>Sortear tudo</Button>
              {hasAny && <Button variant="ghost" icon={<RotateCcw />} onClick={() => setNpc({})}>Limpar</Button>}
            </div>
            {msg && <Note tone="good">{msg}</Note>}
          </div>
        </Panel>

        <Panel title="Tabelas rápidas" eyebrow="Um clique, um resultado" actions={rolls.length > 0 ? <Button size="sm" variant="ghost" onClick={() => setRolls([])}>Limpar lista</Button> : undefined}>
          <div className="k-stack">
            <div className="k-row" role="group" aria-label="Tabelas de sorteio">
              {TABLES.map((t) => <Chip key={t.label} on={false} onClick={() => push(t.label, t.roll())}>{t.label}</Chip>)}
            </div>
            {rolls.length === 0 ? (
              <Empty icon={<Dices />} title="Nada sorteado ainda">Escolha uma tabela acima. Os últimos 12 resultados ficam aqui, o mais novo no topo.</Empty>
            ) : (
              <ul className="cpm-log" aria-live="polite">
                {rolls.map((r, i) => (
                  <li key={`${rolls.length - i}-${r.label}`}><span className="cpm-log__k">{r.label}</span><span className="cpm-log__v">{r.value}</span></li>
                ))}
              </ul>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
