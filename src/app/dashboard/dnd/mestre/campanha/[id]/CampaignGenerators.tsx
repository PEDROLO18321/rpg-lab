"use client";

import { useId, useState } from "react";
import { Dices, UserPlus, WandSparkles } from "lucide-react";
import { Button, Empty, Field, Note, Panel, Select } from "@/components/kit";
import type { DndApi } from "@/lib/dnd/useDndCampaign";
import { MAGIC_ITEMS, hasRarity } from "@/lib/dnd/magicItems";
import { ToolHead } from "../../mesa-ui";

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

const FIRST = ["Aldric", "Brennan", "Caelum", "Dorian", "Isolde", "Jorin", "Kira", "Lena", "Mira", "Orin", "Petra", "Soren", "Vera", "Wren", "Zara", "Elara", "Lyra", "Maren"];
const LAST = ["Pé-de-Ferro", "Corvonegro", "da Colina", "Mãolesta", "Punho-de-Pedra", "Sussurro", "Lobocinza", "do Vale", "Chama-Brilhante", "Sombria"];
const TRAITS = ["desconfiado", "tagarela", "ganancioso", "covarde", "honrado", "arrogante", "supersticioso", "leal", "vingativo", "bondoso"];
const MOTIVES = ["proteger a família", "ouro e riquezas", "vingança", "poder político", "conhecimento proibido", "fé devota", "fama e glória", "sobreviver", "redenção", "amor perdido"];
const TAVERNS = ["O Dragão Adormecido", "A Caneca Rachada", "O Javali Dourado", "A Lua Prateada", "O Porto Seguro", "A Espada Enferrujada", "O Grifo Vermelho", "A Roda do Destino"];
const HOOKS = ["Um nobre contrata o grupo para recuperar um item roubado.", "Aldeões somem perto de ruínas antigas.", "Uma caravana foi atacada na estrada.", "Um culto realiza rituais à meia-noite.", "Um mapa do tesouro aparece em circunstâncias suspeitas.", "Crianças têm o mesmo pesadelo profético.", "Um morto-vivo é visto rondando o cemitério.", "Uma ponte essencial foi destruída — quem e por quê?"];
const COMPLICATIONS = ["A guarda chega de surpresa.", "Um aliado trai o grupo.", "Uma armadilha é acionada.", "O clima muda drasticamente.", "Um item essencial quebra.", "Reforços inimigos chegam.", "Um inocente fica no fogo cruzado.", "O chão começa a ceder."];
const LOOT = ["Poção de cura (2d4+2)", "10 po em moedas", "Pergaminho de magia de 1º nível", "Adaga +1", "Gema (50 po)", "Chave enferrujada", "Mapa rasgado", "Anel sem encanto aparente", "Frasco de óleo", "Corda de seda (15 m)"];

interface Roll { label: string; value: string; }

// Tesouro: "mundano" tira da lista acima; as raridades sorteiam do catálogo
// de itens mágicos do SRD (itens de raridade variável entram nas suas).
const LOOT_RARITIES = ["mundano", "comum", "incomum", "raro", "muito raro", "lendário"] as const;
type LootRarity = (typeof LOOT_RARITIES)[number];
function drawLoot(r: LootRarity): string {
  if (r === "mundano") return rand(LOOT);
  const m = rand(MAGIC_ITEMS.filter((it) => hasRarity(it, r)));
  return `${m.name} (${m.category.toLowerCase()}, ${r})`;
}

export function CampaignGenerators({ api }: { api: DndApi }) {
  const [npc, setNpc] = useState<{ name: string; trait: string; motive: string } | null>(null);
  const [rolls, setRolls] = useState<Roll[]>([]);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [lootRarity, setLootRarity] = useState<LootRarity>("incomum");
  const rarityId = useId();

  function genNpc() { setNpc({ name: `${rand(FIRST)} ${rand(LAST)}`, trait: rand(TRAITS), motive: rand(MOTIVES) }); }
  function push(label: string, value: string) { setRolls((r) => [{ label, value }, ...r].slice(0, 12)); }
  async function saveNpc() {
    if (!npc) return;
    await api.addChild("npcs", { name: npc.name, trait: npc.trait, notes: `Motivação: ${npc.motive}.`, attacks: [] });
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
              <Button size="sm" onClick={() => push("Nome", `${rand(FIRST)} ${rand(LAST)}`)}>Nome</Button>
              <Button size="sm" onClick={() => push("Taverna", rand(TAVERNS))}>Taverna</Button>
              <Button size="sm" onClick={() => push("Gancho", rand(HOOKS))}>Gancho</Button>
              <Button size="sm" onClick={() => push("Complicação", rand(COMPLICATIONS))}>Complicação</Button>
              <Button size="sm" onClick={() => push("Tesouro", drawLoot(lootRarity))}>Tesouro</Button>
            </div>
            <Field label="Raridade do tesouro" htmlFor={rarityId}>
              <Select id={rarityId} value={lootRarity} onChange={(e) => setLootRarity(e.target.value as LootRarity)}>
                {LOOT_RARITIES.map((r) => <option key={r} value={r}>{r === "mundano" ? "Mundano" : r}</option>)}
              </Select>
            </Field>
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
