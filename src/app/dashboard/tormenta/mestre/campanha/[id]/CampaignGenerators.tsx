"use client";

import { useState } from "react";
import { Dices, UserPlus, WandSparkles } from "lucide-react";
import { Button, Empty, Note, Panel } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { randomTormentaName } from "@/lib/tormenta/names";
import { ToolHead } from "../../mesa-ui";

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

const TRAITS = ["desconfiado", "tagarela", "ganancioso", "covarde", "honrado", "arrogante", "supersticioso", "leal ao Reinado", "vingativo", "devoto de um deus de Arton"];
const MOTIVES = ["proteger a família", "ouro e tibares", "vingança contra a Tormenta", "poder político no Reinado", "conhecimento arcano proibido", "fé devota a um dos Doze", "fama e glória", "sobreviver à Grande Guerra", "redenção", "amor perdido"];
const TAVERNS = ["A Barrica de Doherimm", "O Javali de Tauran", "A Espada e o Cetro", "A Lua de Wynna", "O Porto de Kallis", "A Adaga Enferrujada", "O Grifo de Arsenal", "A Roda do Destino"];
const HOOKS = ["Um nobre do Reinado contrata o grupo para recuperar uma relíquia roubada.", "Aldeões somem perto de uma fenda da Tormenta.", "Uma caravana de comércio foi atacada por goblins na estrada.", "Um culto a Nizarhut realiza rituais à meia-noite.", "Um mapa para um tesouro perdido de Valkaria aparece em circunstâncias suspeitas.", "Crianças têm o mesmo pesadelo profético sobre a Tormenta.", "Um morto-vivo é visto rondando um cemitério esquecido.", "Uma ponte essencial foi destruída — quem e por quê?"];
const COMPLICATIONS = ["A guarda real chega de surpresa.", "Um aliado trai o grupo.", "Uma armadilha arcana é acionada.", "A Tormenta avança sobre a região.", "Um item essencial se quebra.", "Reforços goblins chegam.", "Um inocente fica no fogo cruzado.", "O chão começa a ceder."];
const LOOT = ["Poção de cura (2d8+2 PV)", "10 T$ (tibares) em moedas", "Pergaminho de magia de 1º círculo", "Adaga +1", "Gema de Arton (50 T$)", "Chave enferrujada", "Mapa rasgado", "Anel sem encanto aparente", "Frasco de óleo", "Corda de seda (15 m)"];

interface Roll { label: string; value: string; }


export function CampaignGenerators({ api }: { api: TormentaApi }) {
  const [npc, setNpc] = useState<{ name: string; trait: string; motive: string } | null>(null);
  const [rolls, setRolls] = useState<Roll[]>([]);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  function genNpc() { setNpc({ name: randomTormentaName(), trait: rand(TRAITS), motive: rand(MOTIVES) }); }
  function push(label: string, value: string) { setRolls((r) => [{ label, value }, ...r].slice(0, 12)); }
  async function saveNpc() {
    if (!npc) return;
    await api.addChild("npcs", { name: npc.name, personality: npc.trait, notes: `Motivação: ${npc.motive}.`, attacks: [] });
    setSaveMsg("NPC guardado na aba NPCs."); setTimeout(() => setSaveMsg(null), 3000);
  }

  return (
    <div className="mz-tool">
      <ToolHead icon={<WandSparkles />} title="Geradores" lead="Improviso na ponta dos dedos: um rosto, um nome de taverna, um gancho ou uma complicação quando a cena empaca." />

      <div className="k-grid mz-gens">
        <Panel title="Figurante instantâneo" tone="glow">
          <div className="k-stack">
            {npc ? (
              <div className="mz-result">
                <p className="k-h2">{npc.name}</p>
                <p className="k-text"><b>Jeito:</b> {npc.trait}</p>
                <p className="k-text"><b>Quer:</b> {npc.motive}</p>
              </div>
            ) : (
              <p className="k-text">Sorteia nome, temperamento e desejo para um NPC que você precisa agora.</p>
            )}
            <div className="k-row">
              <Button variant="primary" icon={<Dices />} onClick={genNpc}>{npc ? "Sortear outro" : "Sortear NPC"}</Button>
              {npc && <Button icon={<UserPlus />} onClick={saveNpc}>Guardar nos NPCs</Button>}
            </div>
            {saveMsg && <Note tone="good">{saveMsg}</Note>}
          </div>
        </Panel>

        <Panel title="Tabelas rápidas">
          <div className="k-stack">
            <div className="k-row">
              <Button size="sm" onClick={() => push("Nome", randomTormentaName())}>Nome</Button>
              <Button size="sm" onClick={() => push("Taverna", rand(TAVERNS))}>Taverna</Button>
              <Button size="sm" onClick={() => push("Gancho", rand(HOOKS))}>Gancho</Button>
              <Button size="sm" onClick={() => push("Complicação", rand(COMPLICATIONS))}>Complicação</Button>
              <Button size="sm" onClick={() => push("Tesouro", rand(LOOT))}>Tesouro</Button>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Resultados" actions={rolls.length > 0 ? <Button size="sm" variant="ghost" onClick={() => setRolls([])}>Limpar</Button> : undefined}>
        {rolls.length === 0 ? (
          <Empty icon={<Dices />} title="Nada sorteado ainda">Use as tabelas rápidas e os últimos 12 resultados ficam aqui, do mais novo ao mais antigo.</Empty>
        ) : (
          <div className="k-list" aria-live="polite">
            {rolls.map((r, i) => (
              <div key={`${r.label}-${i}-${r.value}`} className="k-list__item mz-roll" data-fresh={i === 0 || undefined}>
                <span className="k-eyebrow">{r.label}</span>
                <span className="mz-roll__text">{r.value}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
