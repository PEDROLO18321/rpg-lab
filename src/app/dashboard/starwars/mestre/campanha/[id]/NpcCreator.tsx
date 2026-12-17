"use client";

import { UserRound } from "lucide-react";
import { ToolHead } from "@/components/mesa/MesaFrame";
import { between, joinText, pick, type CatalogEntry, type NpcConfig, type NpcSkill } from "@/components/npc/model";
import { NpcTab } from "@/components/npc/NpcTab";
import { CLASSES } from "@/lib/starwars/classes";
import { SKILL_GRADE_BONUS, SKILL_GRADE_LABEL, SKILL_GRADE_ORDER, type SkillGrade } from "@/lib/starwars/data";
import { FAMOUS_CHARACTERS, type FamousCharacter } from "@/lib/starwars/famous";
import { CATEGORY_LABEL, CATEGORY_ORDER, itemsByCategory } from "@/lib/starwars/items";
import { SKILLS, SKILL_BY_ID } from "@/lib/starwars/skills";
import { SPECIES } from "@/lib/starwars/species";
import type { StarWarsApi } from "@/lib/starwars/useStarWarsCampaign";

const SPECIES_NAMES = SPECIES.map((s) => s.name);
const ROLES = CLASSES.map((c) => c.name);
const TRAITS = ["Fala demais sobre assuntos sem importância", "Sempre mantém a palavra, custe o que custar", "Desconfia de estranhos mas é leal aos aliados", "Busca aventura e emoção a todo custo", "É obcecado com créditos e riquezas", "Vive segundo um código de honra rígido", "Prefere agir sozinho e não confia em grupos", "É curioso sobre tudo que vê", "É gentil com os fracos e duro com os poderosos", "Guarda rancor por muito tempo"];
const APPEARANCES = ["Cicatriz no rosto, olhar frio", "Cabelos brancos apesar de jovem", "Veste roupas simples e surradas", "Usa um amuleto de origem desconhecida", "Alto e robusto, postura marcial", "Baixo e ágil, sempre alerta", "Roupas finas, ar de autoridade", "Olhos de cores diferentes", "Tatuagem tribal no braço", "Sempre encapuzado"];
const NAMES = ["Broktar", "Ingram", "Fren", "Dok", "Artorius", "Kadeen", "Rhogar", "Gorack", "Reynard", "Golinda", "Lisandra", "Gwen", "Asha", "Niala", "Raven", "Salini", "Aivy", "Sima", "Leona", "Vallen"];

function randomSkills(): NpcSkill[] {
  const count = between(2, 4);
  const pool = [...SKILLS];
  const picked: NpcSkill[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = between(0, pool.length - 1);
    const [skill] = pool.splice(idx, 1);
    const grade = pick(SKILL_GRADE_ORDER.slice(0, 4)); // NPC aleatório não passa de Expert
    picked.push({ skillId: skill.id, value: SKILL_GRADE_BONUS[grade] });
  }
  return picked;
}

/** Perícias de personagens famosos são derivadas do papel/nível, não cadastradas uma a uma — mesmo padrão de regra-no-código usado no resto do sistema. */
function famousSkills(c: FamousCharacter): NpcSkill[] {
  const text = `${c.role} ${c.species}`.toLowerCase();
  const ids: string[] = [];
  if (c.sen >= 6) ids.push("dominio_forca");
  if (/jedi|sith|sabre|padawan|duelista|cavaleiro/.test(text)) ids.push("sabres_de_luz", "conhecimento_forca");
  if (/pilot|contrabandista|copiloto/.test(text)) ids.push("pilotagem_espacial");
  if (/caçador|assassin|mercenári|sicári/.test(text)) ids.push("pontaria", "furtividade");
  if (/diplomat|senad|rainha|líder|general|comandante|almirante|oficial/.test(text)) ids.push("diplomacia", "lideranca");
  if (/droide/.test(text)) ids.push("computacao", "mecanica");
  if (/engenh|mecân|técnic/.test(text)) ids.push("mecanica");
  if (/soldado|guerreir|clone/.test(text)) ids.push("atletismo");
  if (/sucateir|xerife|sobreviv/.test(text)) ids.push("sobrevivencia");
  if (/cientista/.test(text)) ids.push("ciencias");
  if (/espião|agente|espia/.test(text)) ids.push("investigacao");
  if (ids.length === 0) ids.push("percepcao", "intimidacao");
  const grade: SkillGrade = c.level >= 70 ? "mestre" : c.level >= 50 ? "veterano" : c.level >= 35 ? "expert" : c.level >= 20 ? "treinado" : "iniciante";
  const unique = Array.from(new Set(ids)).slice(0, 4);
  return unique.map((skillId) => ({ skillId, value: SKILL_GRADE_BONUS[grade] }));
}

