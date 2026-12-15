"use client";

import { useState } from "react";
import { Dices, RotateCcw, Sparkles, UserPlus } from "lucide-react";
import { Button, Chip, Empty, IconButton, Note, Panel } from "@/components/kit";
import type { StarWarsApi } from "@/lib/starwars/useStarWarsCampaign";
import { SPECIES } from "@/lib/starwars/species";
import { PLANETS } from "@/lib/starwars/planets";
import { CLASSES } from "@/lib/starwars/classes";
import { ToolHead } from "./mesa-parts";

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

const SPECIES_NAMES = SPECIES.map((s) => s.name);
const PLANET_NAMES = PLANETS.map((p) => p.name);
const CLASS_NAMES = CLASSES.map((c) => c.name);

const FIRST = ["Kael", "Rook", "Dax", "Bren", "Kira", "Vash", "Tarn", "Nova", "Riel", "Orin", "Sable", "Zeth", "Mira", "Jaxen", "Talyn", "Corin", "Ashka", "Doven", "Yssa", "Praxis"];
const LAST = ["Sarn", "Veyne", "Kestrel", "Ordo", "Nightsong", "Vantris", "Ohara", "Drex", "Illarion", "Wex", "Calrissian", "Farro", "Brakka", "Sunder", "Miraj", "Toth"];
const TRAITS = ["Fala demais sobre assuntos sem importância", "Sempre mantém a palavra, custe o que custar", "Desconfia de estranhos mas é leal aos aliados", "Busca aventura e emoção a todo custo", "É obcecado com créditos e riquezas", "Vive segundo um código de honra rígido", "Prefere agir sozinho e não confia em grupos", "É curioso sobre tudo que vê", "É gentil com os fracos e duro com os poderosos", "Guarda rancor por muito tempo", "Nunca tira o capuz ou máscara perto de estranhos", "Trata droides como se fossem gente"];
const MOTIVES = ["proteger sua tripulação", "créditos e riqueza", "vingança contra o Império", "poder e influência na galáxia", "conhecimento proibido da Força", "fé na Força", "fama entre contrabandistas", "sobreviver mais um dia", "redenção por um passado sombrio", "encontrar um ente querido perdido"];
const CANTINAS = ["A Lua de Nar Shaddaa", "O Beco do Contrabandista", "Cantina do Outer Rim", "O Poço de Jabba", "Posto Avançado da Orla", "A Estação Perdida", "O Salão dos Piratas", "Refúgio do Hutt"];
const HOOKS = ["Um contrabandista pede ajuda pra despistar patrulhas Imperiais.", "Uma nave desconhecida caiu em órbita e ninguém sabe o que carrega.", "Um Hutt oferece recompensa alta demais pra ser honesta.", "Rebeldes locais somem após uma reunião secreta.", "Um droide antigo carrega uma mensagem incompleta.", "Uma facção pede escolta através de território disputado.", "Um planeta inteiro perdeu contato com a HoloRede.", "Um ex-membro do grupo reaparece do outro lado da guerra."];
const COMPLICATIONS = ["Uma patrulha Imperial chega de surpresa.", "Um aliado se revela informante.", "O motor da nave falha no pior momento.", "Uma tempestade de areia corta toda visibilidade.", "Um sistema essencial da nave é sabotado.", "Reforços inimigos saem do hiperespaço.", "Um civil fica preso no fogo cruzado.", "O comunicador é interceptado pelo inimigo."];
const LOOT = ["Créditos imperiais (2d6 x100)", "Carregador de energia extra", "Datapad com coordenadas cifradas", "Peça rara de nave (mercado negro)", "Kit médico de campo", "Sabre de luz desativado, de origem desconhecida", "Mapa de rota de contrabando", "Chip de identificação falsificado", "Cristal kyber sem lapidar", "Holograma com mensagem incompleta"];

interface Roll { label: string; value: string; }
interface StepNpc { name?: string; species?: string; planet?: string; classe?: string; trait?: string; motive?: string; }

