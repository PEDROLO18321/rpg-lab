import type { PlaySystem } from "@/components/play/theme";

export interface ForgePhase {
  id: string;
  title: string;
  /** A regra que essa etapa aplica, em uma frase. */
  rule: string;
}

export interface ForgeAttrs {
  labels: string[];
  min: number;
  max: number;
}

const CHECK: ForgePhase = { id: "check", title: "Conferindo as regras", rule: "Cada escolha é validada antes de a ficha ser salva." };

// Etapas que a animação percorre enquanto o gerador trabalha. "level" só
// aparece quando o personagem sobe além do primeiro nível.
const PHASES: Record<PlaySystem, ForgePhase[]> = {
  dnd: [
    { id: "attrs", title: "Rolando atributos", rule: "4d6 por atributo, descartando o menor dado." },
    { id: "race", title: "Escolhendo raça e sub-raça", rule: "Bônus raciais somam aos valores e definem deslocamento e idiomas." },
    { id: "class", title: "Definindo classe e antecedente", rule: "A classe dá o dado de vida, as salvaguardas e as perícias." },
    { id: "derived", title: "Calculando PV, CA e proficiência", rule: "PV no 1º nível: máximo do dado de vida + modificador de Constituição." },
    { id: "gear", title: "Equipando e preparando magias", rule: "Equipamento inicial da classe e do antecedente; truques e magias conhecidas." },
    { id: "level", title: "Subindo de nível", rule: "A cada nível: mais PV, novas características e, nos níveis certos, aumento de atributo." },
    CHECK,
  ],
  tormenta: [
    { id: "race", title: "Escolhendo a raça", rule: "Cada raça modifica atributos e concede habilidades próprias." },
    { id: "attrs", title: "Definindo atributos", rule: "Atributos comprados com pontos e somados aos modificadores da raça." },
    { id: "class", title: "Classe e devoção", rule: "A classe define PV, PM e perícias; o deus concede poderes ao devoto." },
    { id: "origin", title: "Origem e perícias", rule: "A origem oferece benefícios: perícias ou poderes à escolha." },
    { id: "gear", title: "Magias e equipamento", rule: "Conjuradores aprendem magias iniciais; todos recebem arma e proteção." },
    { id: "level", title: "Subindo de nível", rule: "Cada nível concede um poder de classe ou um aumento de atributo." },
    CHECK,
  ],
  ordem: [
    { id: "attrs", title: "Distribuindo atributos", rule: "Todos começam em 1, com 4 pontos extras e máximo 3 na criação." },
    { id: "origin", title: "Escolhendo a origem", rule: "A origem treina duas perícias e concede um poder." },
    { id: "class", title: "Definindo a classe", rule: "Combatente, Especialista ou Ocultista definem PV, PE e Sanidade." },
    { id: "skills", title: "Treinando perícias", rule: "Perícias da classe mais uma por ponto de Intelecto." },
    { id: "gear", title: "Retirando equipamento", rule: "Itens iniciais dentro do limite da patente de recruta." },
    { id: "level", title: "Avançando o NEX", rule: "A cada 5% de NEX: mais PV, PE e Sanidade, poderes e trilha." },
    CHECK,
  ],
  cthulhu: [
    { id: "attrs", title: "Rolando características", rule: "3d6×5 para FOR, CON, DES, APA e POD; (2d6+6)×5 para TAM, INT e EDU." },
    { id: "derived", title: "Sorte e derivados", rule: "Sorte 3d6×5; PV = (CON+TAM)/10; PM = POD/5; Sanidade = POD." },
    { id: "occupation", title: "Escolhendo a ocupação", rule: "A ocupação define as perícias e a faixa de Nível de Crédito." },
    { id: "skills", title: "Gastando pontos de perícia", rule: "Pontos de ocupação pela fórmula; interesse pessoal = INT×2." },
    { id: "background", title: "Escrevendo antecedentes", rule: "Ideologia, pessoas importantes, locais e pertences queridos." },
    { id: "gear", title: "Equipando o investigador", rule: "Itens e armas de acordo com a era escolhida." },
    CHECK,
  ],
  starwars: [
    { id: "species", title: "Escolhendo a espécie", rule: "A espécie ajusta atributos e concede traços próprios." },
    { id: "planet", title: "Planeta natal", rule: "O planeta de origem concede uma perícia treinada." },
    { id: "class", title: "Definindo a classe", rule: "A classe dá pontos de vida, defesa e habilidades de 1º nível." },
    { id: "attrs", title: "Distribuindo atributos", rule: "Pontos de compra divididos entre os seis atributos." },
    { id: "skills", title: "Treinando perícias", rule: "Quantidade definida pela classe e pelo Intelecto." },
    { id: "level", title: "Subindo de nível", rule: "Cada nível na classe libera novas habilidades." },
    CHECK,
  ],
  cyberpunk: [
    { id: "role", title: "Escolhendo o papel", rule: "O papel define a habilidade especial e o pacote de perícias." },
    { id: "attrs", title: "Rolando estatísticas", rule: "Streetrat usa uma linha da tabela do papel; Edgerunner rola 1d10 por estatística." },
    { id: "skills", title: "Distribuindo perícias", rule: "Pacote de perícias do papel, já com os níveis iniciais." },
    { id: "lifepath", title: "Traçando o caminho de vida", rule: "Origem cultural, personalidade, família, amigos, inimigos e objetivos." },
    { id: "gear", title: "Instalando ciberware", rule: "Cada implante custa Humanidade; EMP cai junto com ela." },
    { id: "derived", title: "Calculando PV e Humanidade", rule: "PV = 10 + 5 × (média de CORPO e VON); Humanidade = EMP × 10." },
    CHECK,
  ],
};

const ATTRS: Record<PlaySystem, ForgeAttrs> = {
  dnd: { labels: ["FOR", "DES", "CON", "INT", "SAB", "CAR"], min: 3, max: 18 },
  tormenta: { labels: ["FOR", "DES", "CON", "INT", "SAB", "CAR"], min: -1, max: 4 },
  ordem: { labels: ["AGI", "FOR", "INT", "PRE", "VIG"], min: 0, max: 3 },
  cthulhu: { labels: ["FOR", "CON", "TAM", "DES", "APA", "INT", "POD", "EDU"], min: 15, max: 90 },
  starwars: { labels: ["AGI", "INT", "FOR", "VIG", "PRE", "SEN"], min: -1, max: 3 },
  cyberpunk: { labels: ["INT", "REF", "DES", "TEC", "CAR", "VON", "SOR", "MOV", "COR", "EMP"], min: 2, max: 8 },
};

export function forgePhases(system: PlaySystem, leveled: boolean): ForgePhase[] {
  return PHASES[system].filter((p) => leveled || p.id !== "level");
}

export function forgeAttrs(system: PlaySystem): ForgeAttrs {
  return ATTRS[system];
}

/** Garante que a animação apareça inteira mesmo quando o servidor responde rápido. */
export function minDelay(ms = 4400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
