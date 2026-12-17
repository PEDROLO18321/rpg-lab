"use client";

import { UserRound } from "lucide-react";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { between, joinText, pick, num, type CatalogEntry, type NpcConfig } from "@/components/npc/model";
import { NpcTab } from "@/components/npc/NpcTab";
import { AMMO, DAMAGE_TYPE_LABEL, GENERAL_GROUP_LABEL, GENERAL_ITEMS, PROTECTIONS, WEAPONS } from "@/lib/ordem/items";
import { randomOrdemName } from "@/lib/ordem/names";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

const ROLES = [
  "Civil", "Policial", "Médico", "Jornalista", "Professor", "Estudante", "Empresário",
  "Segurança", "Político", "Cientista", "Religioso", "Criminoso", "Detetive", "Militar",
  "Cultista", "Membro de Seita", "Agente da Ordo Realitas", "Ocultista", "Sobrevivente",
];
const AFFILIATIONS = [
  "Civil sem ligação", "Ordo Realitas", "Culto do Outro Lado", "Seita do Sangue",
  "Devoto da Morte", "Buscador de Conhecimento", "Vítima do Paranormal", "Testemunha",
  "Informante", "Cético hostil",
];
const PERSONALITIES = [
  "Desconfiado e fechado, esconde o que sabe", "Curioso demais para o próprio bem",
  "Aterrorizado pelo que viu mas não esquece", "Finge normalidade enquanto se despedaça por dentro",
  "Fanático por uma entidade do Outro Lado", "Calmo sob pressão, corajoso",
  "Nervoso e propenso a surtos", "Pragmático, faz o necessário",
  "Obcecado por uma teoria sobre o Paranormal", "Manipulador, busca poder",
];
const DESCRIPTIONS = ["Aparência comum, fácil de esquecer", "Olhar cansado e desconfiado", "Bem vestido, postura rígida", "Mãos trêmulas, sempre nervoso", "Cicatrizes inexplicáveis"];
const NO_TIES = "Nenhuma (por enquanto)";
const TIES = [NO_TIES, "Testemunhou algo que não devia", "Membro de culto menor", "Pesadelos recorrentes", "Possui item paranormal"];
const GENDERS = ["Masculino", "Feminino", "Não-binário"];
const RANDOM_ATTACKS = [
  { name: "Soco", test: "Luta", damage: "1d3+FOR", description: "Corpo a corpo" },
  { name: "Faca", test: "Luta", damage: "1d6+FOR", description: "Corpo a corpo, leve" },
  { name: "Pistola", test: "Pontaria", damage: "2d6", description: "À distância, alcance médio" },
  { name: "Submetralhadora", test: "Pontaria", damage: "3d6", description: "À distância, automática" },
  { name: "Cassetete", test: "Luta", damage: "1d6+FOR", description: "Corpo a corpo, contundente" },
  { name: "Espingarda", test: "Pontaria", damage: "4d6", description: "À distância, curta" },
];

const WEAPON_TYPE = { corpo: "Arma corpo a corpo", arremesso: "Arma de arremesso", disparo: "Arma de disparo", fogo: "Arma de fogo" };

const CATALOG: CatalogEntry[] = [
  ...WEAPONS.map((w) => ({
    name: w.name, type: WEAPON_TYPE[w.kind], detail: DAMAGE_TYPE_LABEL[w.type],
    attack: {
      test: w.kind === "corpo" ? "Luta" : "Pontaria", damage: w.damage,
      description: joinText(DAMAGE_TYPE_LABEL[w.type], `crítico ${w.crit}`, w.range && `alcance ${w.range.toLowerCase()}`, w.tags?.join(", ")),
    },
  })),
  ...PROTECTIONS.map((p) => ({ name: p.name, type: "Proteção", detail: joinText(`Defesa +${p.defense}`, p.note) })),
  ...AMMO.map((a) => ({ name: a.name, type: "Munição", detail: `Dura ${a.duration}` })),
  ...GENERAL_ITEMS.map((g) => ({ name: g.name, type: GENERAL_GROUP_LABEL[g.group], detail: g.desc })),
];

const CONFIG: NpcConfig = {
  system: "ordem",
  identity: [
    { key: "role", label: "Ocupação", options: ROLES },
    { key: "affiliation", label: "Afiliação", options: AFFILIATIONS },
    { key: "gender", label: "Gênero", options: GENDERS },
  ],
  story: [
    { key: "personality", label: "Personalidade", options: PERSONALITIES },
    { key: "description", label: "Aparência", options: DESCRIPTIONS },
    { key: "paranormalTies", label: "Ligação com o Paranormal", options: TIES },
  ],
  vitals: [{ key: "pv", label: "PV" }, { key: "pe", label: "PE" }, { key: "san", label: "SAN" }, { key: "defense", label: "Defesa" }],
  attrs: [
    { key: "agi", label: "AGI" }, { key: "forca", label: "FOR" }, { key: "int", label: "INT" },
    { key: "pre", label: "PRE" }, { key: "vig", label: "VIG" },
  ],
  attackKey: "attacks",
  test: { key: "test", label: "Teste", placeholder: "Pontaria" },
  badge: (n) => n.paranormalTies && n.paranormalTies !== NO_TIES ? "Paranormal" : null,
  random: () => {
    const agi = between(1, 3), vig = between(1, 3);
    return {
      name: randomOrdemName(), age: between(18, 65), role: pick(ROLES), affiliation: pick(AFFILIATIONS), gender: pick(GENDERS),
      personality: pick(PERSONALITIES), description: pick(DESCRIPTIONS), paranormalTies: pick(TIES),
      agi, vig, forca: between(1, 3), int: between(1, 3), pre: between(1, 3),
      pv: 10 + vig * 5 + between(0, 5), pe: between(2, 6), san: between(10, 20), defense: 10 + agi, attacks: [pick(RANDOM_ATTACKS)],
    };
  },
  initiative: (n) => (num(n.agi) ?? 1) + between(1, 20),
  combatant: (n) => ({ pv: n.pv, maxPv: n.pv, pe: n.pe, maxPe: n.pe, san: n.san, maxSan: n.san, rd: 0 }),
  catalog: CATALOG,
};

export function OrdemNpcCreator({ api }: { api: OperacaoApi }) {
  return (
    <div className="mesa-tool">
      <ToolHead icon={<UserRound />} title="Elenco de NPCs" lead="Crie figurantes e personagens do mestre, edite quando a história pedir e leve qualquer um direto para o combate." />
      <NpcTab api={api} config={CONFIG} />
    </div>
  );
}