const STEPS: { key: keyof StepNpc; label: string; roll: () => string }[] = [
  { key: "name", label: "Nome", roll: () => `${rand(FIRST)} ${rand(LAST)}` },
  { key: "species", label: "Espécie", roll: () => rand(SPECIES_NAMES) },
  { key: "planet", label: "Planeta natal", roll: () => rand(PLANET_NAMES) },
  { key: "classe", label: "Classe ou papel", roll: () => rand(CLASS_NAMES) },
  { key: "trait", label: "Jeito", roll: () => rand(TRAITS) },
  { key: "motive", label: "Motivação", roll: () => rand(MOTIVES) },
];

const TABLES: { label: string; roll: () => string }[] = [
  { label: "Nome", roll: () => `${rand(FIRST)} ${rand(LAST)}` },
  { label: "Espécie", roll: () => rand(SPECIES_NAMES) },
  { label: "Planeta", roll: () => rand(PLANET_NAMES) },
  { label: "Cantina", roll: () => rand(CANTINAS) },
  { label: "Gancho", roll: () => rand(HOOKS) },
  { label: "Complicação", roll: () => rand(COMPLICATIONS) },
  { label: "Espólio", roll: () => rand(LOOT) },
];

export function CampaignGenerators({ api }: { api: StarWarsApi }) {
  const [npc, setNpc] = useState<StepNpc>({});
  const [rolls, setRolls] = useState<Roll[]>([]);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  function rollStep(key: keyof StepNpc) {
    const step = STEPS.find((s) => s.key === key)!;
    setNpc((n) => ({ ...n, [key]: step.roll() }));
  }
  function rollAll() { setNpc(Object.fromEntries(STEPS.map((s) => [s.key, s.roll()]))); }
  function resetNpc() { setNpc({}); }
  function push(label: string, value: string) { setRolls((r) => [{ label, value }, ...r].slice(0, 12)); }
  async function saveNpc() {
    if (!npc.name?.trim()) return;
    await api.addChild("npcs", {
      name: npc.name,
      species: npc.species ?? "",
      role: npc.classe ?? "",
      description: npc.planet ? `Natural de ${npc.planet}.` : "",
      personality: npc.trait ?? "",
      notes: npc.motive ? `Motivação: ${npc.motive}.` : "",
      attacks: [],
    });
    setSaveMsg("NPC guardado na aba NPCs.");
    setTimeout(() => setSaveMsg(null), 3000);
    setNpc({});
  }

  const hasAny = STEPS.some((s) => !!npc[s.key]);

  return (
    <div className="swm-tool">
      <ToolHead icon={<Sparkles />} title="Geradores" lead="Improviso na ponta dos dedos: monte um NPC aos poucos ou sorteie um gancho, uma complicação, um local." />

      <div className="k-grid" style={{ "--k-min": "340px" } as React.CSSProperties}>
        <Panel title="NPC em etapas" eyebrow="Sorteie, troque, guarde" tone="glow">
          <div className="k-stack">
            <div className="swm-stack">
              {STEPS.map((s) => (
                <div key={s.key} className="swm-step">
                  <span className="swm-step__k">{s.label}</span>
                  <span className="swm-step__v" data-empty={npc[s.key] ? undefined : ""}>{npc[s.key] ?? "ainda não sorteado"}</span>
                  <IconButton size="sm" label={`${npc[s.key] ? "Sortear de novo" : "Sortear"}: ${s.label}`} onClick={() => rollStep(s.key)}><Dices /></IconButton>
                </div>
              ))}
            </div>
            <div className="k-row">
              <Button variant="primary" icon={<UserPlus />} disabled={!npc.name?.trim()} onClick={saveNpc}>Guardar como NPC</Button>
              <Button icon={<Dices />} onClick={rollAll}>Sortear tudo</Button>
              {hasAny && <Button variant="ghost" icon={<RotateCcw />} onClick={resetNpc}>Limpar</Button>}
            </div>
            {saveMsg && <Note tone="good">{saveMsg}</Note>}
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
              <ul className="swm-log" aria-live="polite">
                {rolls.map((r, i) => (
                  <li key={`${rolls.length - i}-${r.label}`}><span className="swm-log__k">{r.label}</span><span className="swm-log__v">{r.value}</span></li>
                ))}
              </ul>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
