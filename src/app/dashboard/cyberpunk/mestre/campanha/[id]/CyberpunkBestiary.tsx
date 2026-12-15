"use client";

import { useId, useState } from "react";
import { Check, Search, Skull, Swords, UserPlus } from "lucide-react";
import { Badge, Button, Chip, Empty, Field, Input, Panel, Stat } from "@/components/kit";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import { BESTIARY, THREAT_LABEL, bestiaryToNpcDraft, type ThreatTier } from "@/lib/cyberpunk/bestiary";
import { STATS } from "@/lib/cyberpunk/data";
import { skillLabel } from "../../../[id]/sheetModel";
import { Fold, ToolHead } from "./mesa-parts";

// Fora do componente: a aleatoriedade roda em handlers, não no render.
function rollD10() { return Math.floor(Math.random() * 10) + 1; }

const TIER_TONE = { mook: "neutral", lieutenant: "accent", miniboss: "gold", boss: "bad" } as const;

export function CyberpunkBestiary({ api }: { api: CyberpunkApi }) {
  const uid = useId();
  const [tier, setTier] = useState<ThreatTier | "todos">("todos");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const list = BESTIARY.filter((b) => (tier === "todos" || b.tier === tier) && b.name.toLowerCase().includes(q.trim().toLowerCase()));

  async function addNpc(key: string) {
    const e = BESTIARY.find((b) => b.key === key);
    if (!e) return;
    await api.addChild("npcs", { ...bestiaryToNpcDraft(e), notes: [...e.gear, ...e.cyberware, ...(e.programs ?? [])].join(", ") });
    setDone(key);
    setTimeout(() => setDone(null), 2000);
  }

  async function addCombat(key: string) {
    const e = BESTIARY.find((b) => b.key === key);
    if (!e) return;
    await api.addChild("combatants", { name: e.name, initiative: e.stats.ref + rollD10(), hp: e.hp, maxHp: e.hp, spHead: e.spHead, spBody: e.spBody, isPlayer: false, conditions: [], order: api.campaign.combatants.length });
    setDone(key);
    setTimeout(() => setDone(null), 2000);
  }

  return (
    <div className="cpm-tool">
      <ToolHead
        icon={<Skull />}
        title="Bestiário"
        lead="Capangas, tenentes e chefes prontos. As perícias já vêm como atributo + nível: some 1d10 e pronto. As fichas oficiais estão no livro básico."
      />

      <Panel pad="tight">
        <div className="k-stack">
          <Field label="Buscar" htmlFor={`${uid}-q`}>
            <Input id={`${uid}-q`} type="search" value={q} placeholder="Nome da ameaça" onChange={(e) => setQ(e.target.value)} />
          </Field>
          <div className="k-row" role="group" aria-label="Nível de ameaça">
            {(["todos", "mook", "lieutenant", "miniboss", "boss"] as const).map((t) => (
              <Chip key={t} on={tier === t} onClick={() => setTier(t)}>{t === "todos" ? "Todas" : THREAT_LABEL[t]}</Chip>
            ))}
          </div>
        </div>
      </Panel>

      <p className="k-small" role="status">{list.length} de {BESTIARY.length} ameaças</p>

      {list.length === 0 ? (
        <Panel><Empty icon={<Search />} title="Nenhuma ameaça encontrada">Limpe a busca ou escolha “Todas” no nível de ameaça.</Empty></Panel>
      ) : (
        <div className="cpm-stack">
          {list.map((b) => (
            <Fold
              key={b.key}
              open={open === b.key}
              onToggle={() => setOpen(open === b.key ? null : b.key)}
              title={b.name}
              sub={`HP ${b.hp} · PA ${b.spHead}/${b.spBody}`}
              aside={<>
                {done === b.key && <Badge tone="good" icon={<Check />}>Adicionado</Badge>}
                <Badge tone={TIER_TONE[b.tier]}>{THREAT_LABEL[b.tier]}</Badge>
                <Button size="sm" icon={<Swords />} onClick={() => addCombat(b.key)}>Pôr em cena</Button>
              </>}
            >
              <div className="cpm-statrow">
                {STATS.filter((s) => s.key !== "luck").map((s) => (
                  <Stat key={s.key} label={s.short} value={b.stats[s.key as Exclude<typeof s.key, "luck">]} accent />
                ))}
              </div>
              <p className="k-text">Gravemente ferido abaixo de <strong>{b.seriousThreshold}</strong> · Salvaguarda <strong>{b.deathSave}</strong> · {b.armorName}{b.armorPenalty ? ` (${b.armorPenalty} REF/DES/MOV)` : ""}</p>
              <div className="cpm-block"><span className="cpm-label">Armas</span><p className="k-text">{b.weapons.map((w) => `${w.name} ${w.damage}${w.poor ? " (ruim)" : ""}`).join(" · ")}</p></div>
              {b.roleAbility && <p className="k-text"><strong>{b.roleAbility.name}:</strong> Grau {b.roleAbility.rank}</p>}
              <div className="cpm-block"><span className="cpm-label">Perícias</span><p className="k-text">{Object.entries(b.skillBases).map(([k, v]) => `${skillLabel(k)} ${v}`).join(" · ")}</p></div>
              {b.gear.length > 0 && <div className="cpm-block"><span className="cpm-label">Equipamento</span><p className="k-text">{b.gear.join(", ")}</p></div>}
              {b.cyberware.length > 0 && <div className="cpm-block"><span className="cpm-label">Ciberware</span><p className="k-text">{b.cyberware.join(", ")}</p></div>}
              {b.programs && <div className="cpm-block"><span className="cpm-label">Programas</span><p className="k-text">{b.programs.join(", ")}</p></div>}
              <div className="k-row">
                <Button icon={<UserPlus />} onClick={() => addNpc(b.key)}>Guardar como NPC</Button>
              </div>
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}
