// Personagens de exemplo da demonstração da landing (5ª Edição, SRD). Valores
// escritos à mão para a vitrine; não passam pelas regras de src/lib.
export interface DemoSkill { name: string; mod: number }
export interface DemoChar { name: string; subtitle: string; skills: DemoSkill[] }

const s = (name: string, mod: number): DemoSkill => ({ name, mod });

export const DEMO_CHARS: DemoChar[] = [
  { name: "Thorin Ferreiro", subtitle: "Guerreiro anão, nível 8", skills: [s("Atletismo", 9), s("Intimidação", 7), s("Percepção", 4)] },
  { name: "Lyraniel Starblade", subtitle: "Mago elfo, nível 5", skills: [s("Arcanismo", 8), s("História", 8), s("Percepção", 4)] },
  { name: "Katara da Luz", subtitle: "Clérigo humano, nível 3", skills: [s("Medicina", 6), s("Religião", 4), s("Persuasão", 3)] },
  { name: "Vex Sombrático", subtitle: "Ladino meio-elfo, nível 6", skills: [s("Furtividade", 8), s("Enganação", 6), s("Percepção", 5)] },
];
