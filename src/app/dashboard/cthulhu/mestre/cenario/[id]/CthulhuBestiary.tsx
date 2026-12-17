"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ListPlus, Search, Skull } from "lucide-react";
import { Button, Empty, Field, Input, Note, Select } from "@/components/kit";
import { BESTIARY, type CthulhuCreature } from "@/lib/cthulhu/bestiary";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";
import { Fact, Fold } from "@/components/mesa/Fold";
import { ToolHead } from "@/components/mesa/MesaFrame";

const TYPES = [...new Set(BESTIARY.map((c) => c.type))];

export function CthulhuBestiary({ api }: { api: CthulhuApi }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("todos");
  const [openName, setOpenName] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  async function toOrder(e: FormEvent<HTMLFormElement>, c: CthulhuCreature) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const num = (k: string) => (form.get(k) ? Number(form.get(k)) : null);
    const hp = num("hp");
    await api.addChild("combatants", {
      name: c.name, dex: num("dex") ?? 50, hp, maxHp: hp,
      san: null, maxSan: null, mp: null, maxMp: null, conditions: [], isPlayer: false, order: api.campaign.combatants.length,
    });
    setAdding(null);
  }

  const shown = useMemo(() => {
    const term = q.toLowerCase();
    return BESTIARY.filter((c) =>
      (!term || c.name.toLowerCase().includes(term) || c.description.toLowerCase().includes(term)) &&
      (type === "todos" || c.type === type));
  }, [q, type]);

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Skull />} title="Ameaças" lead={`${shown.length} de ${BESTIARY.length} ideias de ameaça, com sinais e um jeito de usar cada uma.`} />
      <Note>As fichas não trazem números. Use os do seu livro ou crie os seus ao levar a criatura para a iniciativa.</Note>
      <div className="mesa-filters">
        <Input className="mesa-grow" type="search" aria-label="Buscar criatura" placeholder="Buscar pelo nome ou descrição" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select aria-label="Filtrar por tipo" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="todos">Todos os tipos</option>{TYPES.map((t) => <option key={t}>{t}</option>)}
        </Select>
      </div>

      {shown.length === 0 ? (
        <Empty icon={<Search />} title="Nenhuma criatura encontrada">Tente outro nome ou limpe os filtros.</Empty>
      ) : (
        <div className="mesa-list">
          {shown.map((c) => (
            <div key={c.name}>
              <Fold open={openName === c.name} onToggle={() => setOpenName(openName === c.name ? null : c.name)}
                lead={<Skull size={18} aria-hidden />} title={c.name} sub={`${c.type} · ${c.origin}`}
                actions={<Button size="sm" icon={<ListPlus />} aria-expanded={adding === c.name} aria-label={`Levar ${c.name} para a iniciativa`}
                  onClick={() => setAdding(adding === c.name ? null : c.name)}>Iniciativa</Button>}>
                <p className="k-text">{c.description}</p>
                <div className="mesa-facts">
                  <Fact k="Sinais">{c.signs}</Fact>
                  <Fact k="Na mesa" tone="accent">{c.use}</Fact>
                </div>
              </Fold>
              {adding === c.name && (
                <form className="mesa-order-add" onSubmit={(e) => toOrder(e, c)}>
                  <Field label="DES" htmlFor="best-dex" hint="Vazio usa 50"><Input id="best-dex" name="dex" numeric type="number" autoFocus placeholder="50" /></Field>
                  <Field label="PV" htmlFor="best-hp" hint="Opcional"><Input id="best-hp" name="hp" numeric type="number" min={1} /></Field>
                  <Button type="submit" variant="primary">Pôr na iniciativa</Button>
                  <Button variant="ghost" onClick={() => setAdding(null)}>Cancelar</Button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
