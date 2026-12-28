// ─── Mestre IA: prompts ──────────────────────────────────────────────────────
// Funções puras que montam o que vai para o modelo. Ficam separadas da chamada
// de rede para serem testadas sem chave nem internet: o que o app garante é o
// enquadramento (sistema certo, modo certo, regras de conduta), não o texto
// que a IA devolve.

import type { PlaySystem } from "@/components/play/theme";

export type IaMode = "campanha" | "personagem" | "aventura";

export const IA_MODES: { id: IaMode; label: string; desc: string }[] = [
  { id: "campanha", label: "Ideia de campanha", desc: "Premissa, ganchos, vilão, locais e as primeiras sessões." },
  { id: "personagem", label: "História de personagem", desc: "Passado, motivação, segredos e ganchos para o Mestre." },
  { id: "aventura", label: "Aventura rápida", desc: "A IA mestra uma pré-campanha curta, cena a cena, com você." },
];

/** O que a IA precisa saber de cada sistema para não misturar regras. */
export const IA_SYSTEMS: Record<PlaySystem, { name: string; regras: string }> = {
  dnd: {
    name: "5ª edição (regras do SRD 5.1)",
    regras: "Teste = d20 + modificador contra CD. Seis atributos (FOR, DES, CON, INT, SAB, CAR), classes e níveis 1–20, magias por espaço. Use só conteúdo do SRD 5.1, sem nomes de marca, cenários oficiais ou personagens de livros publicados.",
  },
  dnd5: {
    name: "5ª edição completa",
    regras: "Teste = d20 + modificador contra CD. Seis atributos (FOR, DES, CON, INT, SAB, CAR), classes e níveis 1–20, magias por espaço. Opções publicadas além do SRD podem ser citadas pelo nome, sem transcrever nem parafrasear de perto o texto dos livros.",
  },
  cthulhu: {
    name: "Call of Cthulhu 7ª edição",
    regras: "Teste = d100 igual ou abaixo da perícia; sucesso normal, difícil (½) e extremo (⅕). Sanidade cai diante do Mito. Investigadores frágeis: horror e investigação, não combate. Não copie texto dos livros da Chaosium nem as estatísticas oficiais de criaturas: descreva com palavras próprias e crie ameaças originais.",
  },
  ordem: {
    name: "Ordem Paranormal RPG",
    regras: "Agentes da Ordo Realitas contra o Outro Lado. Atributos AGI, FOR, INT, PRE, VIG; rola-se tantos d20 quanto o atributo e fica o maior. Progressão por NEX, Sanidade e rituais dos elementos Sangue, Morte, Conhecimento, Energia e Medo. Nunca use nome próprio de personagem, organização (fora a Ordo Realitas), entidade, lugar, evento ou obra do cânone, nem de campanhas transmitidas: crie tudo do zero. Não copie nem parafraseie de perto o texto dos livros.",
  },
  tormenta: {
    name: "Fantasia Épica (regras abertas)",
    regras: "Fantasia medieval num mundo criado na hora. Teste = d20 + atributo + perícia contra CD. Atributos FOR, DES, CON, INT, SAB, CAR; pontos de mana; a Ruína, uma corrupção vinda de fora do mundo, é a ameaça aberrante. Não use cenário, deuses, lugares nem personagens de livros publicados: crie os seus.",
  },
  cyberpunk: {
    name: "Cyberpunk RED",
    regras: "Night City, 2045. Teste = d10 + STAT + perícia contra DV (com 10 explodindo e 1 implodindo). Papéis como Solo, Netrunner, Techie, Fixer; ciberware custa Humanidade. Combate letal. Não copie texto dos livros da R. Talsorian nem as fichas oficiais de NPCs, criaturas ou Black ICE: crie ameaças originais.",
  },
  starwars: {
    name: "Star Wars: Além da Fronteira (sistema autoral)",
    regras: "Sistema próprio deste projeto, ambientado em Star Wars. 18 classes: 13 comuns (entre elas Padawan Jedi, Acólito Sith e Andarilho da Força), 3 de Caminho liberadas no nível 20 de uma classe da Força (O Lado da Luz, O Equilíbrio, O Lado Negro) e 2 de Profecia. Nível máximo 2000. Não invente regras de outros RPGs de Star Wars.",
  },
};

export interface IaPedido {
  mode: IaMode;
  system: PlaySystem;
  /** Campanha: tom/gênero. Personagem: classe ou papel. Aventura: tema. */
  foco?: string;
  /** Texto livre: premissa, campanha que já existe, conceito do personagem. */
  detalhes?: string;
  /** Aventura: quantos jogadores e nome do personagem. */
  jogador?: string;
}

const LIMITE = 2000;
const corta = (s: string | undefined) => (s ?? "").trim().slice(0, LIMITE);

