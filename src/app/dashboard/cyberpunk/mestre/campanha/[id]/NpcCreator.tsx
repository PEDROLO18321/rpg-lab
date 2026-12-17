"use client";

import { UserRound } from "lucide-react";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { between, joinText, pick, num, type CatalogEntry, type NpcConfig } from "@/components/npc/model";
import { NpcTab } from "@/components/npc/NpcTab";
import { ARMORS } from "@/lib/cyberpunk/armor";
import { THREAT_LABEL } from "@/lib/cyberpunk/bestiary";
import { CYBERWARE, CYBER_CATEGORY_LABEL } from "@/lib/cyberpunk/cyberware";
import type { Threat } from "@/lib/cyberpunk/cyberpunkCampaignClient";
import { ROLES, SKILLS, STATS } from "@/lib/cyberpunk/data";
import { ALL_GEAR, DRUGS } from "@/lib/cyberpunk/gear";
import { randomCyberpunkName } from "@/lib/cyberpunk/names";
import { rollInitiative } from "@/lib/cyberpunk/rules";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import { WEAPONS } from "@/lib/cyberpunk/weapons";

const ROLE_NAMES = ROLES.map((r) => r.name);
const TRAITS = ["Fala pouco e observa tudo", "Deve dinheiro a gente perigosa", "Leal a quem paga em dia", "Coleciona histórias de rua", "Desconfia de qualquer corporação", "Ri na hora errada", "Só aceita trabalho com plano de fuga", "Sonha em sair de Night City"];
const APPEARANCES = ["Olhos cromados e jaqueta surrada", "Terno caro com manchas de óleo", "Tatuagens que brilham no escuro", "Cabelo neon e coturnos gastos", "Braço cibernético à mostra", "Capuz baixo e máscara de filtro"];
const RANDOM_WEAPONS = WEAPONS.filter((w) => w.group === "melee" || w.group === "ranged");
const WEAPON_TYPE = { melee: "Arma corpo a corpo", ranged: "Arma à distância", exotic: "Arma exótica", blackChrome: "Arma Black Chrome" };

const CATALOG: CatalogEntry[] = [
  ...WEAPONS.map((w) => {
    const skill = SKILLS.find((s) => s.key === w.skill)?.name ?? "";
    return { name: w.name, type: WEAPON_TYPE[w.group], detail: skill, attack: { test: skill, damage: w.damage, description: joinText(`CDT ${w.rof}`, w.notes) } };
  }),
  ...ARMORS.map((a) => ({ name: a.name, type: "Armadura", detail: joinText(`PA ${a.sp}`, a.notes) })),
  ...CYBERWARE.map((c) => ({ name: c.name, type: CYBER_CATEGORY_LABEL[c.category], detail: c.desc })),
  ...ALL_GEAR.map((g) => ({ name: g.name, type: "Equipamento e munição", detail: g.desc })),
  ...DRUGS.map((d) => ({ name: d.name, type: "Droga", detail: d.primary })),
];

const CONFIG: NpcConfig = {
  system: "cyberpunk",
  identity: [{ key: "role", label: "Papel", options: ROLE_NAMES }, { key: "threat", label: "Ameaça", choices: THREAT_LABEL }],
  story: [{ key: "trait", label: "Personalidade", options: TRAITS }, { key: "appearance", label: "Aparência", options: APPEARANCES }],
  vitals: [{ key: "hp", label: "HP" }, { key: "spHead", label: "PA cabeça" }, { key: "spBody", label: "PA corpo" }],
  attrs: STATS.map((s) => ({ key: s.key, label: s.short })),
  attackKey: "weapons",
  test: { key: "skill", label: "Perícia", placeholder: "Pistola" },
  badge: (n) => THREAT_LABEL[n.threat as Threat],
  // Os valores de um capanga comum, prontos para ajustar.
  defaults: {
    threat: "mook", hp: 20, spHead: 7, spBody: 7,
    int: 5, ref: 5, dex: 5, tech: 4, cool: 5, will: 5, luck: 0, move: 5, body: 5, emp: 4,
  },
  random: () => ({
    name: randomCyberpunkName(), age: between(18, 60), role: pick(ROLE_NAMES), trait: pick(TRAITS), appearance: pick(APPEARANCES),
    hp: between(20, 35), ...Object.fromEntries(STATS.filter((s) => s.key !== "luck").map((s) => [s.key, between(3, 7)])),
    weapons: [pick(RANDOM_WEAPONS)].map((w) => ({ name: w.name, damage: w.damage })),
  }),
  // PA é obrigatória no banco; HP máximo acompanha o HP da ficha.
  derived: (n) => ({ hpMax: n.hp, spHead: num(n.spHead) ?? 0, spBody: num(n.spBody) ?? 0 }),
  initiative: (n) => rollInitiative(num(n.ref) ?? 0),
  combatant: (n) => ({ hp: num(n.hp) ?? num(n.hpMax) ?? 0, maxHp: num(n.hpMax) ?? num(n.hp) ?? 0, spHead: n.spHead, spBody: n.spBody }),
  catalog: CATALOG,
};

export function NpcCreator({ api }: { api: CyberpunkApi }) {
  return (
    <div className="mesa-tool">
      <ToolHead icon={<UserRound />} title="Elenco de NPCs" lead="Crie figurantes e personagens do mestre, edite quando a história pedir e leve qualquer um direto para o combate." />
      <NpcTab api={api} config={CONFIG} />
    </div>
  );
}
