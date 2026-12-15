"use client";

import { useMemo, useState } from "react";
import { ListPlus, Search, Skull } from "lucide-react";
import { Badge, Button, Empty, Input, Select, Stat } from "@/components/kit";
import { BESTIARY, type CthulhuCreature } from "@/lib/cthulhu/bestiary";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";
import { Fact, Fold } from "@/components/mesa/Fold";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { OrderAdd } from "@/components/mesa/OrderAdd";

const TYPES = [...new Set(BESTIARY.map((c) => c.type))];
const HP_RANGES = [
  { id: "1-10", min: 0, max: 10 }, { id: "11-20", min: 11, max: 20 },
  { id: "21-50", min: 21, max: 50 }, { id: "51+", min: 51, max: Infinity },
];

function sanTone(san: string): "good" | "gold" | "bad" {
  const n = Number(san.match(/(\d+)/)?.[1]);
  return Number.isNaN(n) ? "good" : n >= 6 ? "bad" : n >= 3 ? "gold" : "good";
}

export function CthulhuBestiary({ api }: { api: CthulhuApi }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("todos");
  const [hp, setHp] = useState("todos");
  const [openName, setOpenName] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  async function toOrder(c: CthulhuCreature, value: string) {
    await api.addChild("combatants", {
      name: c.name, dex: value !== "" ? Number(value) : c.dex, hp: c.hp, maxHp: c.hp,
      san: null, maxSan: null, mp: null, maxMp: null, conditions: [], isPlayer: false, order: api.campaign.combatants.length,
    });
    setAdding(null);
  }

  const shown = useMemo(() => {
    const term = q.toLowerCase();
    const range = HP_RANGES.find((r) => r.id === hp);
    return BESTIARY.filter((c) =>
      (!term || c.name.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)) &&
      (type === "todos" || c.type === type) && (!range || (c.hp >= range.min && c.hp <= range.max)));
  }, [q, type, hp]);

  return (
    <div className="mesa-tool">
      <ToolHead title="Bestiário" lead={`${shown.length} de ${BESTIARY.length} criaturas. Abra uma para ver a ficha e leve direto para a iniciativa.`} />
      <div className="mesa-filters">
        <Input className="mesa-grow" type="search" aria-label="Buscar criatura" placeholder="Buscar pelo nome ou descrição" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select aria-label="Filtrar por tipo" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="todos">Todos os tipos</option>{TYPES.map((t) => <option key={t}>{t}</option>)}
        </Select>
        <Select aria-label="Filtrar por PV" value={hp} onChange={(e) => setHp(e.target.value)}>
          <option value="todos">Todos os PV</option>{HP_RANGES.map((r) => <option key={r.id} value={r.id}>PV {r.id}</option>)}
        </Select>
      </div>

      {shown.length === 0 ? (
        <Empty icon={<Search />} title="Nenhuma criatura encontrada">Tente outro nome ou limpe os filtros.</Empty>
      ) : (
        <div className="mesa-list">
          {shown.map((c) => (
            <div key={c.name}>
              <Fold open={openName === c.name} onToggle={() => setOpenName(openName === c.name ? null : c.name)}
                lead={<Skull size={18} aria-hidden className={`mesa-tone--${sanTone(c.san)}`} style={{ color: "var(--tone)" }} />}
                title={c.name} sub={`${c.type} · ${c.origin}`}
                meta={<><Badge>PV {c.hp}</Badge><Badge tone={sanTone(c.san)}>SAN {c.san}</Badge></>}
                actions={<Button size="sm" icon={<ListPlus />} aria-expanded={adding === c.name} aria-label={`Levar ${c.name} para a iniciativa`}
                  onClick={() => setAdding(adding === c.name ? null : c.name)}>Iniciativa</Button>}>
                <div className="mesa-stats">
                  {([["FOR", c.str], ["CON", c.con], ["TAM", c.siz], ["DES", c.dex], ["INT", c.int], ["POD", c.pow], ["PV", c.hp]] as const).map(([k, v]) => <Stat key={k} label={k} value={v} />)}
                </div>
                <div className="mesa-facts">
                  <Fact k="Movimento">{c.mov}</Fact>
                  <Fact k="Perda de Sanidade" tone="bad"><strong>{c.san}</strong></Fact>
                  <Fact k="Ataques">{c.attacks}</Fact>
                  {c.special && <Fact k="Habilidades especiais" tone="accent">{c.special}</Fact>}
                </div>
                <p className="k-text">{c.description}</p>
              </Fold>
              {adding === c.name && <OrderAdd label="DES na ordem" hint={`Vazio usa ${c.dex}`} placeholder={String(c.dex)} onAdd={(v) => toOrder(c, v)} onCancel={() => setAdding(null)} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
