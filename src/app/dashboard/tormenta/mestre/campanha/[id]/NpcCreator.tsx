"use client";

import { Drama } from "lucide-react";
import { between, joinText, pick, type CatalogEntry, type NpcConfig } from "@/components/npc/model";
import { NpcTab } from "@/components/npc/NpcTab";
import { AMMO, ARMORS, GEAR, WEAPONS, type GearCategory } from "@/lib/tormenta/items";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { ToolHead } from "../../mesa-ui";

const RACES = ["Humano", "Anão", "Dahllan", "Elfo", "Goblin", "Lefou", "Minotauro", "Qareen", "Golem", "Hynne", "Sereia/Tritão", "Sílfide"];
const ROLES = ["Aldeão", "Guarda Real", "Mercador", "Sacerdote de Khalmyr", "Taverneiro", "Ladrão", "Nobre", "Arcanista", "Guerreiro", "Ladino", "Ferreiro", "Camponês", "Curandeira", "Batedor", "Espião", "Cultista da Tormenta", "Mendigo", "Artesão", "Pescador", "Soldado do Reinado", "Cavaleiro", "Mensageiro", "Bardo", "Herói de Arton"];
const TRAITS = ["Fala demais sobre assuntos sem importância", "Sempre mantém a palavra, custe o que custar", "Desconfia de estranhos mas é leal aos amigos", "Busca aventura e emoção a todo custo", "É obcecado com ouro e riquezas", "Vive segundo um código de honra rígido", "Prefere agir sozinho e não confia em grupos", "É curioso sobre tudo que vê", "É gentil com os fracos e duro com os poderosos", "Guarda rancor por muito tempo"];
const APPEARANCES = ["Cicatriz no rosto, olhos castanhos", "Cabelos brancos apesar de jovem", "Veste roupas simples e surradas", "Usa um amuleto de algum deus de Arton", "Alto e robusto, barba desgrenhada", "Baixo e ágil, sempre sorrindo", "Roupas finas, ar de nobreza", "Olhos de cores diferentes", "Tatuagem de serpente no braço", "Sempre encapuzado"];
const NAMES = ["Broktar", "Ingram", "Fren", "Dok", "Artorius", "Kadeen", "Rhogar", "Gorack", "Reynard", "Golinda", "Lisandra", "Gwen", "Asha", "Niala", "Raven", "Salini", "Aivy", "Sima", "Leona", "Vallen"];

const RANDOM_ATTACKS = [
  { name: "Adaga", bonus: "+4", damage: "1d4+2", description: "Corpo a corpo ou arremesso, 9m/18m" },
  { name: "Espada Curta", bonus: "+4", damage: "1d6+2", description: "Corpo a corpo, alcance pessoal" },
  { name: "Clava", bonus: "+3", damage: "1d6+1", description: "Corpo a corpo, alcance pessoal" },
  { name: "Arco Curto", bonus: "+4", damage: "1d6+2", description: "À distância, 18m/36m" },
  { name: "Raio Arcano", bonus: "+5", damage: "1d10", description: "Mágico à distância, 9m" },
];

const WEAPON_TYPE = { simples: "Arma simples", marcial: "Arma marcial", exotica: "Arma exótica", fogo: "Arma de fogo" };
const GEAR_TYPE: Record<GearCategory, string> = {
  aventura: "Equipamento de aventura", ferramenta: "Ferramenta", vestuario: "Vestuário", esoterico: "Esotérico",
  alquimico: "Alquímico", alimentacao: "Alimentação", animal: "Animal", veiculo: "Veículo",
};

const CATALOG: CatalogEntry[] = [
  ...WEAPONS.map((w) => ({
    name: w.name, type: WEAPON_TYPE[w.category], detail: joinText(w.group, w.damageType),
    attack: {
      test: w.group.startsWith("Ataque à Distância") ? "Pontaria" : "Luta", damage: w.damage,
      description: joinText(w.damageType, `crítico ${w.critical}`, w.range && `alcance ${w.range.toLowerCase()}`, w.special),
    },
  })),
  ...ARMORS.map((a) => ({ name: a.name, type: a.category === "escudo" ? "Escudo" : "Armadura", detail: joinText(`Defesa +${a.defenseBonus}`, a.special) })),
  ...AMMO.map((a) => ({ name: a.name, type: "Munição", detail: "" })),
  ...GEAR.map((g) => ({ name: g.name, type: GEAR_TYPE[g.category], detail: g.description })),
];

export const TORMENTA_NPC: NpcConfig = {
  system: "tormenta",
  identity: [{ key: "race", label: "Raça", options: RACES }, { key: "role", label: "Papel", options: ROLES }],
  story: [{ key: "personality", label: "Personalidade", options: TRAITS }, { key: "description", label: "Aparência", options: APPEARANCES }],
  vitals: [{ key: "pv", label: "PV" }, { key: "defense", label: "Defesa" }],
  attrs: [
    { key: "forca", label: "FOR" }, { key: "des", label: "DES" }, { key: "con", label: "CON" },
    { key: "int", label: "INT" }, { key: "sab", label: "SAB" }, { key: "car", label: "CAR" },
  ],
  attrDetail: (v) => { const m = Math.floor((v - 10) / 2); return m >= 0 ? `+${m}` : `${m}`; },
  attackKey: "attacks",
  test: { key: "bonus", label: "Teste", placeholder: "Luta +4" },
  random: () => ({
    name: pick(NAMES), age: between(18, 70), race: pick(RACES), role: pick(ROLES), personality: pick(TRAITS), description: pick(APPEARANCES),
    pv: between(6, 36), defense: between(10, 18), attacks: [pick(RANDOM_ATTACKS)],
    forca: between(8, 16), des: between(8, 16), con: between(8, 16), int: between(8, 16), sab: between(8, 16), car: between(8, 16),
  }),
  initiative: () => between(1, 20),
  combatant: (n) => ({ pv: n.pv, maxPv: n.pv, pm: null, maxPm: null, defense: n.defense }),
  catalog: CATALOG,
};

export function NpcCreator({ api }: { api: TormentaApi }) {
  return (
    <div className="mz-tool">
      <ToolHead icon={<Drama />} title="Elenco de NPCs" lead="Crie figurantes e personagens do mestre, edite quando a história pedir e leve qualquer um direto para o combate." />
      <NpcTab api={api} config={TORMENTA_NPC} />
    </div>
  );
}
