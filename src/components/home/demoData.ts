import type { Texto } from "@/lib/i18n";

// Personagens de exemplo da demonstração da landing (5ª Edição, SRD). Valores
// escritos à mão para a vitrine; não passam pelas regras de src/lib.
export interface DemoSkill { name: Texto; mod: number }
export interface DemoChar { name: Texto; subtitle: Texto; skills: DemoSkill[] }

const s = (pt: string, en: string, mod: number): DemoSkill => ({ name: { pt, en }, mod });

export const DEMO_CHARS: DemoChar[] = [
  { name: { pt: "Thorin Ferreiro", en: "Thorin Ironsmith" }, subtitle: { pt: "Guerreiro anão, nível 8", en: "Dwarf fighter, level 8" }, skills: [s("Atletismo", "Athletics", 9), s("Intimidação", "Intimidation", 7), s("Percepção", "Perception", 4)] },
  { name: { pt: "Lyraniel Starblade", en: "Lyraniel Starblade" }, subtitle: { pt: "Mago elfo, nível 5", en: "Elf wizard, level 5" }, skills: [s("Arcanismo", "Arcana", 8), s("História", "History", 8), s("Percepção", "Perception", 4)] },
  { name: { pt: "Katara da Luz", en: "Katara of the Light" }, subtitle: { pt: "Clérigo humano, nível 3", en: "Human cleric, level 3" }, skills: [s("Medicina", "Medicine", 6), s("Religião", "Religion", 4), s("Persuasão", "Persuasion", 3)] },
  { name: { pt: "Vex Sombrático", en: "Vex Shadowborn" }, subtitle: { pt: "Ladino meio-elfo, nível 6", en: "Half-elf rogue, level 6" }, skills: [s("Furtividade", "Stealth", 8), s("Enganação", "Deception", 6), s("Percepção", "Perception", 5)] },
];