const RANDOM_ATTACKS = [
  { name: "Vibrolâmina", bonus: "+4", damage: "1d6+2", description: "Corpo a corpo, alcance pessoal" },
  { name: "Blaster de Mão", bonus: "+4", damage: "2d6", description: "À distância, curto alcance" },
  { name: "Rifle Blaster", bonus: "+5", damage: "3d6", description: "À distância, longo alcance" },
  { name: "Sabre de Luz", bonus: "+5", damage: "2d8", description: "Corpo a corpo, ignora armadura comum" },
  { name: "Golpe da Força", bonus: "+5", damage: "1d10", description: "À distância curta, empurra o alvo" },
];

const CATALOG: CatalogEntry[] = CATEGORY_ORDER.flatMap(itemsByCategory).map((i) => ({
  name: i.name, type: CATEGORY_LABEL[i.category], detail: joinText(i.defenseBonus && `Defesa +${i.defenseBonus}`, i.description),
  attack: i.damage ? {
    test: (i.skill && SKILL_BY_ID[i.skill]?.name) || "", damage: i.damage, description: joinText(i.damageType, i.range, i.special),
  } : undefined,
}));

const FAMOUS = [...FAMOUS_CHARACTERS].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({
  name: c.name, type: c.source, detail: joinText(c.role, `Nível ${c.level}`, c.species),
  npc: () => ({
    name: c.name, species: c.species, role: `${c.role} (Nível ${c.level})`, description: c.description, personality: c.personality,
    notes: `Fonte: ${c.source}.`, pv: c.pv, agi: c.agi, int: c.int, forca: c.forca, vig: c.vig, pre: c.pre, sen: c.sen, skills: famousSkills(c),
  }),
}));

const CONFIG: NpcConfig = {
  system: "starwars",
  identity: [{ key: "species", label: "Espécie", options: SPECIES_NAMES }, { key: "role", label: "Papel ou classe", options: ROLES }],
  story: [{ key: "personality", label: "Personalidade", options: TRAITS }, { key: "description", label: "Aparência", options: APPEARANCES }],
  vitals: [{ key: "pv", label: "PV" }],
  attrs: [
    { key: "agi", label: "AGI" }, { key: "int", label: "INT" }, { key: "forca", label: "FOR" },
    { key: "vig", label: "VIG" }, { key: "pre", label: "PRE" }, { key: "sen", label: "SEN" },
  ],
  attackKey: "attacks",
  test: { key: "bonus", label: "Teste", placeholder: "Pontaria +4" },
  random: () => ({
    name: pick(NAMES), age: between(18, 70), species: pick(SPECIES_NAMES), role: pick(ROLES), personality: pick(TRAITS), description: pick(APPEARANCES),
    pv: between(6, 36), attacks: [pick(RANDOM_ATTACKS)], skills: randomSkills(),
    agi: between(1, 4), int: between(1, 4), forca: between(1, 4), vig: between(1, 4), pre: between(1, 4), sen: between(1, 4),
  }),
  initiative: () => between(1, 20),
  combatant: (n) => ({ pv: n.pv, maxPv: n.pv, pe: null, maxPe: null }),
  catalog: CATALOG,
  skills: { options: SKILLS, grades: SKILL_GRADE_ORDER.map((g) => ({ label: SKILL_GRADE_LABEL[g], value: SKILL_GRADE_BONUS[g] })) },
  presets: { title: "Personagens famosos", entries: FAMOUS },
};

export function NpcCreator({ api }: { api: StarWarsApi }) {
  return (
    <div className="mesa-tool">
      <ToolHead icon={<UserRound />} title="Elenco de NPCs" lead="Crie figurantes e personagens do mestre, edite quando a história pedir e leve qualquer um direto para o combate." />
      <NpcTab api={api} config={CONFIG} />
    </div>
  );
}
