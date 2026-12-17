"use client";

import { UserRound } from "lucide-react";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { between, joinText, pick, num, type CatalogEntry, type NpcConfig } from "@/components/npc/model";
import { NpcTab } from "@/components/npc/NpcTab";
import { WEAPONS, WEAPON_CATEGORY_LABELS } from "@/lib/cthulhu/data";
import { GEAR } from "@/lib/cthulhu/gear";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

const OCCUPATIONS = ["Antiquário", "Artista", "Cientista", "Clérigo", "Criminoso", "Detetive", "Diplomata", "Escritor", "Estudante", "Fazendeiro", "Jornalista", "Médico", "Militar", "Músico", "Navegador", "Ocultista", "Pescador", "Policial", "Professor", "Trabalhador", "Cultista", "Agente Secreto"];
const PERSONALITIES = ["Cético e racional, rejeita o sobrenatural", "Curioso demais para o próprio bem", "Aterrorizado pelo que sabe", "Finge normalidade enquanto despedaça por dentro", "Fanático por um culto", "Calmo sob pressão, corajoso", "Nervoso e propenso a crises", "Pragmático", "Teme a escuridão desde criança", "Obsessivo com teoria sobre o Mythos"];
const NAMES = ["Herbert", "Agatha", "Randolph", "Mildred", "Edward", "Florence", "Charles", "Dorothea", "Walter", "Beatrice", "Howard", "Constance", "George", "Harriet", "Ibrahim", "Chen", "Akira", "Pierre", "Heinrich", "Nikolai"];
const DESCRIPTIONS = ["Olhos fundos e cansados, sempre nervoso", "Aparência comum que esconde segredos", "Roupas bem cuidadas, postura rígida", "Mãos sempre tremendo", "Cicatrizes inexplicáveis"];
const NO_TIES = "Nenhum (por enquanto)";
const TIES = [NO_TIES, "Encontrou algo que não deveria", "Membro de culto menor", "Sonhos recorrentes", "Possui tomo proibido"];
const GENDERS = ["Masculino", "Feminino", "Não-binário"];
const NATIONALITIES = ["Americano", "Britânico", "Francês", "Alemão", "Italiano", "Brasileiro"];
const RANDOM_ATTACKS = [
  { name: "Punho", skill: "Briga 50%", damage: "1d3+DB", description: "Corpo a corpo" },
  { name: "Faca", skill: "Briga 25%", damage: "1d4+2+DB", description: "Corpo a corpo ou arremesso" },
  { name: "Revólver .38", skill: "Armas de Fogo 40%", damage: "1d10", description: "Alcance 15m, 6 balas" },
  { name: "Rifle", skill: "Armas de Fogo 35%", damage: "2d6+4", description: "Alcance 90m" },
  { name: "Espingarda", skill: "Armas de Fogo 30%", damage: "4d6", description: "Alcance 10m" },
];

const CATALOG: CatalogEntry[] = [
  ...WEAPONS.map((w) => ({
    name: w.name, type: WEAPON_CATEGORY_LABELS[w.category], detail: w.skillName,
    attack: {
      test: w.skillName, damage: `${w.damage}${w.addDB ? "+DB" : w.halfDB ? "+½DB" : ""}`,
      description: joinText(`alcance ${w.range}`, `${w.attacks} por rodada`, w.ammo && `${w.ammo} tiros`),
    },
  })),
  ...GEAR,
];

const CONFIG: NpcConfig = {
  system: "cthulhu",
  identity: [
    { key: "occupation", label: "Ocupação", options: OCCUPATIONS },
    { key: "nationality", label: "Nacionalidade", options: NATIONALITIES },
    { key: "gender", label: "Gênero", options: GENDERS },
  ],
  story: [
    { key: "personality", label: "Personalidade", options: PERSONALITIES },
    { key: "description", label: "Aparência", options: DESCRIPTIONS },
    { key: "mythosTies", label: "Ligação com o Mythos", options: TIES },
  ],
  vitals: [{ key: "hp", label: "PV" }, { key: "san", label: "SAN" }],
  attrs: [
    { key: "str", label: "FOR" }, { key: "con", label: "CON" }, { key: "siz", label: "TAM" }, { key: "dex", label: "DES" },
    { key: "int", label: "INT" }, { key: "pow", label: "POD" }, { key: "app", label: "APA" }, { key: "edu", label: "EDU" },
  ],
  attackKey: "attacks",
  test: { key: "skill", label: "Perícia e %", placeholder: "Briga 50%" },
  badge: (n) => n.mythosTies && n.mythosTies !== NO_TIES ? "Mythos" : null,
  random: () => {
    const con = between(30, 80), siz = between(40, 80), pow = between(30, 80);
    return {
      name: pick(NAMES), age: between(20, 65), occupation: pick(OCCUPATIONS), nationality: pick(NATIONALITIES), gender: pick(GENDERS),
      personality: pick(PERSONALITIES), description: pick(DESCRIPTIONS), mythosTies: pick(TIES),
      con, siz, pow, str: between(30, 80), dex: between(30, 80), int: between(50, 90), app: between(30, 80), edu: between(40, 90),
      hp: Math.floor((con + siz) / 10), san: pow, attacks: [pick(RANDOM_ATTACKS)],
    };
  },
  initiative: (n) => num(n.dex) ?? 50,
  combatant: (n) => ({ hp: n.hp, maxHp: n.hp, san: n.san, maxSan: n.san, mp: null, maxMp: null }),
  catalog: CATALOG,
};

export function CthulhuNpcCreator({ api }: { api: CthulhuApi }) {
  return (
    <div className="mesa-tool">
      <ToolHead icon={<UserRound />} title="Elenco de NPCs" lead="Crie figurantes e personagens do mestre, edite quando a história pedir e leve qualquer um direto para o combate." />
      <NpcTab api={api} config={CONFIG} />
    </div>
  );
}
