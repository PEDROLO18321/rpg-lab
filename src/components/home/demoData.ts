// Personagens de exemplo da demonstração da landing (5ª Edição, SRD). Valores
// escritos à mão para a vitrine; não passam pelas regras de src/lib.
export interface DemoSkill { name: string; mod: number; prof: boolean }
export interface DemoChar {
  name: string; subtitle: string; badge: string;
  ac: number; hp: number; hpMax: number;
  stats: { abbr: string; score: number; mod: string }[];
  skills: DemoSkill[];
}

const s = (name: string, mod: number, prof: boolean): DemoSkill => ({ name, mod, prof });

export const DEMO_CHARS: DemoChar[] = [
  { name: "Thorin Ferreiro", subtitle: "Guerreiro · Nível 8 · Anão", badge: "Campeão", ac: 18, hp: 72, hpMax: 86,
    stats: [{ abbr: "FOR", score: 20, mod: "+5" }, { abbr: "DES", score: 14, mod: "+2" }, { abbr: "CON", score: 18, mod: "+4" }],
    skills: [s("Atletismo", 9, true), s("Percepção", 4, false), s("Intimidação", 7, true)] },
  { name: "Lyraniel Starblade", subtitle: "Mago · Nível 5 · Elfo", badge: "Escola da Evocação", ac: 13, hp: 28, hpMax: 28,
    stats: [{ abbr: "INT", score: 20, mod: "+5" }, { abbr: "DES", score: 16, mod: "+3" }, { abbr: "SAB", score: 14, mod: "+2" }],
    skills: [s("Arcanismo", 8, true), s("História", 8, true), s("Percepção", 4, false)] },
  { name: "Katara da Luz", subtitle: "Clérigo · Nível 3 · Humana", badge: "Domínio da Vida", ac: 16, hp: 21, hpMax: 24,
    stats: [{ abbr: "SAB", score: 18, mod: "+4" }, { abbr: "CON", score: 14, mod: "+2" }, { abbr: "CAR", score: 13, mod: "+1" }],
    skills: [s("Medicina", 6, true), s("Religião", 4, true), s("Persuasão", 3, false)] },
  { name: "Vex Sombrático", subtitle: "Ladino · Nível 6 · Meio-Elfo", badge: "Arquétipo Ladrão", ac: 15, hp: 18, hpMax: 39,
    stats: [{ abbr: "DES", score: 20, mod: "+5" }, { abbr: "INT", score: 15, mod: "+2" }, { abbr: "CAR", score: 16, mod: "+3" }],
    skills: [s("Furtividade", 8, true), s("Enganação", 6, true), s("Percepção", 5, true)] },
  { name: "Zara Sombrachama", subtitle: "Bruxo · Nível 4 · Tiefling", badge: "O Corruptor", ac: 13, hp: 9, hpMax: 26,
    stats: [{ abbr: "CAR", score: 18, mod: "+4" }, { abbr: "CON", score: 14, mod: "+2" }, { abbr: "DES", score: 14, mod: "+2" }],
    skills: [s("Arcanismo", 6, true), s("Enganação", 6, true), s("Intimidação", 6, true)] },
  { name: "Bram Alegrote", subtitle: "Bardo · Nível 7 · Humano", badge: "Colégio do Saber", ac: 15, hp: 50, hpMax: 52,
    stats: [{ abbr: "CAR", score: 20, mod: "+5" }, { abbr: "DES", score: 16, mod: "+3" }, { abbr: "SAB", score: 12, mod: "+1" }],
    skills: [s("Atuação", 8, true), s("Persuasão", 8, true), s("Percepção", 4, true)] },
];
