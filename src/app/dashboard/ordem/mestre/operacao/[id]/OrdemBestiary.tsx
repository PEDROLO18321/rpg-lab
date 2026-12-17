"use client";

import { useMemo, useState } from "react";
import { ListPlus, Search, Skull } from "lucide-react";
import { Badge, Button, Empty, Input, Panel, Select, Stat } from "@/components/kit";
import { BESTIARY, ORDEM_ALLIES, type Element, type OrdemCreature } from "@/lib/ordem/bestiary";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";
import { Fact, Fold } from "@/components/mesa/Fold";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { OrderAdd } from "@/components/mesa/OrderAdd";

// Fora do componente: a aleatoriedade roda em handlers de evento, não no render.
const rollD20 = () => Math.floor(Math.random() * 20) + 1;

const TONE: Record<Element, string> = { Sangue: "bad", Morte: "muted", Conhecimento: "gold", Energia: "magenta", Realidade: "good" };
const ELEMENTS = Object.keys(TONE) as Element[];
const PV_RANGES = [
  { id: "1-50", min: 0, max: 50 }, { id: "51-200", min: 51, max: 200 }, { id: "201-500", min: 201, max: 500 },
  { id: "501-1000", min: 501, max: 1000 }, { id: "1001+", min: 1001, max: Infinity },
];
const vdNum = (vd: string) => parseInt(vd.replace(/[^\d]/g, ""), 10) || 0;

export function OrdemBestiary({ api }: { api: OperacaoApi }) {
  const [q, setQ] = useState("");
  const [el, setEl] = useState<Element | "todos">("todos");
  const [pv, setPv] = useState("todos");
  const [openName, setOpenName] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [allies, setAllies] = useState(false);

  async function toOrder(c: OrdemCreature, value: string) {
    await api.addChild("combatants", {
      name: c.name, init: value !== "" ? Number(value) : c.agi + rollD20(), pv: c.pv, maxPv: c.pv,
      pe: null, maxPe: null, san: null, maxSan: null, rd: 0, isPlayer: false, conditions: [], order: api.campaign.combatants.length,
    });
    setAdding(null);
  }

  const shown = useMemo(() => {
    const term = q.toLowerCase();
    const range = PV_RANGES.find((r) => r.id === pv);
    return BESTIARY.filter((c) =>
      (!term || c.name.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)) &&
      (el === "todos" || c.element === el) && (!range || (c.pv >= range.min && c.pv <= range.max)))
      .sort((a, b) => vdNum(a.vd) - vdNum(b.vd));
  }, [q, el, pv]);

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Skull />} title="Bestiário" lead={`${shown.length} de ${BESTIARY.length} ameaças, da mais fraca à mais perigosa (VD, valor de desafio). Abra uma para ver a ficha e leve para a iniciativa.`} />

      <Panel pad="tight">
        <Fold open={allies} onToggle={() => setAllies((v) => !v)} title="Aliados" sub="Ajudantes dos agentes: dão um bônus e uma habilidade, mas não têm PV, PE nem turno próprio.">
          <div className="mesa-facts">
            {ORDEM_ALLIES.map((a) => (
              <Fact key={a.id} k={a.name}>
                <p className="k-small" style={{ fontStyle: "italic" }}>{a.concept}</p>
                <p><strong>Bônus:</strong> {a.bonus}</p>
                <p><strong>Habilidade:</strong> {a.ability}</p>
              </Fact>
            ))}
          </div>
        </Fold>
      </Panel>

      <div className="mesa-filters">
        <Input className="mesa-grow" type="search" aria-label="Buscar ameaça" placeholder="Buscar pelo nome ou descrição" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select aria-label="Filtrar por elemento" value={el} onChange={(e) => setEl(e.target.value as Element | "todos")}>
          <option value="todos">Todos os elementos</option>{ELEMENTS.map((t) => <option key={t}>{t}</option>)}
        </Select>
        <Select aria-label="Filtrar por PV" value={pv} onChange={(e) => setPv(e.target.value)}>
          <option value="todos">Todos os PV</option>{PV_RANGES.map((r) => <option key={r.id} value={r.id}>PV {r.id}</option>)}
        </Select>
      </div>

      {shown.length === 0 ? (
        <Empty icon={<Search />} title="Nenhuma ameaça encontrada">Tente outro nome ou limpe os filtros.</Empty>
      ) : (
        <div className="mesa-list">
          {shown.map((c) => (
            <div key={c.name}>
              <Fold open={openName === c.name} onToggle={() => setOpenName(openName === c.name ? null : c.name)}
                lead={<Skull size={18} aria-hidden className={`mesa-tone--${TONE[c.element]}`} style={{ color: "var(--tone)" }} />}
                title={c.name} sub={`${c.size} · ${c.element} · VD ${c.vd}`}
                meta={<><Badge>PV {c.pv}</Badge><Badge>DEF {c.defense}</Badge></>}
                actions={<Button size="sm" icon={<ListPlus />} aria-expanded={adding === c.name} aria-label={`Levar ${c.name} para a iniciativa`}
                  onClick={() => setAdding(adding === c.name ? null : c.name)}>Iniciativa</Button>}>
                <div className="mesa-stats">
                  {([["AGI", c.agi], ["FOR", c.forc], ["INT", c.int], ["PRE", c.pre], ["VIG", c.vig], ["PV", c.pv], ["DEF", c.defense]] as const).map(([k, v]) => <Stat key={k} label={k} value={v} />)}
                </div>
                <div className="mesa-facts">
                  <Fact k="Deslocamento">{c.displacement}</Fact>
                  <Fact k="Presença perturbadora" tone="bad"><strong>{c.sanLoss === "—" ? "Mundana (não abala a sanidade)" : `DT ${c.pp} · ${c.sanLoss} mental`}</strong></Fact>
                  {c.resistances !== "—" && <Fact k="Resistências e imunidades">{c.resistances}</Fact>}
                  {c.vulnerabilities !== "—" && <Fact k="Vulnerabilidades">{c.vulnerabilities}</Fact>}
                  <Fact k="Ações e ataques"><ul>{c.attacks.map((a, i) => <li key={i}>{a}</li>)}</ul></Fact>
                  {c.abilities && <Fact k="Habilidades especiais" tone="accent">{c.abilities}</Fact>}
                </div>
                <p className="k-text">{c.description}</p>
              </Fold>
              {adding === c.name && <OrderAdd label="Iniciativa" hint={`Vazio rola AGI ${c.agi} + d20`} placeholder="automático" onAdd={(v) => toOrder(c, v)} onCancel={() => setAdding(null)} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
