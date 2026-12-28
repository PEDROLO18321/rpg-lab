import type { Texto } from "@/lib/i18n";

// Personagens de exemplo da demonstração da landing (5ª Edição, SRD). Valores
// escritos à mão para a vitrine; não passam pelas regras de src/lib.
export interface DemoSkill { name: Texto; mod: number }
export interface DemoChar { name: Texto; subtitle: Texto; skills: DemoSkill[] }

const s = (pt: string, en: string, es: string, zh: string, mod: number): DemoSkill => ({ name: { pt, en, es, zh }, mod });

export const DEMO_CHARS: DemoChar[] = [
  { name: { pt: "Thorin Ferreiro", en: "Thorin Ironsmith", es: "Thorin Herrero", zh: "铁匠索林" }, subtitle: { pt: "Guerreiro anão, nível 8", en: "Dwarf fighter, level 8", es: "Guerrero enano, nivel 8", zh: "矮人战士，8 级" }, skills: [s("Atletismo", "Athletics", "Atletismo", "运动", 9), s("Intimidação", "Intimidation", "Intimidación", "威吓", 7), s("Percepção", "Perception", "Percepción", "察觉", 4)] },
  { name: { pt: "Lyraniel Starblade", en: "Lyraniel Starblade", es: "Lyraniel Starblade", zh: "星刃·莱拉妮尔" }, subtitle: { pt: "Mago elfo, nível 5", en: "Elf wizard, level 5", es: "Mago elfo, nivel 5", zh: "精灵法师，5 级" }, skills: [s("Arcanismo", "Arcana", "Conocimiento Arcano", "奥秘", 8), s("História", "History", "Historia", "历史", 8), s("Percepção", "Perception", "Percepción", "察觉", 4)] },
  { name: { pt: "Katara da Luz", en: "Katara of the Light", es: "Katara de la Luz", zh: "光之卡塔拉" }, subtitle: { pt: "Clérigo humano, nível 3", en: "Human cleric, level 3", es: "Clérigo humano, nivel 3", zh: "人类牧师，3 级" }, skills: [s("Medicina", "Medicine", "Medicina", "医药", 6), s("Religião", "Religion", "Religión", "宗教", 4), s("Persuasão", "Persuasion", "Persuasión", "游说", 3)] },
  { name: { pt: "Vex Sombrático", en: "Vex Shadowborn", es: "Vex Sombrío", zh: "影裔维克斯" }, subtitle: { pt: "Ladino meio-elfo, nível 6", en: "Half-elf rogue, level 6", es: "Pícaro semielfo, nivel 6", zh: "半精灵游荡者，6 级" }, skills: [s("Furtividade", "Stealth", "Sigilo", "隐匿", 8), s("Enganação", "Deception", "Engaño", "欺瞒", 6), s("Percepção", "Perception", "Percepción", "察觉", 5)] },
];
