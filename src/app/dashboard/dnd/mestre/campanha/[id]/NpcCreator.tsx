"use client";

import { Drama } from "lucide-react";
import { between, joinText, pick, type CatalogEntry, type NpcConfig } from "@/components/npc/model";
import { NpcTab } from "@/components/npc/NpcTab";
import { ALL_PHB_ITEMS, ARMORS, WEAPONS } from "@/lib/dnd/items";
import type { DndApi } from "@/lib/dnd/useDndCampaign";
import { ToolHead } from "../../mesa-ui";

const RACES = ["Humano", "Elfo", "Anão", "Halfling", "Gnomo", "Meio-Elfo", "Meio-Orc", "Tiefling", "Draconato", "Orc", "Goblin"];
const ROLES = ["Aldeão", "Guarda da Cidade", "Mercador", "Sacerdote", "Taberneiro", "Ladrão", "Nobre", "Mago", "Guerreiro", "Ladino", "Ferreiro", "Fazendeiro", "Curandeiro", "Explorador", "Espião", "Cultista", "Mendigo", "Artesão", "Pescador", "Soldado", "Cavaleiro", "Mensageiro", "Bardo", "Herói"];
const ALIGNMENTS = ["Leal e Bom", "Neutro e Bom", "Caótico e Bom", "Leal e Neutro", "Neutro", "Caótico e Neutro", "Leal e Mau", "Neutro e Mau", "Caótico e Mau"];
const TRAITS = ["Fala demais sobre assuntos sem importância", "Sempre mantém a palavra, custe o que custar", "Desconfia de estranhos mas é leal aos amigos", "Busca aventura e emoção a todo custo", "É obcecado com ouro e riquezas", "Vive segundo um código de honra rígido", "Prefere agir sozinho e não confia em grupos", "É curioso sobre tudo que vê", "É gentil com os fracos e duro com os poderosos", "Guarda rancor por muito tempo"];
const APPEARANCES = ["Cicatriz no rosto, olhos castanhos", "Cabelos brancos apesar de jovem", "Veste roupas simples e surradas", "Usa um amuleto misterioso", "Alto e robusto, barba desgrenhada", "Baixo e ágil, sempre sorrindo", "Roupas finas, ar de nobreza", "Olhos de cores diferentes", "Tatuagem de serpente no braço", "Sempre de capuz"];
const NAMES = ["Aldric", "Brennan", "Caelum", "Dorian", "Ewen", "Fionn", "Gareth", "Isolde", "Jorin", "Kira", "Lena", "Mira", "Nora", "Orin", "Petra", "Rhian", "Soren", "Tava", "Vera", "Wren", "Zara", "Elara", "Lyra", "Maren"];

const RANDOM_ATTACKS = [
  { name: "Adaga", bonus: "+4", damage: "1d4+2", description: "Corpo a corpo ou arremesso, 1,5/6 m" },
  { name: "Espada Curta", bonus: "+4", damage: "1d6+2", description: "Corpo a corpo, 1,5 m" },
  { name: "Clava", bonus: "+3", damage: "1d6+1", description: "Corpo a corpo, 1,5 m" },
  { name: "Arco Curto", bonus: "+4", damage: "1d6+2", description: "À distância, 24/96 m" },
  { name: "Raio de Fogo", bonus: "+5", damage: "1d10", description: "Mágico à distância, 36 m" },
];

const CATALOG: CatalogEntry[] = ALL_PHB_ITEMS.map((i) => {
  const w = WEAPONS.find((x) => x.name === i.name);
  const armor = ARMORS.find((x) => x.name === i.name);
  return {
    name: i.name, type: i.group, detail: joinText(w?.damageType, armor && `CA ${armor.baseAC}`, i.cost),
    attack: w && {
      test: "", damage: w.damage,
      description: joinText(w.damageType, w.range && `alcance ${w.range} m`, w.versatile && `${w.versatile} com as duas mãos`),
    },
  };
});

const CONFIG: NpcConfig = {
  system: "dnd",
  identity: [
    { key: "race", label: "Raça", options: RACES },
    { key: "role", label: "Papel", options: ROLES },
    { key: "alignment", label: "Alinhamento", options: ALIGNMENTS },
  ],
  story: [{ key: "trait", label: "Personalidade", options: TRAITS }, { key: "appearance", label: "Aparência", options: APPEARANCES }],
  vitals: [{ key: "hp", label: "PV" }, { key: "ac", label: "CA" }],
  attrs: [
    { key: "str", label: "FOR" }, { key: "dex", label: "DES" }, { key: "con", label: "CON" },
    { key: "int", label: "INT" }, { key: "wis", label: "SAB" }, { key: "cha", label: "CAR" },
  ],
  attrDetail: (v) => { const m = Math.floor((v - 10) / 2); return m >= 0 ? `+${m}` : `${m}`; },
  attackKey: "attacks",
  test: { key: "bonus", label: "Bônus", placeholder: "+4" },
  random: () => ({
    name: pick(NAMES), age: between(18, 70), race: pick(RACES), role: pick(ROLES), alignment: pick(ALIGNMENTS), trait: pick(TRAITS), appearance: pick(APPEARANCES),
    hp: between(6, 36), ac: between(10, 18), attacks: [pick(RANDOM_ATTACKS)],
    str: between(8, 16), dex: between(8, 16), con: between(8, 16), int: between(8, 16), wis: between(8, 16), cha: between(8, 16),
  }),
  initiative: () => between(1, 20),
  combatant: (n) => ({ hp: n.hp, maxHp: n.hp, tempHp: 0, ac: n.ac, concentration: false }),
  catalog: CATALOG,
};

export function NpcCreator({ api }: { api: DndApi }) {
  return (
    <div className="mz-tool">
      <ToolHead icon={<Drama />} title="Elenco de NPCs" lead="Crie figurantes e personagens do mestre, edite quando a história pedir e leve qualquer um direto para o combate." />
      <NpcTab api={api} config={CONFIG} />
    </div>
  );
}