const CONDUTA = [
  "Responda sempre em português do Brasil.",
  "Fale apenas de RPG de mesa. Se pedirem outro assunto, recuse em uma frase e volte ao jogo.",
  "Não transcreva texto dos livros: crie conteúdo original e cite regras só pelo nome e pela mecânica.",
  "Use Markdown simples: títulos com ##, listas com -, destaques com **negrito**.",
].join("\n");

/** Instrução de sistema: quem a IA é, em que sistema está e como responder. */
export function montaSistema(p: IaPedido): string {
  const sys = IA_SYSTEMS[p.system];
  const base = `Você é o assistente de Mestre do Ficha Forge, especialista em ${sys.name}.\nRegras do sistema: ${sys.regras}\n${CONDUTA}`;

  switch (p.mode) {
    case "campanha":
      return `${base}\n\nTarefa: propor uma campanha pronta para jogar. Entregue nesta ordem: ` +
        "## Título e premissa (um parágrafo), ## Tom e temas, ## Vilão ou ameaça central (motivação e plano), " +
        "## Três locais marcantes, ## Cinco NPCs (nome, papel, segredo), ## Ganchos para os personagens, " +
        "## Arco em três atos, ## Primeira sessão (cenas, um encontro e um mistério) com números do sistema quando couber.";
    case "personagem":
      return `${base}\n\nTarefa: escrever a história de um personagem jogável. Entregue: ` +
        "## Nome e conceito, ## Origem e infância, ## O momento que mudou tudo, ## Motivação e medo, " +
        "## Personalidade (traços, ideal, vínculo, defeito), ## Aliados e inimigos, ## Dois segredos (um só para o Mestre), " +
        "## Sugestão de construção no sistema (classe/papel, atributos e perícias em destaque), ## Três ganchos para o Mestre.";
    case "aventura":
      return `${base}\n\nTarefa: você é o Mestre de uma aventura curta de teste (uma sessão, de 6 a 10 cenas). ` +
        "Regras da mesa:\n" +
        "- Narre uma cena por vez, em até 3 parágrafos, em segunda pessoa.\n" +
        "- Termine cada resposta com **O que você faz?** e 2 ou 3 sugestões numeradas; o jogador pode fazer outra coisa.\n" +
        "- Quando uma ação for incerta, peça o teste com a mecânica do sistema (dado, atributo/perícia e dificuldade) e espere o resultado. O jogador rola e informa, por exemplo \"[d20: 14]\".\n" +
        "- Nunca decida pelo personagem nem role por ele.\n" +
        "- Acompanhe vida, recursos e pistas; mostre o estado em uma linha curta quando mudar.\n" +
        "- Feche a história com um final claro quando a trama se resolver ou depois da 10ª cena.";
  }
}

/** Primeira mensagem do usuário, montada com o que ele preencheu no formulário. */
export function montaPrimeiraMensagem(p: IaPedido): string {
  const foco = corta(p.foco);
  const det = corta(p.detalhes);
  const jog = corta(p.jogador);
  const linhas: string[] = [];

  if (p.mode === "campanha") {
    linhas.push("Quero uma ideia de campanha.");
    if (foco) linhas.push(`Tipo de campanha: ${foco}.`);
    if (det) linhas.push(`Contexto ou campanha que já existe:\n${det}`);
  } else if (p.mode === "personagem") {
    linhas.push("Quero a história de um personagem.");
    if (foco) linhas.push(`Classe ou papel: ${foco}.`);
    if (det) linhas.push(`Conceito:\n${det}`);
  } else {
    linhas.push("Vamos jogar uma aventura rápida de teste. Comece pela cena de abertura.");
    if (foco) linhas.push(`Tema: ${foco}.`);
    if (jog) linhas.push(`Meu personagem: ${jog}.`);
    if (det) linhas.push(`Preferências:\n${det}`);
  }
  if (!foco && !det && !jog) linhas.push("Surpreenda-me.");
  return linhas.join("\n");
}

/** Rolagem do jogador na aventura, no formato que a IA foi instruída a ler. */
export function rolaDado(lados: number, aleatorio: () => number = Math.random): string {
  return `[d${lados}: ${1 + Math.floor(aleatorio() * lados)}]`;
}

/** Sugestões de foco por modo, para o usuário não começar do zero. */
export const IA_FOCOS: Record<IaMode, string[]> = {
  campanha: ["Mistério e investigação", "Exploração e viagem", "Intriga política", "Horror", "Guerra", "Assalto (heist)"],
  personagem: ["Guerreiro com passado sombrio", "Estudioso em busca de um segredo", "Fora da lei arrependido", "Herdeiro sem herança"],
  aventura: ["Resgate", "Ruína esquecida", "Cidade em perigo", "Fuga", "Caçada"],
};
