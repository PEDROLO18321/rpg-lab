// ─── TORMENTA 20 (Jogo do Ano) — Magias (Capítulo 4) + Ameaças de Arton ─────
// Fonte: listas arcana/divina (págs. 174–177) e descrições (págs. 178–213) do
// Livro Básico JdA, mais as magias de "Novas Magias" do Ameaças de Arton (p. 404-405).
// Só mecânica: círculo, escola, execução, alcance, alvo/área/efeito, duração,
// resistência e aprimoramentos. `description` é um resumo curto do efeito.
//
// Este arquivo NÃO faz I/O: são dados tipados + funções puras de filtro.
// A escola é o critério principal de busca (Bardo e Druida escolhem 3 escolas).

import type { MagicSchool } from "./data";

/** "universal" = a magia aparece nas DUAS listas (arcana e divina) do livro. */
export type SpellTradition = "arcana" | "divina" | "universal";
/** Tradição de quem conjura (uma classe usa uma lista só). */
export type CasterTradition = "arcana" | "divina";

export interface SpellEnhancement {
  /** Custo adicional em PM. */
  cost: number;
  effect: string;
  /** "Apenas Arcanos", "Apenas Devotos de X" etc. */
  restriction?: string;
  /** Círculo mínimo para usar o aprimoramento. */
  requiresCircle?: number;
  /** Só preenchido quando difere da fonte da magia (ex.: aprimoramento novo do Ameaças). */
  source?: "JdA" | "Ameaças";
}

export interface Spell {
  id: string;
  name: string;
  tradition: SpellTradition;
  school: MagicSchool;
  circle: 1 | 2 | 3 | 4 | 5;
  execution: string;
  range: string;
  target?: string;
  area?: string;
  effect?: string;
  duration: string;
  resistance?: string;
  /** Resumo curto do efeito. */
  description: string;
  /** Efeito de "Truque" (conjuração sem custo), quando o livro traz. */
  truque?: string;
  enhancements: SpellEnhancement[];
  source: "JdA" | "Ameaças";
  page?: number;
}

export const SPELLS: Spell[] = [
 {
  "id": "abencoar-alimentos",
  "name": "Abençoar Alimentos",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "alimento para 1 criatura",
  "duration": "cena",
  "description": "Torna comida ou bebida própria para consumo e dá PV ou PM temporários a quem a ingerir.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvos +1."
   },
   {
    "cost": 1,
    "effect": "Duração permanente, alvo vira um frasco com água e exige pó de prata (T$ 5): produz água benta."
   }
  ],
  "source": "JdA",
  "page": 178
 },
 {
  "id": "acalmar-animal",
  "name": "Acalmar Animal",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 animal",
  "duration": "cena",
  "resistance": "Vontade anula",
  "description": "Deixa um animal amistoso contigo e facilita Adestramento e Diplomacia com ele.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance médio."
   },
   {
    "cost": 1,
    "effect": "Alvo: 1 monstro ou espírito com Inteligência –5 ou –4."
   },
   {
    "cost": 2,
    "effect": "Alvos +1."
   },
   {
    "cost": 5,
    "effect": "Alvo: 1 monstro ou espírito.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 178
 },
 {
  "id": "adaga-mental",
  "name": "Adaga Mental",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Vontade parcial",
  "description": "Golpe psíquico que causa dano e pode atordoar o alvo por uma rodada.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Lançamento sem gestos nem palavras (vale de armadura); a adaga fica invisível e o alvo que falha não nota a magia."
   },
   {
    "cost": 2,
    "effect": "Duração de um dia; a adaga fica cravada e você sabe onde o alvo está, se estiver no mesmo mundo."
   },
   {
    "cost": 2,
    "effect": "Dano +1d6."
   }
  ],
  "source": "JdA",
  "page": 178
 },
 {
  "id": "alarme",
  "name": "Alarme",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "area": "esfera com 9m de raio",
  "duration": "1 dia",
  "description": "Barreira invisível que avisa quando alguém invade a área.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alcance pessoal; a área parte de você."
   },
   {
    "cost": 5,
    "effect": "Você detecta adivinhações feitas na área; teste oposto de Misticismo revela o rosto e a região de quem usou."
   },
   {
    "cost": 9,
    "effect": "Duração até descarregar (ou 1 dia), resistência Vontade anula; descarregar paralisa o intruso 1d4 rodadas e dá +10 em rastreá-lo por 24h."
   }
  ],
  "source": "JdA",
  "page": 178
 },
 {
  "id": "amedrontar",
  "name": "Amedrontar",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 animal ou humanoide",
  "duration": "cena",
  "resistance": "Vontade parcial",
  "description": "Deixa o alvo abalado ou apavorado.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Quem falha fica apavorado 1d4+1 rodadas (em vez de 1)."
   },
   {
    "cost": 2,
    "effect": "Alvo: 1 criatura."
   },
   {
    "cost": 5,
    "effect": "Afeta todos os alvos válidos no alcance."
   }
  ],
  "source": "JdA",
  "page": 179
 },
 {
  "id": "arma-espiritual",
  "name": "Arma Espiritual",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Arma de energia combate ao seu lado e contra-ataca inimigos.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "A arma também protege: +1 na Defesa."
   },
   {
    "cost": 2,
    "effect": "Bônus na Defesa +1."
   },
   {
    "cost": 2,
    "effect": "Duração sustentada; 1x por rodada, ação livre faz a arma acertar um adjacente, mas então ela não contra-ataca até seu próximo turno.",
    "requiresCircle": 2
   },
   {
    "cost": 2,
    "effect": "Dano passa a ser de essência.",
    "requiresCircle": 2
   },
   {
    "cost": 2,
    "effect": "Dano da arma +1d6 (limitado pelo círculo máximo que você lança)."
   },
   {
    "cost": 5,
    "effect": "Duas armas: dois contra-ataques (ou ataques) por rodada.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 180
 },
 {
  "id": "arma-magica",
  "name": "Arma Mágica",
  "tradition": "universal",
  "school": "Transmutação",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 arma empunhada",
  "duration": "cena",
  "description": "Dá bônus ou propriedades mágicas a uma arma.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus da arma +1 (limitado pelo círculo máximo que você lança)."
   },
   {
    "cost": 2,
    "effect": "Arma causa +1d6 de ácido, eletricidade, fogo ou frio (escolha ao lançar); uma única vez."
   },
   {
    "cost": 3,
    "effect": "O dano extra elemental passa a +2d6."
   }
  ],
  "source": "JdA",
  "page": 181
 },
 {
  "id": "armadura-arcana",
  "name": "Armadura Arcana",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Escudo místico que aumenta sua Defesa.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Execução reação: ao ser atacado, escudo dá +5 na Defesa contra aquele ataque (acumula com o efeito normal)."
   },
   {
    "cost": 2,
    "effect": "Bônus na Defesa +1."
   },
   {
    "cost": 2,
    "effect": "Duração um dia."
   }
  ],
  "source": "JdA",
  "page": 181
 },
 {
  "id": "armamento-da-natureza",
  "name": "Armamento da Natureza",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 arma (veja texto)",
  "duration": "cena",
  "description": "Faz arma natural ou primitiva dar dano como a de categoria maior.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "+1 nos ataques com a arma."
   },
   {
    "cost": 2,
    "effect": "Execução ação de movimento."
   },
   {
    "cost": 3,
    "effect": "Bônus nos testes de ataque +1."
   },
   {
    "cost": 5,
    "effect": "Dano da arma sobe mais um passo."
   }
  ],
  "source": "JdA",
  "page": 181
 },
 {
  "id": "aviso",
  "name": "Aviso",
  "tradition": "universal",
  "school": "Adivinhação",
  "circle": 1,
  "execution": "movimento",
  "range": "longo",
  "target": "1 criatura",
  "duration": "instantânea",
  "description": "Mensagem ou alerta telepático enviado a uma criatura.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance multiplicado por 10."
   },
   {
    "cost": 1,
    "effect": "Se a mensagem for o modo escolhido, o alvo responde com até 25 palavras antes do fim do próximo turno."
   },
   {
    "cost": 2,
    "effect": "No modo de localização, duração de cena: o alvo sabe onde você está mesmo que se mova."
   },
   {
    "cost": 3,
    "effect": "Alvos +1."
   }
  ],
  "source": "JdA",
  "page": 182
 },
 {
  "id": "acoite-flamejante",
  "name": "Açoite Flamejante",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "effect": "açoite de chamas criado em sua mão",
  "duration": "sustentada",
  "resistance": "Reflexos reduz parcial",
  "description": "Um açoite de fogo na mão causa dano de fogo e deixa o alvo em chamas e enredado.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "aumenta o número de alvos em +1 (limitado pelo círculo máximo que você lança)."
   },
   {
    "cost": 2,
    "effect": "muda a execução para movimento."
   },
   {
    "cost": 2,
    "effect": "muda o dano para 4d6.",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "muda o dano para 6d6.",
    "requiresCircle": 3
   }
  ],
  "source": "Ameaças",
  "page": 404
 },
 {
  "id": "bencao",
  "name": "Bênção",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto; Alvos: aliados",
  "duration": "cena",
  "description": "Dá bônus em ataque e dano aos aliados.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvo: 1 cadáver, 1 semana: não apodrece nem vira morto-vivo."
   },
   {
    "cost": 2,
    "effect": "Bônus +1 (limitado pelo círculo máximo que você lança)."
   }
  ],
  "source": "JdA",
  "page": 182
 },
 {
  "id": "caminhos-da-natureza",
  "name": "Caminhos da Natureza",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "area": "criaturas escolhidas",
  "duration": "1 dia",
  "description": "Espírito guia o grupo por terreno selvagem.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "CD para rastrear os alvos em terreno natural +10."
   },
   {
    "cost": 2,
    "effect": "Bônus de deslocamento +3m."
   }
  ],
  "source": "JdA",
  "page": 183
 },
 {
  "id": "comando",
  "name": "Comando",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 humanoide",
  "duration": "1 rodada",
  "resistance": "Vontade anula",
  "description": "Obriga o alvo a cumprir uma ordem simples.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvo: 1 criatura."
   },
   {
    "cost": 2,
    "effect": "Alvos +1."
   }
  ],
  "source": "JdA",
  "page": 184
 },
 {
  "id": "compreensao",
  "name": "Compreensão",
  "tradition": "universal",
  "school": "Adivinhação",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura ou texto",
  "duration": "cena",
  "resistance": "Vontade anula (veja descrição)",
  "description": "Permite entender escrita e fala e ouvir pensamentos.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance curto."
   },
   {
    "cost": 2,
    "effect": "Alcance curto, criaturas à escolha: entende todas, mas escuta pensamentos de uma por vez."
   },
   {
    "cost": 2,
    "effect": "Alvo: 1 criatura; pode extrair informação dos pensamentos dela (Vontade anula).",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Alcance pessoal: falar, entender e escrever qualquer idioma.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 184
 },
 {
  "id": "concentracao-de-combate",
  "name": "Concentração de Combate",
  "tradition": "arcana",
  "school": "Adivinhação",
  "circle": 1,
  "execution": "livre",
  "range": "pessoal",
  "target": "você",
  "duration": "1 rodada",
  "description": "Ao atacar, rola dois dados e fica com o melhor.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Execução padrão e a duração para cena.",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Inimigos que o atacam rolam dois dados e ficam com o pior.",
    "requiresCircle": 3
   },
   {
    "cost": 9,
    "effect": "Execução padrão, alcance curto, criaturas à escolha, duração de cena.",
    "requiresCircle": 4
   },
   {
    "cost": 14,
    "effect": "Execução padrão, duração 1 dia; sexto sentido contra perigo, imune a surpreendido e desprevenido, +10 em Defesa e Reflexos.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 185
 },
 {
  "id": "conjurar-monstro",
  "name": "Conjurar Monstro",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 1,
  "execution": "completa",
  "range": "curto",
  "effect": "1 criatura conjurada",
  "duration": "sustentada",
  "description": "Convoca um monstro que obedece a você.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Monstro ganha escalada ou natação igual ao deslocamento terrestre."
   },
   {
    "cost": 1,
    "effect": "Deslocamento do monstro +3m."
   },
   {
    "cost": 1,
    "effect": "Dano do ataque vira ácido, fogo, frio ou eletricidade."
   },
   {
    "cost": 2,
    "effect": "PV do monstro +10 por categoria de tamanho a partir de Pequeno."
   },
   {
    "cost": 2,
    "effect": "Monstro Médio: For 4, Des 3, 45 PV, 12m, ataque 2d6+6."
   },
   {
    "cost": 2,
    "effect": "Resistência 5 a dois tipos de dano."
   },
   {
    "cost": 4,
    "effect": "Nova ordem Arma de Sopro (1 PM): cone de 6m com o dobro do dano do ataque (Reflexos reduz à metade)."
   },
   {
    "cost": 5,
    "effect": "Monstro Grande: For 7, Des 2, 75 PV, 12m, ataque 4d6+10 com 3m de alcance.",
    "requiresCircle": 2
   },
   {
    "cost": 9,
    "effect": "Voo igual ao dobro do deslocamento."
   },
   {
    "cost": 9,
    "effect": "Imunidade a dois tipos de dano."
   },
   {
    "cost": 9,
    "effect": "Monstro Enorme: For 11, Des 1, 110 PV, 15m, ataque 4d8+15 com 4,5m de alcance.",
    "requiresCircle": 4
   },
   {
    "cost": 14,
    "effect": "Monstro Colossal: For 15, Des 0, 180 PV, 15m, ataque 4d12+20 com 9m de alcance.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 185
 },
 {
  "id": "consagrar",
  "name": "Consagrar",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "longo",
  "area": "esfera com 9m de raio",
  "duration": "1 dia",
  "description": "Santifica a área, maximizando a cura de luz.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Mortos-vivos na área sofrem –2 em testes e na Defesa."
   },
   {
    "cost": 2,
    "effect": "Penalidade aos mortos-vivos –1 (limitada pelo círculo máximo que você lança)."
   },
   {
    "cost": 9,
    "effect": "Execução 1 hora, permanente; exige incenso e óleos (T$ 1.000).",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 186
 },
 {
  "id": "controlar-plantas",
  "name": "Controlar Plantas",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "area": "quadrado com 9m de lado",
  "duration": "cena",
  "resistance": "Reflexos anula",
  "description": "Faz a vegetação enredar criaturas.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Instantânea: poda a vegetação, tornando o terreno normal e sem camuflagem (dissipa o uso normal)."
   },
   {
    "cost": 1,
    "effect": "Quem falha também fica imóvel."
   },
   {
    "cost": 2,
    "effect": "Pessoal, sem resistência: você conversa com plantas, que ficam prestativas, e usa Diplomacia com elas."
   }
  ],
  "source": "JdA",
  "page": 188
 },
 {
  "id": "criar-elementos",
  "name": "Criar Elementos",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "effect": "elemento escolhido",
  "duration": "instantânea",
  "description": "Cria pequena quantidade de água, ar, fogo ou terra.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Quantidade do elemento sobe um passo."
   },
   {
    "cost": 1,
    "effect": "Alvo: criatura ou objeto, Reflexos reduz à metade: arremessa água ou terra por 2d4 de impacto (sobe um passo por tamanho acima de Minúsculo)."
   },
   {
    "cost": 1,
    "effect": "Chamas de fogo: dano inicial de cada uma +1d6."
   }
  ],
  "source": "JdA",
  "page": 188
 },
 {
  "id": "criar-ilusao",
  "name": "Criar Ilusão",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 1,
  "execution": "padrão",
  "range": "médio",
  "effect": "ilusão que se estende a até 4 cubos de 1,5m",
  "duration": "cena",
  "resistance": "Vontade desacredita",
  "description": "Produz uma ilusão visual ou sonora.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Duração sustentada; ação livre por rodada para mover a imagem ou ajustar o som dentro dos limites."
   },
   {
    "cost": 1,
    "effect": "Efeito da ilusão +1 cubo de 1,5m."
   },
   {
    "cost": 1,
    "effect": "Passa a combinar imagem e som."
   },
   {
    "cost": 1,
    "effect": "Sons complexos, volume de cinco pessoas por cubo; ação livre altera volume ou distância."
   },
   {
    "cost": 2,
    "effect": "Também cria cheiros e sensações térmicas, sentidos ao dobro do tamanho do efeito."
   },
   {
    "cost": 2,
    "effect": "Alcance longo, esfera de 30m: barulho de multidão; lançar magias na área é condição ruim e Percepção para ouvir +10 de CD.",
    "requiresCircle": 2
   },
   {
    "cost": 2,
    "effect": "Também cria sensações táteis; quem ignora a ilusão precisa passar em Vontade para atravessar (sem dano).",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Duração sustentada; ação livre modifica a ilusão, sem novos aprimoramentos depois.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 189
 },
 {
  "id": "curar-ferimentos",
  "name": "Curar Ferimentos",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "description": "Seu toque recupera PV.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Cura +1d8+1."
   },
   {
    "cost": 2,
    "effect": "Remove também uma condição de fadiga."
   },
   {
    "cost": 2,
    "effect": "Alcance curto."
   },
   {
    "cost": 5,
    "effect": "Alcance curto e o alvo para criaturas escolhidas."
   }
  ],
  "source": "JdA",
  "page": 189
 },
 {
  "id": "dardo-gelido",
  "name": "Dardo Gélido",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Dardo de gelo causa 2d6 de dano de frio e deixa o alvo lento por 1 rodada; Fortitude reduz à metade e evita a condição.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "aumenta o dano em +1d6."
   }
  ],
  "source": "Ameaças",
  "page": 404
 },
 {
  "id": "despedacar",
  "name": "Despedaçar",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura ou objeto mundano Pequeno",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Som agudo que fere e atordoa.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +1d8+2."
   },
   {
    "cost": 2,
    "effect": "Alvo: objeto mundano Médio.",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Alvo: objeto mundano Grande.",
    "requiresCircle": 3
   },
   {
    "cost": 9,
    "effect": "Alvo: objeto mundano Enorme.",
    "requiresCircle": 4
   },
   {
    "cost": 14,
    "effect": "Alvo: objeto mundano Colossal.",
    "requiresCircle": 5
   },
   {
    "cost": 5,
    "effect": "Alcance pessoal, esfera de 6m: afeta todas as criaturas e objetos mundanos na área."
   }
  ],
  "source": "JdA",
  "page": 190
 },
 {
  "id": "detectar-ameacas",
  "name": "Detectar Ameaças",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "area": "esfera com 18m de raio",
  "duration": "cena, até ser descarregada",
  "description": "Percebe perigos próximos.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Revela também a espécie e o poder do detectado, conforme a aura (tênue 1º–6º, moderada 7º–12º, poderosa 13º–20º)."
   },
   {
    "cost": 2,
    "effect": "Perigos detectados não o surpreendem e você ganha +5 em resistência contra armadilhas.",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 190
 },
 {
  "id": "disfarce-ilusorio",
  "name": "Disfarce Ilusório",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "resistance": "Vontade desacredita",
  "description": "Altera a aparência de uma ou mais criaturas.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance curto, alvo: objeto (ex.: ferro vira moedas); +10 em Enganação para falsificar."
   },
   {
    "cost": 2,
    "effect": "Alcance curto, alvo: 1 criatura; involuntário anula com Vontade."
   },
   {
    "cost": 2,
    "effect": "Inclui odores e sensações; bônus de Enganação para disfarce vira +20."
   },
   {
    "cost": 3,
    "effect": "Alcance curto, criaturas à escolha, cada uma com aparência própria; involuntárias anulam com Vontade.",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 191
 },
 {
  "id": "enfeiticar",
  "name": "Enfeitiçar",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 humanoide",
  "duration": "cena",
  "resistance": "Vontade anula",
  "description": "Torna o alvo amistoso e disposto a atender um pedido.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Em vez do normal, você sugere uma ação plausível e o alvo a cumpre; ordem suicida dissipa."
   },
   {
    "cost": 5,
    "effect": "Alvo: 1 espírito ou monstro.",
    "requiresCircle": 3
   },
   {
    "cost": 5,
    "effect": "Afeta todos os alvos no alcance."
   }
  ],
  "source": "JdA",
  "page": 191
 },
 {
  "id": "escudo-da-fe",
  "name": "Escudo da Fé",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 1,
  "execution": "reação",
  "range": "curto",
  "target": "1 criatura",
  "duration": "1 turno",
  "description": "Protege uma criatura.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Execução padrão, alcance toque, duração cena."
   },
   {
    "cost": 1,
    "effect": "Alvo ganha camuflagem leve contra ataques à distância."
   },
   {
    "cost": 2,
    "effect": "Bônus na Defesa +1."
   },
   {
    "cost": 2,
    "effect": "Execução padrão, toque, cena: vínculo em que o alvo sofre metade do dano e você a outra metade (acaba fora de alcance curto).",
    "requiresCircle": 2
   },
   {
    "cost": 3,
    "effect": "Duração um dia.",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 192
 },
 {
  "id": "escuridao",
  "name": "Escuridão",
  "tradition": "universal",
  "school": "Necromancia",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 objeto",
  "duration": "cena",
  "resistance": "Vontade anula (veja texto)",
  "description": "Faz um objeto emanar escuridão.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Área da escuridão +1,5m de raio."
   },
   {
    "cost": 2,
    "effect": "Escuridão total: camuflagem total, a visão não atravessa a área."
   },
   {
    "cost": 2,
    "effect": "Alvo: 1 criatura, Fortitude parcial: cegueira pela cena (1 rodada se passar).",
    "requiresCircle": 2
   },
   {
    "cost": 3,
    "effect": "Duração um dia."
   },
   {
    "cost": 5,
    "effect": "Pessoal: você se cobre de sombras, com +10 em Furtividade e camuflagem leve.",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 193
 },
 {
  "id": "explosao-de-chamas",
  "name": "Explosão de Chamas",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "area": "cone de 6m",
  "duration": "instantânea",
  "resistance": "Reflexos reduz à metade",
  "description": "Cone de fogo que causa dano.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Dano +1d6."
   },
   {
    "cost": 1,
    "effect": "Resistência Reflexos parcial: passar reduz o dano à metade; falhar também deixa em chamas."
   }
  ],
  "source": "JdA",
  "page": 193
 },
 {
  "id": "hipnotismo",
  "name": "Hipnotismo",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto; Alvos: 1 animal ou humanoide",
  "duration": "1d4 rodadas",
  "resistance": "Vontade anula",
  "description": "Deixa os alvos fascinados.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Quem passa na resistência não percebe a magia."
   },
   {
    "cost": 2,
    "effect": "Alvo: animais ou humanoides escolhidos."
   },
   {
    "cost": 2,
    "effect": "Duração sustentada."
   },
   {
    "cost": 2,
    "effect": "Afeta também espíritos e monstros na área.",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Afeta também construtos, espíritos, monstros e mortos-vivos na área.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 194
 },
 {
  "id": "imagem-espelhada",
  "name": "Imagem Espelhada",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Cópias confundem os inimigos e aumentam sua Defesa.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Mais uma cópia (e +2 na Defesa)."
   },
   {
    "cost": 2,
    "effect": "Cópia destruída emite clarão que ofusca por 1 rodada quem a destruiu.",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 195
 },
 {
  "id": "infligir-ferimentos",
  "name": "Infligir Ferimentos",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Fortitude reduz à metade",
  "description": "Toque que causa dano de trevas e pode enfraquecer.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Quem falha na resistência fica fraco pela cena."
   },
   {
    "cost": 2,
    "effect": "Dano +1d8+1."
   },
   {
    "cost": 2,
    "effect": "Sem resistência; junto da execução, você faz um ataque corpo a corpo e, se acertar, soma dano e efeito."
   },
   {
    "cost": 5,
    "effect": "Alcance curto e o alvo para criaturas escolhidas."
   }
  ],
  "source": "JdA",
  "page": 195
 },
 {
  "id": "jato-corrosivo",
  "name": "Jato Corrosivo",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "area": "linha de 9m",
  "duration": "instantânea",
  "resistance": "Reflexos reduz à metade",
  "description": "Jato causa 2d6 de dano de ácido na linha (+1 por dado contra construtos e objetos soltos).",
  "enhancements": [
   {
    "cost": 1,
    "effect": "aumenta o dano em +1d6."
   },
   {
    "cost": 1,
    "effect": "muda a resistência para Reflexos parcial; se passar, reduz o dano à metade; se falhar, fica vulnerável."
   }
  ],
  "source": "Ameaças",
  "page": 404
 },
 {
  "id": "leque-cromatico",
  "name": "Leque Cromático",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "area": "cone de 4,5m",
  "duration": "instantânea. Resistência: Vontade parcial",
  "description": "Cores ofuscam ou atordoam as criaturas na área.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Afetados ficam vulneráveis pela cena."
   },
   {
    "cost": 2,
    "effect": "Afeta também espíritos e monstros na área.",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Afeta também construtos, espíritos, monstros e mortos-vivos na área.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 196
 },
 {
  "id": "luz",
  "name": "Luz",
  "tradition": "universal",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 objeto",
  "duration": "cena",
  "resistance": "Vontade anula (veja texto)",
  "description": "Faz um objeto iluminar como tocha.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Área iluminada +3m de raio."
   },
   {
    "cost": 2,
    "effect": "Duração um dia."
   },
   {
    "cost": 2,
    "effect": "Duração permanente, exige pó de rubi (T$ 50); não acumula com outros aprimoramentos.",
    "requiresCircle": 2
   },
   {
    "cost": 0,
    "effect": "Alvo: 1 criatura; os olhos dela ofuscam pela cena (não afeta cegos).",
    "restriction": "Apenas Arcanos"
   },
   {
    "cost": 2,
    "effect": "Alcance longo: 4 globos de luz que você posiciona e move livremente.",
    "restriction": "Apenas Arcanos",
    "requiresCircle": 2
   },
   {
    "cost": 2,
    "effect": "Luz solar de verdade: aliados estabilizam e não sangram; inimigos ficam ofuscados e vulneráveis à luz do sol.",
    "restriction": "Apenas Divinos",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Toque, 1 criatura: halo que dá +10 em Diplomacia e redução de trevas 10.",
    "restriction": "Apenas Divinos",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 197
 },
 {
  "id": "nevoa",
  "name": "Névoa",
  "tradition": "universal",
  "school": "Convocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "effect": "nuvem com 6m de raio e 6m de altura",
  "duration": "cena",
  "description": "Cria névoa que dá camuflagem.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Funciona sob a água, formando uma nuvem de tinta."
   },
   {
    "cost": 2,
    "effect": "Criaturas escolhidas ao lançar enxergam através da névoa.",
    "requiresCircle": 2
   },
   {
    "cost": 2,
    "effect": "Névoa fedida: quem está dentro (ou tem faro por perto) resiste com Fortitude ou fica enjoado 1 rodada."
   },
   {
    "cost": 2,
    "effect": "Névoa cáustica: 2d4 de ácido a quem está dentro, no início dos turnos."
   },
   {
    "cost": 3,
    "effect": "Dano de ácido +2d4."
   },
   {
    "cost": 5,
    "effect": "Névoa espessa: deslocamento 3m e –2 em ataque e dano dentro dela."
   }
  ],
  "source": "JdA",
  "page": 200
 },
 {
  "id": "orientacao",
  "name": "Orientação",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "1 rodada",
  "description": "Alvo ganha bônus em perícias.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Duração cena: com um atributo escolhido, o alvo rola dois dados nas perícias dele e fica com o melhor (exceto ataque e resistência).",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Em vez de um atributo, escolhe o grupo físico ou o mental.",
    "requiresCircle": 3
   },
   {
    "cost": 5,
    "effect": "Alvo: criaturas escolhidas.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 200
 },
 {
  "id": "perdicao",
  "name": "Perdição",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 1,
  "execution": "padrão",
  "range": "curto; Alvos: criaturas escolhidas",
  "duration": "cena",
  "resistance": "nenhuma",
  "description": "Inimigos sofrem penalidade em ataque e dano.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Penalidades –1 (limitadas pelo círculo máximo que você lança)."
   }
  ],
  "source": "JdA",
  "page": 201
 },
 {
  "id": "primor-atletico",
  "name": "Primor Atlético",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Dá bônus ao deslocamento e a Atletismo.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Bônus extra de +20 em Atletismo para saltar (total +30)."
   },
   {
    "cost": 1,
    "effect": "Escala paredes e tetos sem testes de Atletismo (mãos livres) e não fica desprevenido."
   },
   {
    "cost": 1,
    "effect": "Execução movimento, pessoal: salto alto que termina ao alcance corpo a corpo de criatura a curto alcance."
   },
   {
    "cost": 3,
    "effect": "Em perícias de For, Des e Con o alvo rola dois dados e fica com o melhor (exceto ataque e resistência).",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 201
 },
 {
  "id": "profanar",
  "name": "Profanar",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 1,
  "execution": "padrão",
  "range": "longo",
  "area": "esfera com 9m de raio",
  "duration": "1 dia",
  "description": "Corrompe a área, maximizando o dano de trevas.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Mortos-vivos na área ganham +2 na Defesa e em todos os testes."
   },
   {
    "cost": 2,
    "effect": "Bônus aos mortos-vivos +1 (limitado pelo círculo máximo que você lança)."
   },
   {
    "cost": 9,
    "effect": "Execução 1 hora, permanente; exige incenso e óleos (T$ 1.000).",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 202
 },
 {
  "id": "protecao-divina",
  "name": "Proteção Divina",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Bônus em testes de resistência para o alvo.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus concedido +1."
   },
   {
    "cost": 2,
    "effect": "Reação, curto, 1 rodada: +5 no próximo teste de resistência do alvo (acumula com o efeito normal)."
   },
   {
    "cost": 2,
    "effect": "Esfera de 3m: todos os aliados dentro recebem o bônus.",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Alvo fica imune a efeitos mentais e de medo.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 202
 },
 {
  "id": "queda-suave",
  "name": "Queda Suave",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 1,
  "execution": "reação",
  "range": "curto; Alvos: 1 criatura ou objeto Grande ou menor",
  "duration": "até chegar ao solo ou cena, o que vier primeiro",
  "description": "O alvo cai devagar.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvo: até 10 criaturas ou objetos adequados."
   },
   {
    "cost": 2,
    "effect": "Tamanho do alvo +1 categoria."
   }
  ],
  "source": "JdA",
  "page": 202
 },
 {
  "id": "raio-do-enfraquecimento",
  "name": "Raio do Enfraquecimento",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "cena",
  "resistance": "Fortitude parcial",
  "description": "Deixa o alvo fatigado ou vulnerável.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Falhar deixa o alvo exausto (passar, fatigado).",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Alvo: criaturas escolhidas.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 202
 },
 {
  "id": "resistencia-a-energia",
  "name": "Resistência a Energia",
  "tradition": "universal",
  "school": "Abjuração",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Dá resistência a um tipo de dano à escolha.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Redução de dano +5."
   },
   {
    "cost": 2,
    "effect": "Duração um dia.",
    "requiresCircle": 2
   },
   {
    "cost": 5,
    "effect": "Alcance curto e o alvo para criaturas escolhidas.",
    "requiresCircle": 3
   },
   {
    "cost": 5,
    "effect": "Efeito: redução de dano contra todos os tipos listados na magia.",
    "requiresCircle": 3
   },
   {
    "cost": 9,
    "effect": "Efeito: imunidade a um tipo listado na magia.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 204
 },
 {
  "id": "santuario",
  "name": "Santuário",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "resistance": "Vontade anula",
  "description": "Inimigos precisam de Vontade para atacar o alvo.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Também some para criaturas não inteligentes (Int –4 ou menos) de um tipo à escolha (animal, construto ou morto-vivo)."
   },
   {
    "cost": 9,
    "effect": "Protege contra áreas: quem ataca área que o inclua faz Vontade ou perde a ação."
   }
  ],
  "source": "JdA",
  "page": 205
 },
 {
  "id": "seta-infalivel-de-talude",
  "name": "Seta Infalível de Talude",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "médio; Alvos: criaturas escolhidas",
  "duration": "instantânea",
  "description": "Setas de energia que nunca erram.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Lanças de energia caem do céu, 1d8+1 de essência cada.",
    "requiresCircle": 2
   },
   {
    "cost": 2,
    "effect": "Número de setas ou lanças vira três."
   },
   {
    "cost": 4,
    "effect": "Número de setas ou lanças vira cinco.",
    "requiresCircle": 2
   },
   {
    "cost": 9,
    "effect": "Número de setas ou lanças vira dez.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 206
 },
 {
  "id": "sono",
  "name": "Sono",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 humanoide",
  "duration": "cena",
  "resistance": "Vontade parcial",
  "description": "Faz o alvo dormir profundamente ou ficar exausto.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Quem falha fica exausto 1d4+1 rodadas."
   },
   {
    "cost": 2,
    "effect": "Alvo: criatura."
   },
   {
    "cost": 5,
    "effect": "Afeta todos os alvos válidos no alcance."
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "suporte-ambiental",
  "name": "Suporte Ambiental",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "1 dia",
  "description": "Ignora calor e frio e permite respirar na água.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Alcance curto e o alvo para criaturas escolhidas."
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "teia",
  "name": "Teia",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "area": "cubo com 6m de lado",
  "duration": "cena",
  "resistance": "Reflexos anula",
  "description": "Enreda as criaturas na área.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Quem falha também fica imóvel."
   },
   {
    "cost": 2,
    "effect": "No início dos turnos, quem estiver na área testa Reflexos de novo.",
    "requiresCircle": 2
   },
   {
    "cost": 2,
    "effect": "Área +1 cubo de 1,5m."
   }
  ],
  "source": "JdA",
  "page": 208
 },
 {
  "id": "toque-chocante",
  "name": "Toque Chocante",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Fortitude reduz à metade",
  "description": "Toque que causa dano elétrico.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Dano +1d8+1."
   },
   {
    "cost": 2,
    "effect": "Sem resistência; junto da execução, ataque corpo a corpo que soma o dano do ataque e o da magia."
   },
   {
    "cost": 2,
    "effect": "Pessoal, esfera de 6m: raios saem dos dedos e atingem todos na área."
   }
  ],
  "source": "JdA",
  "page": 209
 },
 {
  "id": "tranca-arcana",
  "name": "Tranca Arcana",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "1 objeto Grande ou menor",
  "duration": "permanente",
  "description": "Tranca algo que abre e fecha.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance curto, instantânea: abre fechaduras, barras e Trancas Arcanas à escolha e solta correntes e grilhões."
   },
   {
    "cost": 5,
    "effect": "CD para abrir o alvo +5."
   },
   {
    "cost": 5,
    "effect": "Alvo: 1 objeto de qualquer tamanho, até portões de castelo.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 209
 },
 {
  "id": "tranquilidade",
  "name": "Tranquilidade",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 1,
  "execution": "padrão",
  "range": "curto",
  "target": "1 animal ou humanoide",
  "duration": "cena",
  "resistance": "Vontade parcial",
  "description": "Acalma as criaturas na área.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvo: 1 criatura."
   },
   {
    "cost": 1,
    "effect": "Alvos +1."
   },
   {
    "cost": 5,
    "effect": "Alcance médio e o alvo para criaturas escolhidas.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 210
 },
 {
  "id": "transmutar-objetos",
  "name": "Transmutar Objetos",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 1,
  "execution": "padrão",
  "range": "toque",
  "target": "matéria-prima, como madeira, rochas, ossos",
  "duration": "cena",
  "description": "Conserta ou fabrica um objeto temporário.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Toque, 1 construto: cura 2d8 PV (+1d8 por 2 PM extras)."
   },
   {
    "cost": 2,
    "effect": "Limite de tamanho do objeto +1 categoria."
   },
   {
    "cost": 3,
    "effect": "Preço máximo do objeto x10 (+3 PM por T$ 250, +6 PM por T$ 2.500...)."
   },
   {
    "cost": 5,
    "effect": "Alvo: objeto mundano: restaura todos os PV, respeitando os limites de tamanho e preço.",
    "requiresCircle": 3
   },
   {
    "cost": 9,
    "effect": "Como o anterior, mas também em itens mágicos."
   }
  ],
  "source": "JdA",
  "page": 210
 },
 {
  "id": "visao-mistica",
  "name": "Visão Mística",
  "tradition": "universal",
  "school": "Adivinhação",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Percebe auras mágicas.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Concede visão no escuro."
   },
   {
    "cost": 2,
    "effect": "Duração um dia."
   },
   {
    "cost": 2,
    "effect": "Também revela objetos e criaturas invisíveis como formas translúcidas."
   }
  ],
  "source": "JdA",
  "page": 211
 },
 {
  "id": "vitalidade-fantasma",
  "name": "Vitalidade Fantasma",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 1,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "instantânea",
  "description": "Concede PV temporários.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "PV temporários +1d10 (ou +1d10 de dano se a magia causar dano)."
   },
   {
    "cost": 5,
    "effect": "Esfera de 6m ao seu redor, Fortitude reduz à metade: 1d10 de trevas drena os vivos e vira PV temporários seus.",
    "requiresCircle": 2
   }
  ],
  "source": "JdA",
  "page": 211
 },
 {
  "id": "area-escorregadia",
  "name": "Área Escorregadia",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 1,
  "execution": "padrão",
  "range": "curto; Alvo ou Área: quadrado de 3m ou 1 objeto",
  "duration": "cena",
  "resistance": "Reflexos (veja texto)",
  "description": "Torna o piso escorregadio, derrubando criaturas ou fazendo objetos caírem.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Área +1 quadrado de 1,5m."
   },
   {
    "cost": 2,
    "effect": "CD de Acrobacia passa a 15."
   },
   {
    "cost": 5,
    "effect": "CD de Acrobacia passa a 20."
   }
  ],
  "source": "JdA",
  "page": 180
 },
 {
  "id": "aliado-animal",
  "name": "Aliado Animal",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "1 animal prestativo",
  "duration": "1 dia",
  "description": "Cria vínculo com um animal prestativo, que age como parceiro veterano.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvo: animal Minúsculo, duração 1 semana; ele vai sozinho levar um item a um local que você definir."
   },
   {
    "cost": 7,
    "effect": "O parceiro passa a ser de nível mestre.",
    "requiresCircle": 3
   },
   {
    "cost": 12,
    "effect": "Alvo: 2 animais, cada um parceiro de um tipo distinto; vale o limite normal de parceiros.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 178
 },
 {
  "id": "alterar-tamanho",
  "name": "Alterar Tamanho",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "1 objeto",
  "duration": "1 dia",
  "description": "Muda o tamanho de objetos, ou de uma criatura por toque, com efeitos nos atributos.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvos +1."
   },
   {
    "cost": 2,
    "effect": "Alcance toque, 1 criatura: ela cresce uma categoria e ganha Força +2; involuntário resiste com Fortitude."
   },
   {
    "cost": 3,
    "effect": "Alcance toque, 1 criatura: ela encolhe uma categoria e ganha Destreza +2; involuntário resiste com Fortitude.",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "Permanente, Fortitude anula: quem falha vira Minúsculo, com Força –5 e deslocamento 3m.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 179
 },
 {
  "id": "amarras-etereas",
  "name": "Amarras Etéreas",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura",
  "duration": "cena",
  "resistance": "Reflexos anula",
  "description": "Laços de energia agarram o alvo; podem ser quebrados com Atletismo ou por ataques.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvos +1."
   },
   {
    "cost": 2,
    "effect": "Um alvo ganha +1 laço (limitado pelo círculo máximo que você lança)."
   },
   {
    "cost": 3,
    "effect": "Cada laço cai com um ataque certeiro e, ao cair, dá 1d8+1 de essência na vítima.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 179
 },
 {
  "id": "aparencia-perfeita",
  "name": "Aparência Perfeita",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Eleva seu Carisma e dá bônus em Diplomacia e Enganação.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance toque e o alvo para 1 humanoide."
   }
  ],
  "source": "JdA",
  "page": 180
 },
 {
  "id": "augurio",
  "name": "Augúrio",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "completa",
  "range": "pessoal",
  "target": "você",
  "duration": "instantânea",
  "description": "Prevê se uma ação terá resultado bom, ruim ou ambos.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Execução 1 minuto: consulta uma divindade sobre um evento de até 1 dia; resposta em 2–6 num d6 do mestre.",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "Execução 10 min, duração 1 min: uma pergunta por rodada de sim/não/não sei, com chance de falha rolada pelo mestre.",
    "requiresCircle": 4
   },
   {
    "cost": 7,
    "effect": "Falha só com 1 num d12."
   },
   {
    "cost": 12,
    "effect": "Falha só com 1 num d20."
   }
  ],
  "source": "JdA",
  "page": 181
 },
 {
  "id": "bola-de-fogo",
  "name": "Bola de Fogo",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "area": "esfera com 6m de raio",
  "duration": "instantânea",
  "resistance": "Reflexos reduz à metade",
  "description": "Esfera que explode e fere todos na área.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +2d6."
   },
   {
    "cost": 2,
    "effect": "Cria uma esfera flamejante de 1,5m (cena) que dá 3d6 a quem dividir espaço; você a move 9m com ação de movimento."
   },
   {
    "cost": 3,
    "effect": "Duração 1 dia ou até descarregar: vira uma pedra flamejante arremessável que detona como reação, causando o dano da magia."
   }
  ],
  "source": "JdA",
  "page": 182
 },
 {
  "id": "campo-de-forca",
  "name": "Campo de Força",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Película que absorve dano.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Reação, instantânea: RD 30 contra o próximo dano."
   },
   {
    "cost": 3,
    "effect": "PV temporários ou RD sobem para 50.",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "PV temporários ou RD sobem para 70.",
    "requiresCircle": 4
   },
   {
    "cost": 7,
    "effect": "Alcance curto, duração sustentada: esfera imóvel ao redor de um alvo até Enorme; nada atravessa, mas dá para respirar.",
    "requiresCircle": 4
   },
   {
    "cost": 9,
    "effect": "Igual, mas o conteúdo fica sem peso e 1x por rodada você flutua a esfera 9m com ação livre.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 183
 },
 {
  "id": "camuflagem-ilusoria",
  "name": "Camuflagem Ilusória",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Distorce a imagem do alvo e dá camuflagem.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Duração sustentada; a falha da camuflagem leve sobe para 50%."
   },
   {
    "cost": 7,
    "effect": "Alcance curto e o alvo para criaturas escolhidas.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 183
 },
 {
  "id": "condicao",
  "name": "Condição",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "até 5 criaturas",
  "duration": "cena",
  "description": "Acompanha PV, condições e magias ativas de criaturas tocadas.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvos +1."
   },
   {
    "cost": 1,
    "effect": "Duração um dia."
   }
  ],
  "source": "JdA",
  "page": 185
 },
 {
  "id": "conjurar-mortos-vivos",
  "name": "Conjurar Mortos-Vivos",
  "tradition": "universal",
  "school": "Necromancia",
  "circle": 2,
  "execution": "completa",
  "range": "curto",
  "effect": "6 mortos-vivos",
  "duration": "sustentada",
  "description": "Levanta mortos-vivos para lutar a seu favor.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Mortos-vivos conjurados +1."
   },
   {
    "cost": 3,
    "effect": "Conjura carniçais em vez de esqueletos.",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "Conjura sombras em vez de esqueletos.",
    "requiresCircle": 4
   },
   {
    "cost": 2,
    "effect": "em vez de esqueletos, conjura soterrados (dano de frio e podem enredar).",
    "restriction": "Apenas Arcanos",
    "requiresCircle": 3,
    "source": "Ameaças"
   },
   {
    "cost": 3,
    "effect": "em vez de esqueletos, conjura fúrias de Tauron (voadoras, incorpóreas; dano de trevas e fogo).",
    "requiresCircle": 3,
    "source": "Ameaças"
   },
   {
    "cost": 3,
    "effect": "em vez de esqueletos, conjura guerreiros perpétuos (incorpóreos, dano de impacto duplo).",
    "restriction": "Apenas Devotos de Arsenal",
    "requiresCircle": 3,
    "source": "Ameaças"
   },
   {
    "cost": 3,
    "effect": "em vez de esqueletos, conjura zumbis peçonha (dano de trevas, veneno e atordoamento).",
    "restriction": "Apenas Devotos de Sszzaas",
    "requiresCircle": 3,
    "source": "Ameaças"
   }
  ],
  "source": "JdA",
  "page": 186
 },
 {
  "id": "controlar-fogo",
  "name": "Controlar Fogo",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "veja texto",
  "duration": "cena",
  "description": "Move, apaga ou aquece chamas e cria armas flamejantes.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Duração sustentada, Reflexos reduz à metade: labareda por rodada (ação de movimento) em alvo a curto alcance da chama, 4d6."
   },
   {
    "cost": 2,
    "effect": "Dano +1d6 (exceto no efeito chamejar)."
   },
   {
    "cost": 3,
    "effect": "Alvo: criatura de fogo/lava/magma, Fortitude parcial: falha leva a 0 PV; passar causa 5d6."
   }
  ],
  "source": "JdA",
  "page": 187
 },
 {
  "id": "controlar-madeira",
  "name": "Controlar Madeira",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "target": "1 objeto de madeira Grande ou menor",
  "duration": "cena",
  "description": "Reforça, molda ou deforma madeira.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Pessoal, 1 dia: você vira uma árvore Grande, sem falar nem agir, mas percebendo tudo; ser atacado dissipa."
   },
   {
    "cost": 3,
    "effect": "Quadrado de 9m, cena: a vegetação endurece e fere (1d6 de corte por 1,5m andado; terreno difícil)."
   },
   {
    "cost": 7,
    "effect": "Alvo pode ser Enorme ou menor.",
    "requiresCircle": 3
   },
   {
    "cost": 12,
    "effect": "Alvo pode ser Colossal ou menor.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 187
 },
 {
  "id": "cranio-voador-de-vladislav",
  "name": "Crânio Voador de Vladislav",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Crânio flutuante ataca um alvo causando dano.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +1d8+1."
   },
   {
    "cost": 2,
    "effect": "Alvos +1."
   }
  ],
  "source": "JdA",
  "page": 188
 },
 {
  "id": "circulo-da-justica",
  "name": "Círculo da Justiça",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 2,
  "execution": "completa",
  "range": "curto",
  "area": "esfera com 9m de raio",
  "duration": "1 dia",
  "resistance": "Vontade parcial",
  "description": "Impõe penalidades em Enganação, Furtividade e Ladinagem na área.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Execução padrão, pessoal, cena, sem resistência: torna visível o que for invisível em alcance curto (sem dissipar)."
   },
   {
    "cost": 3,
    "effect": "Penalidade nas perícias –10 se passar e –20 se falhar.",
    "requiresCircle": 4
   },
   {
    "cost": 7,
    "effect": "Duração permanente; exige balança de prata (T$ 5.000)."
   }
  ],
  "source": "JdA",
  "page": 183
 },
 {
  "id": "desespero-esmagador",
  "name": "Desespero Esmagador",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "area": "cone de 6m",
  "duration": "instantânea",
  "resistance": "Vontade parcial",
  "description": "Tira a vontade de lutar das criaturas na área.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "As condições impostas passam a ser debilitado e esmorecido."
   },
   {
    "cost": 3,
    "effect": "Afeta qualquer tipo de criatura."
   },
   {
    "cost": 3,
    "effect": "Quem falha também fica pasmo por 1 rodada (uma vez por cena).",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 190
 },
 {
  "id": "dissipar-magia",
  "name": "Dissipar Magia",
  "tradition": "universal",
  "school": "Abjuração",
  "circle": 2,
  "execution": "padrão",
  "range": "médio; Alvo ou Área: 1 criatura ou 1 objeto mágico ou esfera com 3m de raio",
  "duration": "instantânea",
  "description": "Encerra magias ativas num alvo ou área.",
  "enhancements": [
   {
    "cost": 12,
    "effect": "Esfera de 9m: disjunção, dissipando tudo na área e tornando mundanos por uma cena os itens mágicos que você não carrega (Vontade evita).",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 191
 },
 {
  "id": "enxame-de-pestes",
  "name": "Enxame de Pestes",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 2,
  "execution": "completa",
  "range": "médio",
  "effect": "1 enxame Médio (quadrado de 1,5m)",
  "duration": "sustentada. Resistência: Fortitude reduz à metade",
  "description": "Enxame que causa dano a cada rodada.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +1d12."
   },
   {
    "cost": 3,
    "effect": "Resistência Reflexos reduz à metade; enxame de criaturas maiores (gatos, kobolds...) causa 3d12 de corte, impacto ou perfuração."
   },
   {
    "cost": 5,
    "effect": "+1 enxame (não dividem espaço).",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "Reflexos reduz à metade; enxame elemental causa 5d12 de ácido, eletricidade, fogo ou frio.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 192
 },
 {
  "id": "esculpir-sons",
  "name": "Esculpir Sons",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura ou objeto",
  "duration": "cena",
  "resistance": "Vontade anula",
  "description": "Modifica os sons produzidos pelos alvos.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvos +1 (todos afetados da mesma forma)."
   }
  ],
  "source": "JdA",
  "page": 192
 },
 {
  "id": "flecha-acida",
  "name": "Flecha Ácida",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura ou objeto",
  "duration": "instantânea",
  "resistance": "Reflexos parcial",
  "description": "Projétil de ácido que fere e corrói equipamento.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Armadura ou escudo do alvo corroído perde 1 de bônus na Defesa até ser consertado."
   },
   {
    "cost": 2,
    "effect": "Redução na Defesa +1."
   },
   {
    "cost": 2,
    "effect": "Dano inicial e por rodada +1d6."
   }
  ],
  "source": "JdA",
  "page": 193
 },
 {
  "id": "fisico-divino",
  "name": "Físico Divino",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Dá bônus em atributos físicos.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Alcance curto e o alvo para criaturas escolhidas."
   },
   {
    "cost": 3,
    "effect": "O alvo ganha +2 nos três atributos físicos.",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "O alvo ganha +4 no atributo escolhido.",
    "requiresCircle": 4
   },
   {
    "cost": 12,
    "effect": "O alvo ganha +4 nos três atributos físicos.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 193
 },
 {
  "id": "globo-da-verdade-de-gwen",
  "name": "Globo da Verdade de Gwen",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "effect": "1 globo",
  "duration": "cena",
  "description": "Globo que mostra uma cena que você presenciou.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "O globo mostra cenas de até um mês atrás."
   },
   {
    "cost": 2,
    "effect": "Mostra cenas de até um ano atrás."
   },
   {
    "cost": 2,
    "effect": "Tocando um cadáver, o globo mostra a última cena que ele viu."
   },
   {
    "cost": 4,
    "effect": "Alcance longo, 10 globos, todos com a mesma cena."
   }
  ],
  "source": "JdA",
  "page": 194
 },
 {
  "id": "invisibilidade",
  "name": "Invisibilidade",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 2,
  "execution": "livre",
  "range": "pessoal",
  "target": "você",
  "duration": "1 rodada",
  "description": "Deixa você invisível por pouco tempo.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Execução padrão, toque, alvo: 1 criatura ou objeto Grande ou menor."
   },
   {
    "cost": 3,
    "effect": "Duração cena.",
    "requiresCircle": 3
   },
   {
    "cost": 3,
    "effect": "Duração sustentada: esfera de invisibilidade cobre o alvo e quem estiver a 3m (sem acumular com outros aprimoramentos).",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "Execução padrão, toque, 1 criatura: ação hostil não quebra a invisibilidade.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 195
 },
 {
  "id": "invocar-fagulha-elemental",
  "name": "Invocar Fagulha Elemental",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 2,
  "execution": "completa",
  "range": "curto",
  "effect": "familiar elemental",
  "duration": "sustentada",
  "description": "Cria um elemental Pequeno (ar, água, fogo ou terra) que age como familiar e não conta no limite de parceiros.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "o elemental fornece redução 10 contra o dano do seu tipo."
   },
   {
    "cost": 2,
    "effect": "em vez do normal, o elemental recebe a habilidade de dois familiares, um comum e um elemental."
   }
  ],
  "source": "Ameaças",
  "page": 404
 },
 {
  "id": "ligacao-telepatica",
  "name": "Ligação Telepática",
  "tradition": "arcana",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "2 criaturas voluntárias",
  "duration": "1 dia",
  "description": "Cria elo telepático entre duas ou mais criaturas.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvos +1."
   },
   {
    "cost": 3,
    "effect": "Alvo: 1 criatura: elo mental em que você vê e ouve pelo alvo (ação de movimento); involuntário suprime 1h com Vontade.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 197
 },
 {
  "id": "localizacao",
  "name": "Localização",
  "tradition": "arcana",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "area": "esfera com 90m de raio",
  "duration": "cena",
  "description": "Indica a direção de um objeto ou criatura escolhido.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Área multiplicada por 10."
   }
  ],
  "source": "JdA",
  "page": 197
 },
 {
  "id": "mapear",
  "name": "Mapear",
  "tradition": "arcana",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "superfície ou objeto plano, como uma mesa ou papel",
  "duration": "cena",
  "description": "Esboça um mapa dos arredores.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Alvo: 1 criatura, 1 hora: ela descobre o caminho mais direto para entrar ou sair de um lugar."
   }
  ],
  "source": "JdA",
  "page": 198
 },
 {
  "id": "marca-da-obediencia",
  "name": "Marca da Obediência",
  "tradition": "universal",
  "school": "Encantamento",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "resistance": "Vontade anula",
  "description": "Símbolo mágico que obriga o alvo a cumprir uma ordem.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Duração 1 dia; fora de combate, o teste de Vontade só pode ser refeito a cada hora.",
    "requiresCircle": 3
   },
   {
    "cost": 3,
    "effect": "Falha no teste de Vontade causa 3d6 de dano psíquico.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 198
 },
 {
  "id": "mente-divina",
  "name": "Mente Divina",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Dá bônus em atributos mentais.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Alcance curto e o alvo para criaturas escolhidas."
   },
   {
    "cost": 3,
    "effect": "O alvo ganha +2 nos três atributos mentais.",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "O alvo ganha +4 no atributo escolhido.",
    "requiresCircle": 4
   },
   {
    "cost": 12,
    "effect": "O alvo ganha +4 nos três atributos mentais.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 198
 },
 {
  "id": "metamorfose",
  "name": "Metamorfose",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Transforma o corpo do alvo.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "A forma ganha um sentido: faro, visão na penumbra ou visão no escuro."
   },
   {
    "cost": 3,
    "effect": "A forma ganha percepção às cegas.",
    "requiresCircle": 3
   },
   {
    "cost": 3,
    "effect": "Toque, 1 criatura, com resistência Vontade anula."
   },
   {
    "cost": 3,
    "effect": "Médio, Vontade anula: vira criatura ou objeto inofensivo, sem atacar, falar ou conjurar, com deslocamento 3m e Defesa reduzida.",
    "requiresCircle": 3
   },
   {
    "cost": 5,
    "effect": "Em formas não humanoides, pode usar Forma Selvagem Aprimorada.",
    "requiresCircle": 3
   },
   {
    "cost": 9,
    "effect": "Em formas não humanoides, pode usar Forma Selvagem Superior.",
    "requiresCircle": 4
   },
   {
    "cost": 12,
    "effect": "A cada turno o alvo pode trocar de forma como ação livre.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 198
 },
 {
  "id": "miasma-mefitico",
  "name": "Miasma Mefítico",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "area": "nuvem com 6m de raio",
  "duration": "instantânea",
  "resistance": "Fortitude (veja texto)",
  "description": "Nuvem que causa dano de ácido e enjoo.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +1d6."
   },
   {
    "cost": 3,
    "effect": "Dano passa a ser de trevas."
   }
  ],
  "source": "JdA",
  "page": 199
 },
 {
  "id": "momento-de-tormenta",
  "name": "Momento de Tormenta",
  "tradition": "universal",
  "school": "Convocação",
  "circle": 2,
  "execution": "completa",
  "range": "pessoal",
  "area": "cubo de 30m",
  "duration": "sustentada",
  "resistance": "veja texto",
  "description": "Nuvem rubra sobre a área; a cada turno você manifesta um de quatro fenômenos (chuva ácida, neblina venenosa, raios escarlates, pesadelos reais). Só quem já viu uma área de Tormenta pode aprender.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "aumenta o dano em +1 dado do mesmo tipo."
   },
   {
    "cost": 5,
    "effect": "além do normal, criaturas na área ficam alquebradas enquanto permanecerem nela."
   },
   {
    "cost": 5,
    "effect": "muda a área para círculo de 1km de raio.",
    "restriction": "Apenas Devotos de Aharadak"
   }
  ],
  "source": "Ameaças",
  "page": 404
 },
 {
  "id": "montaria-arcana",
  "name": "Montaria Arcana",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "effect": "criatura conjurada",
  "duration": "1 dia",
  "description": "Convoca um cavalo para montar.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Animais num alcance curto resistem com Vontade: passar = abalado na cena; falhar = apavorado 1d4 rodadas e depois abalado."
   },
   {
    "cost": 3,
    "effect": "Duração permanente; penalidade de –3 PM."
   },
   {
    "cost": 3,
    "effect": "Montaria uma categoria maior, carregando 2 (Enorme) ou 6 (Colossal); só um controla."
   },
   {
    "cost": 3,
    "effect": "O parceiro passa a nível mestre.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 199
 },
 {
  "id": "oracao",
  "name": "Oração",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 2,
  "execution": "padrão",
  "range": "curto; Alvos: todas as criaturas (veja texto)",
  "duration": "sustentada",
  "description": "Aliados ganham bônus e inimigos penalidades em testes e rolagens.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus +1 (limitado pelo círculo máximo que você lança)."
   },
   {
    "cost": 2,
    "effect": "Penalidades –1 (limitadas pelo círculo máximo que você lança)."
   },
   {
    "cost": 7,
    "effect": "Alcance médio.",
    "requiresCircle": 3
   },
   {
    "cost": 12,
    "effect": "Duração cena.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 200
 },
 {
  "id": "purificacao",
  "name": "Purificação",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "description": "Toque que remove condições prejudiciais.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Recupera também os PV perdidos por veneno."
   },
   {
    "cost": 2,
    "effect": "Remove todas as condições listadas em vez de uma."
   },
   {
    "cost": 3,
    "effect": "O alvo também larga item amaldiçoado que segure (a maldição permanece)."
   },
   {
    "cost": 7,
    "effect": "Dissipa também magias e efeitos prejudiciais de encantamento, necromancia e transmutação no alvo.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 202
 },
 {
  "id": "raio-solar",
  "name": "Raio Solar",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "area": "linha de 30m",
  "duration": "instantânea",
  "resistance": "Reflexos (veja texto)",
  "description": "Linha de luz que fere e ofusca.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano ou cura +1d8 (+1d12 contra mortos-vivos)."
   },
   {
    "cost": 3,
    "effect": "Vivos à escolha na área curam 4d8; os demais sofrem o dano normal."
   },
   {
    "cost": 3,
    "effect": "Quem falha fica cego 1d4 rodadas."
   }
  ],
  "source": "JdA",
  "page": 203
 },
 {
  "id": "refugio",
  "name": "Refúgio",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 2,
  "execution": "completa",
  "range": "curto",
  "effect": "domo com 6m de raio",
  "duration": "1 dia",
  "description": "Domo que abriga você e aliados.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "A borda do domo vira fumaça escura que bloqueia visão, audição e adivinhação de fora."
   },
   {
    "cost": 3,
    "effect": "Vira cabana para 10 Médios com descanso confortável (PV e PM = dobro do nível), com mobília básica."
   },
   {
    "cost": 3,
    "effect": "Vira espaço extradimensional para 10 Médios, com entrada desenhada em objeto fixo.",
    "requiresCircle": 3
   },
   {
    "cost": 9,
    "effect": "Vira mansão extradimensional para 100 Médios com dez servos fantasmas e descanso luxuoso (PV e PM = triplo do nível).",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 203
 },
 {
  "id": "relampago",
  "name": "Relâmpago",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "area": "linha de 30m",
  "duration": "instantânea",
  "resistance": "Reflexos reduz à metade",
  "description": "Raio elétrico que fere criaturas em linha.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +2d6."
   },
   {
    "cost": 3,
    "effect": "Alvo: criaturas escolhidas; um relâmpago por alvo, 6d6 de eletricidade.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 203
 },
 {
  "id": "rogar-maldicao",
  "name": "Rogar Maldição",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "sustentada",
  "resistance": "Fortitude anula",
  "description": "Impõe efeitos prejudiciais variados ao alvo.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Você escolhe +1 efeito de maldição.",
    "requiresCircle": 3
   },
   {
    "cost": 7,
    "effect": "Duração permanente, Fortitude parcial; passar só reduz a maldição a 1 rodada.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 204
 },
 {
  "id": "runa-de-protecao",
  "name": "Runa de Proteção",
  "tradition": "universal",
  "school": "Abjuração",
  "circle": 2,
  "execution": "1 hora",
  "range": "toque",
  "target": "uma área de 6m de raio",
  "duration": "permanente até ser descarregada. Resistência: varia (veja o texto)",
  "description": "Runa que guarda uma passagem ou objeto.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Dano +2d6."
   },
   {
    "cost": 1,
    "effect": "Pessoal: escreve em seu corpo uma magia de 1º círculo (ação padrão ou menos) para disparar sob condição que você definir."
   },
   {
    "cost": 3,
    "effect": "Igual, mas aceita magia de 2º círculo.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 204
 },
 {
  "id": "salto-dimensional",
  "name": "Salto Dimensional",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "você",
  "duration": "instantânea",
  "description": "Teletransporta você e outros a um ponto no alcance.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance médio."
   },
   {
    "cost": 1,
    "effect": "Alvo: você e 1 voluntário (repetível, tocando todos os alvos)."
   },
   {
    "cost": 2,
    "effect": "Execução reação: +5 na Defesa e Reflexos contra um ataque iminente e depois salta para espaço adjacente."
   },
   {
    "cost": 3,
    "effect": "Alcance longo."
   }
  ],
  "source": "JdA",
  "page": 205
 },
 {
  "id": "servos-invisiveis",
  "name": "Servos Invisíveis",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 2,
  "execution": "padrão",
  "range": "longo",
  "effect": "criaturas conjuradas",
  "duration": "1 cena",
  "description": "Seres invisíveis executam tarefas para você.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Servos conjurados +1."
   },
   {
    "cost": 3,
    "effect": "Os servos fazem uma tarefa por você: passam em teste de perícia com CD até seu nível +2 por servo.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 206
 },
 {
  "id": "silencio",
  "name": "Silêncio",
  "tradition": "divina",
  "school": "Ilusão",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "area": "esfera com 6m de raio",
  "duration": "sustentada",
  "description": "Área onde nenhum som é ouvido e magias não são lançadas.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvo: 1 objeto, que emana silêncio num raio de 3m (involuntário anula com Vontade)."
   },
   {
    "cost": 2,
    "effect": "Duração cena: nenhum som sai da área, mas quem está dentro fala, ouve e conjura normalmente."
   }
  ],
  "source": "JdA",
  "page": 206
 },
 {
  "id": "soco-de-arsenal",
  "name": "Soco de Arsenal",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 2,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Golpe de impacto que empurra o alvo.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Pessoal, cena, sem resistência: seu alcance corpo a corpo natural aumenta em 3m."
   },
   {
    "cost": 2,
    "effect": "Dano +1d6."
   },
   {
    "cost": 4,
    "effect": "Empurrão +3m."
   },
   {
    "cost": 5,
    "effect": "Dano passa a ser de essência."
   }
  ],
  "source": "JdA",
  "page": 206
 },
 {
  "id": "sopro-das-uivantes",
  "name": "Sopro das Uivantes",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "area": "cone de 9m",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Cone gélido que fere e empurra.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano de frio +2d6."
   },
   {
    "cost": 3,
    "effect": "Tamanho máximo das criaturas afetadas +1 categoria.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "sussurros-insanos",
  "name": "Sussurros Insanos",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "1 humanoide",
  "duration": "cena",
  "resistance": "Vontade anula",
  "description": "Deixa o alvo confuso.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvos +1."
   },
   {
    "cost": 3,
    "effect": "Alvo: 1 criatura."
   },
   {
    "cost": 12,
    "effect": "Alvo: criaturas escolhidas.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "tempestade-divina",
  "name": "Tempestade Divina",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 2,
  "execution": "completa",
  "range": "longo",
  "area": "cilindro com 15m de raio e 15m de altura",
  "duration": "sustentada",
  "description": "Impõe penalidades e permite chamar raios.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "1x por rodada, ação padrão derruba um raio em alvo da área: 3d8 de eletricidade (Reflexos reduz à metade)."
   },
   {
    "cost": 2,
    "effect": "Dano dos raios +1d8."
   },
   {
    "cost": 3,
    "effect": "Chuva grossa revela invisíveis, deixa Médios ou menores lentos e derruba voadores que falham em Atletismo."
   },
   {
    "cost": 3,
    "effect": "Granizo causa 2d6 por rodada."
   },
   {
    "cost": 3,
    "effect": "Neve causa 2d6 de frio no início dos turnos de quem está na área."
   },
   {
    "cost": 3,
    "effect": "Área: cilindro com 90m de raio e 90m de altura."
   }
  ],
  "source": "JdA",
  "page": 208
 },
 {
  "id": "toque-vampirico",
  "name": "Toque Vampírico",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Fortitude reduz à metade",
  "description": "Toque que fere e rouba PV.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Sem resistência; junto da execução, ataque corpo a corpo que soma dano e cura você pela metade do dano da magia."
   },
   {
    "cost": 2,
    "effect": "Dano +2d6."
   },
   {
    "cost": 2,
    "effect": "Pessoal, cena: a cada rodada (ação padrão) toca 1 criatura por 3d6 e recupera metade do dano em PV.",
    "requiresCircle": 3
   }
  ],
  "source": "JdA",
  "page": 209
 },
 {
  "id": "velocidade",
  "name": "Velocidade",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 2,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "sustentada",
  "description": "Alvo ganha ações adicionais.",
  "enhancements": [
   {
    "cost": 0,
    "effect": "Duração cena; a ação adicional é só de movimento (uma extra por turno por Velocidade)."
   },
   {
    "cost": 7,
    "effect": "Alvo: criaturas escolhidas no alcance.",
    "requiresCircle": 4
   },
   {
    "cost": 7,
    "effect": "Pessoal: a mente também acelera e a ação adicional serve para lançar magias e ativar engenhocas.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 210
 },
 {
  "id": "vestimenta-da-fe",
  "name": "Vestimenta da Fé",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 2,
  "execution": "padrão",
  "range": "toque",
  "target": "1 armadura, escudo ou vestuário",
  "duration": "1 dia",
  "description": "Roupa, armadura ou escudo ganha bônus na Defesa.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "O objeto dá o mesmo bônus em resistência.",
    "requiresCircle": 3
   },
   {
    "cost": 4,
    "effect": "Bônus +1."
   },
   {
    "cost": 7,
    "effect": "O objeto também dá redução de dano 5.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 210
 },
 {
  "id": "voz-divina",
  "name": "Voz Divina",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 2,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Conversa com criaturas, plantas, rochas e cadáveres.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Dá vida breve a um cadáver, que responde perguntas de forma curta e enigmática (uma vez por corpo)."
   },
   {
    "cost": 1,
    "effect": "Fala com plantas e rochas, que dão respostas simples por terem percepção limitada."
   }
  ],
  "source": "JdA",
  "page": 211
 },
 {
  "id": "anular-a-luz",
  "name": "Anular a Luz",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "area": "esfera com 6m de raio",
  "duration": "ver texto",
  "description": "Onda sombria que dissipa magias, dá Defesa a aliados e enjoa inimigos.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus na Defesa +1."
   },
   {
    "cost": 4,
    "effect": "Dissipa magias de até 4º círculo.",
    "requiresCircle": 4
   },
   {
    "cost": 9,
    "effect": "Dissipa magias de até 5º círculo.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 180
 },
 {
  "id": "banimento",
  "name": "Banimento",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 3,
  "execution": "1d3+1 rodadas",
  "range": "curto",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Vontade parcial",
  "description": "Devolve seres de outros planos e destrói mortos-vivos.",
  "enhancements": [
   {
    "cost": 0,
    "effect": "Sem resistência: devolve de imediato uma criatura convocada ao plano de origem."
   }
  ],
  "source": "JdA",
  "page": 182
 },
 {
  "id": "coluna-de-chamas",
  "name": "Coluna de Chamas",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 3,
  "execution": "padrão",
  "range": "longo",
  "area": "cilindro com 3m de raio e 30m de altura",
  "duration": "instantânea",
  "resistance": "Reflexos reduz à metade",
  "description": "Luz e fogo caem do céu sobre os inimigos.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Dano de fogo +1d6."
   },
   {
    "cost": 1,
    "effect": "Dano de luz +1d6."
   }
  ],
  "source": "JdA",
  "page": 184
 },
 {
  "id": "comunhao-com-a-natureza",
  "name": "Comunhão com a Natureza",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 3,
  "execution": "completa",
  "range": "pessoal",
  "target": "você",
  "duration": "1 dia",
  "description": "Concede dados de auxílio para somar em testes de perícia.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Execução 1 minuto, instantânea: obtém 1d4+1 informações sobre o terreno e seres da região natural onde está."
   },
   {
    "cost": 3,
    "effect": "Dados de auxílio +2."
   },
   {
    "cost": 4,
    "effect": "Dados de auxílio passam a d6."
   },
   {
    "cost": 8,
    "effect": "Dados de auxílio passam a d8."
   }
  ],
  "source": "JdA",
  "page": 184
 },
 {
  "id": "contato-extraplanar",
  "name": "Contato Extraplanar",
  "tradition": "arcana",
  "school": "Adivinhação",
  "circle": 3,
  "execution": "completa",
  "range": "pessoal",
  "target": "você",
  "duration": "1 dia",
  "description": "Negocia com seres de outros planos em troca de ajuda.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dados de auxílio +1."
   },
   {
    "cost": 8,
    "effect": "Dados de auxílio viram d12; um 12 faz a entidade drenar 2 PM seus.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 186
 },
 {
  "id": "controlar-terra",
  "name": "Controlar Terra",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 3,
  "execution": "padrão",
  "range": "longo",
  "area": "9 cubos com 1,5m de lado",
  "duration": "instantânea",
  "resistance": "veja texto",
  "description": "Amolece, molda ou endurece terra, pedra e similares.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "+2 cubos de 1,5m."
   },
   {
    "cost": 1,
    "effect": "Pessoal, 1 dia: você e o equipamento se fundem a uma superfície de pedra, terra, argila ou areia adjacente."
   }
  ],
  "source": "JdA",
  "page": 188
 },
 {
  "id": "controlar-agua",
  "name": "Controlar Água",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 3,
  "execution": "padrão",
  "range": "longo",
  "area": "esfera com 30m de raio",
  "duration": "cena",
  "resistance": "veja texto",
  "description": "Altera o estado e o nível de um corpo d'água.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +2d8."
   }
  ],
  "source": "JdA",
  "page": 186
 },
 {
  "id": "convocacao-instantanea",
  "name": "Convocação Instantânea",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 3,
  "execution": "padrão",
  "range": "ilimitado",
  "target": "1 objeto de até 2 espaços",
  "duration": "instantânea",
  "description": "Traz às suas mãos um objeto previamente marcado.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Até 1h depois, ação de movimento devolve o objeto ao lugar de origem."
   },
   {
    "cost": 1,
    "effect": "Alvo: baú Médio, permanente, sacrifício de 1 PM: guarda até 20 espaços no Éter, aceitando qualquer tamanho."
   },
   {
    "cost": 2,
    "effect": "Alvos +1."
   },
   {
    "cost": 2,
    "effect": "Alvo: objeto de até 10 espaços; se for grande demais, aparece num espaço adjacente."
   }
  ],
  "source": "JdA",
  "page": 188
 },
 {
  "id": "despertar-consciencia",
  "name": "Despertar Consciência",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 3,
  "execution": "completa",
  "range": "toque",
  "target": "1 animal ou planta",
  "duration": "1 dia",
  "description": "Dá consciência a plantas e animais, que viram parceiros.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Alvo: escultura mundana inanimada, com características de construto."
   },
   {
    "cost": 4,
    "effect": "Duração permanente; penalidade de –3 PM."
   }
  ],
  "source": "JdA",
  "page": 190
 },
 {
  "id": "dificultar-deteccao",
  "name": "Dificultar Detecção",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 3,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura ou objeto",
  "duration": "1 dia",
  "description": "Esconde criatura ou objeto de detecção e vidência.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Área cubo de 9m: tudo dentro recebe o efeito enquanto permanecer."
   },
   {
    "cost": 4,
    "effect": "Duração 1 semana."
   }
  ],
  "source": "JdA",
  "page": 190
 },
 {
  "id": "dispersar-as-trevas",
  "name": "Dispersar as Trevas",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "area": "esfera com 6m de raio",
  "duration": "veja texto",
  "description": "Dissipa magias, protege aliados e cega inimigos.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus nas resistências +1."
   },
   {
    "cost": 4,
    "effect": "Alcance curto, alvo 1 criatura, cena: fica imune a efeitos de trevas."
   },
   {
    "cost": 4,
    "effect": "Dissipa magias de até 4º círculo.",
    "requiresCircle": 4
   },
   {
    "cost": 9,
    "effect": "Dissipa magias de até 5º círculo.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 191
 },
 {
  "id": "enxame-rubro-de-ichabod",
  "name": "Enxame Rubro de Ichabod",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "effect": "1 enxame Grande (quadrado de 3m)",
  "duration": "sustentada",
  "resistance": "Reflexos reduz à metade",
  "description": "Massa rastejante de demônios da Tormenta invade a área.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Quem falha em Reflexos fica agarrado; escapa com Acrobacia ou Atletismo (ação padrão) ou se você mover o enxame."
   },
   {
    "cost": 2,
    "effect": "Dano +1d12."
   },
   {
    "cost": 2,
    "effect": "Dano trevas."
   },
   {
    "cost": 3,
    "effect": "O enxame vira Enorme (quadrado de 6m)."
   },
   {
    "cost": 3,
    "effect": "Enxame voa 18m e ocupa um cubo."
   },
   {
    "cost": 4,
    "effect": "Parasitas geram novos enxames: no início do turno, 5 ou 6 em 1d6 cria outro adjacente; você move todos com uma ação de movimento.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 192
 },
 {
  "id": "erupcao-glacial",
  "name": "Erupção Glacial",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "area": "quadrado de 6m de lado",
  "duration": "instantânea",
  "resistance": "Reflexos parcial",
  "description": "Estacas de gelo brotam do chão, ferindo e derrubando.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Dano de frio +2d6 e de corte +2d6."
   },
   {
    "cost": 4,
    "effect": "Cilindro de 6m de raio e 6m de altura, sustentada: tempestade de granizo dá 3d6 de impacto e 3d6 de frio sem teste, com camuflagem.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 192
 },
 {
  "id": "ferver-sangue",
  "name": "Ferver Sangue",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 3,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "sustentada",
  "resistance": "Fortitude parcial",
  "description": "Aquece o sangue de uma criatura até ferir.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +1d8."
   },
   {
    "cost": 9,
    "effect": "Alvo: criaturas escolhidas.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 193
 },
 {
  "id": "globo-de-invulnerabilidade",
  "name": "Globo de Invulnerabilidade",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Esfera que bloqueia magias de 1º e 2º círculos.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Efeito: afetar magias de até 3º círculo.",
    "requiresCircle": 4
   },
   {
    "cost": 9,
    "effect": "Efeito: afetar magias de até 4º círculo.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 194
 },
 {
  "id": "heroismo",
  "name": "Heroísmo",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 3,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Imuniza contra medo e dá bônus contra inimigos mais fortes.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "O bônus passa a +6."
   }
  ],
  "source": "JdA",
  "page": 194
 },
 {
  "id": "ilusao-lacerante",
  "name": "Ilusão Lacerante",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "area": "cubo de 9m",
  "duration": "sustentada",
  "resistance": "Vontade anula",
  "description": "Ilusão perigosa capaz de causar dano de verdade.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Dano +2d6."
   },
   {
    "cost": 4,
    "effect": "Área: um cubo de 90m.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 195
 },
 {
  "id": "imobilizar",
  "name": "Imobilizar",
  "tradition": "universal",
  "school": "Encantamento",
  "circle": 3,
  "execution": "padrão",
  "range": "curto",
  "target": "1 humanoide ou animal",
  "duration": "cena",
  "resistance": "Vontade parcial",
  "description": "Deixa o alvo lento ou paralisado.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvo: 1 espírito."
   },
   {
    "cost": 2,
    "effect": "Alvos +1."
   },
   {
    "cost": 3,
    "effect": "Alvo: 1 criatura.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 195
 },
 {
  "id": "lanca-ignea-de-aleph",
  "name": "Lança Ígnea de Aleph",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Reflexos parcial",
  "description": "Projétil de magma que explode e queima por rodadas.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Dano inicial +2d6 e das chamas +1d6."
   },
   {
    "cost": 4,
    "effect": "Duração cena ou até descarregar: quatro dardos de lava ao seu lado; um por rodada (ação livre) dispara com o efeito normal.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 196
 },
 {
  "id": "lendas-e-historias",
  "name": "Lendas e Histórias",
  "tradition": "universal",
  "school": "Adivinhação",
  "circle": 3,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura, objeto ou local",
  "duration": "sustentada",
  "description": "Revela detalhes sobre criaturas, objetos e lugares.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Execução 1 dia, alcance ilimitado, exige cuba de ouro com água e ingredientes (T$ 1.000); precisa de alguma informação do alvo."
   }
  ],
  "source": "JdA",
  "page": 196
 },
 {
  "id": "manto-de-sombras",
  "name": "Manto de Sombras",
  "tradition": "universal",
  "school": "Ilusão",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Cobre você de sombras com vários efeitos.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Alcance toque e o alvo para 1 criatura.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 197
 },
 {
  "id": "miragem",
  "name": "Miragem",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 3,
  "execution": "padrão",
  "range": "longo",
  "area": "cubo de até 90m de lado",
  "duration": "1 dia",
  "resistance": "Vontade desacredita",
  "description": "Altera uma área com ilusão.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Também altera a aparência de criaturas escolhidas na área (como Disfarce Ilusório)."
   },
   {
    "cost": 9,
    "effect": "Duração permanente, exige pó de diamante (T$ 1.000).",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 199
 },
 {
  "id": "missao-divina",
  "name": "Missão Divina",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 3,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "1 semana ou até ser descarregada",
  "resistance": "Vontade anula (veja texto) Esta magia obriga o alvo a cumprir uma tarefa a sua escolha. Ela dura uma semana ou até o alvo cumprir a tarefa, o que vier primeiro. O alvo pode recusar a missão — mas, no fim de cada dia em que não se esforçar para cumprir a tarefa, deve fazer um teste de Vontade; se falhar, sofre uma penalidade cumulativa de –2 em todos os testes e rolagens",
  "description": "Alvo cumpre uma tarefa ou sofre penalidades em testes.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Toque, permanente, penalidade de –1 PM: marca na pele que reage a um tipo de ação (em geral transgredir as Obrigações do alvo)."
   },
   {
    "cost": 4,
    "effect": "Duração 1 ano ou até ser descarregada."
   }
  ],
  "source": "JdA",
  "page": 199
 },
 {
  "id": "muralha-elemental",
  "name": "Muralha Elemental",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "effect": "muralha de energia",
  "duration": "cena. Resistência: veja texto",
  "description": "Muro de fogo ou gelo.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano por atravessar +2d6."
   },
   {
    "cost": 2,
    "effect": "Comprimento +15m e altura +3m (máximo 60m x 9m)."
   },
   {
    "cost": 4,
    "effect": "Duração sustentada; nova opção Essência: muro invisível e indestrutível, que nem incorpóreos atravessam (teletransporte ignora).",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 200
 },
 {
  "id": "pele-de-pedra",
  "name": "Pele de Pedra",
  "tradition": "universal",
  "school": "Transmutação",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Endurece sua pele e concede redução de dano.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance toque e o alvo para 1 criatura."
   },
   {
    "cost": 4,
    "effect": "Duração um dia."
   },
   {
    "cost": 4,
    "effect": "Pele de aço: redução de dano 10.",
    "requiresCircle": 4
   },
   {
    "cost": 4,
    "effect": "Toque, 1 criatura, 1d4 rodadas, Fortitude anula: o alvo vira uma estátua inerte com os mesmos PV.",
    "requiresCircle": 4
   },
   {
    "cost": 9,
    "effect": "Duração permanente.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 201
 },
 {
  "id": "poeira-da-podridao",
  "name": "Poeira da Podridão",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "area": "nuvem com 6m de raio",
  "duration": "cena",
  "resistance": "Fortitude (veja texto)",
  "description": "Nuvem de dano de trevas que bloqueia magias de cura.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +1d8+4."
   }
  ],
  "source": "JdA",
  "page": 201
 },
 {
  "id": "potencia-divina",
  "name": "Potência Divina",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Você cresce e ganha Força e redução de dano, mas não conjura.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus de Força +1."
   },
   {
    "cost": 5,
    "effect": "RD +5."
   },
   {
    "cost": 2,
    "effect": "Toque, 1 criatura; falha se vocês não cultuarem o mesmo deus."
   }
  ],
  "source": "JdA",
  "page": 201
 },
 {
  "id": "protecao-contra-magia",
  "name": "Proteção contra Magia",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 3,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Bônus em resistência contra magias.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Bônus passa a +10.",
    "requiresCircle": 4
   },
   {
    "cost": 4,
    "effect": "Alvo imune a uma escola de magia à sua escolha."
   },
   {
    "cost": 9,
    "effect": "Alvo imune a duas escolas de magia à sua escolha."
   }
  ],
  "source": "JdA",
  "page": 202
 },
 {
  "id": "selo-de-mana",
  "name": "Selo de Mana",
  "tradition": "universal",
  "school": "Encantamento",
  "circle": 3,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "resistance": "Vontade parcial",
  "description": "Impede o alvo de gastar PM.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Alcance curto e o alvo para criaturas escolhidas dentro do alcance.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 205
 },
 {
  "id": "servo-divino",
  "name": "Servo Divino",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 3,
  "execution": "padrão",
  "range": "curto",
  "effect": "criatura conjurada",
  "duration": "cena ou até ser descarregada",
  "description": "Espírito faz uma tarefa mediante pagamento.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Duração 1 dia ou até descarregar: tarefa de até um dia; pagamento sobe a T$ 500."
   },
   {
    "cost": 9,
    "effect": "Duração 1 semana ou até descarregar: tarefa de até uma semana; pagamento sobe a T$ 1.000."
   }
  ],
  "source": "JdA",
  "page": 205
 },
 {
  "id": "servo-morto-vivo",
  "name": "Servo Morto-Vivo",
  "tradition": "universal",
  "school": "Necromancia",
  "circle": 3,
  "execution": "completa",
  "range": "toque",
  "target": "1 cadáver",
  "duration": "instantânea",
  "description": "Cria um parceiro morto-vivo.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Exige pó de ônix negro (T$ 500); cria um carniçal, parceiro veterano (ajudante, atirador, combatente, fortão ou guardião)."
   },
   {
    "cost": 3,
    "effect": "Exige pó de ônix negro (T$ 500); cria uma sombra, parceira veterana (assassino, combatente ou perseguidor)."
   },
   {
    "cost": 7,
    "effect": "Exige ferramentas de embalsamar (T$ 1.000); cria uma múmia, parceira mestre (ajudante, destruidor, guardião ou médico).",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 206
 },
 {
  "id": "sopro-da-salvacao",
  "name": "Sopro da Salvação",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "area": "cone de 9m",
  "duration": "instantânea",
  "description": "Cone que cura aliados e limpa condições.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Cura +1d8+2."
   },
   {
    "cost": 4,
    "effect": "Aliado com PV negativos vai a 0 antes de receber a cura."
   },
   {
    "cost": 4,
    "effect": "Remove todas as condições listadas."
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "telecinesia",
  "name": "Telecinesia",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "target": "veja texto",
  "duration": "sustentada ou instantânea (veja texto)",
  "description": "Move e arremessa criaturas e objetos com a mente.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Tamanho máximo da criatura +1 categoria, ou o dobro de espaços do objeto."
   }
  ],
  "source": "JdA",
  "page": 208
 },
 {
  "id": "teletransporte",
  "name": "Teletransporte",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 3,
  "execution": "padrão",
  "range": "toque",
  "target": "até 5 criaturas voluntárias",
  "duration": "instantânea",
  "description": "Leva você e outros a um destino instantaneamente.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvos +5."
   },
   {
    "cost": 2,
    "effect": "Leva os alvos ao seu santuário, local preparado (ritual de um dia), sem limite de distância no mesmo plano."
   },
   {
    "cost": 9,
    "effect": "Execução completa, cena, sacrifício de 1 PM: círculo de 1,5m que transporta quem pisar a um destino definido ao lançar, em qualquer mundo.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 208
 },
 {
  "id": "tentaculos-de-trevas",
  "name": "Tentáculos de Trevas",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 3,
  "execution": "padrão",
  "range": "médio",
  "area": "esfera com 6m de raio",
  "duration": "cena",
  "description": "Tentáculos atacam e agarram criaturas na área.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Raio da área +3m."
   },
   {
    "cost": 2,
    "effect": "Dano dos tentáculos +2d6."
   }
  ],
  "source": "JdA",
  "page": 209
 },
 {
  "id": "transformacao-de-guerra",
  "name": "Transformação de Guerra",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Você ganha força de combate superior, mas perde a conjuração.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus em Defesa, ataque e dano corpo a corpo +1 e PV temporários +10."
   },
   {
    "cost": 2,
    "effect": "Exige barra de adamante (T$ 100): forma metálica com RD 10, imune a atordoamento, cansaço, encantamento, veneno e trevas; não respira."
   }
  ],
  "source": "JdA",
  "page": 210
 },
 {
  "id": "viagem-arborea",
  "name": "Viagem Arbórea",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 3,
  "execution": "completa",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Teletransporta-se usando árvores e plantas.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Toque, até 5 criaturas, instantânea: entram em planta Média ou maior e saem em outra a até 100km."
   }
  ],
  "source": "JdA",
  "page": 210
 },
 {
  "id": "videncia",
  "name": "Vidência",
  "tradition": "universal",
  "school": "Adivinhação",
  "circle": 3,
  "execution": "completa",
  "range": "ilimitado",
  "target": "1 criatura",
  "duration": "sustentada",
  "resistance": "Vontade anula",
  "description": "Vê e ouve o entorno de uma criatura.",
  "enhancements": [],
  "source": "JdA",
  "page": 211
 },
 {
  "id": "voo",
  "name": "Voo",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 3,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Concede deslocamento de voo 12m.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance toque e o alvo para 1 criatura."
   },
   {
    "cost": 4,
    "effect": "Duração um dia.",
    "requiresCircle": 4
   },
   {
    "cost": 4,
    "effect": "Alcance curto e o alvo para até 10 criaturas.",
    "requiresCircle": 4
   }
  ],
  "source": "JdA",
  "page": 211
 },
 {
  "id": "ancora-dimensional",
  "name": "Âncora Dimensional",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 3,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura ou objeto",
  "duration": "cena",
  "description": "Impede qualquer movimento planar do alvo.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alcance médio, esfera de 3m de raio, criaturas à escolha."
   },
   {
    "cost": 2,
    "effect": "Em vez disso, um fio de energia prende o alvo a um ponto fixo e ele não se afasta mais de 3m; fio com 20 PV e RD 20."
   },
   {
    "cost": 4,
    "effect": "Cria uma corrente em vez do fio: 20 PV e RD 40."
   },
   {
    "cost": 4,
    "effect": "Área cubo de 9m, permanente, exige chave de esmeralda (T$ 2.000): bloqueia qualquer movimento planar de entrada e saída."
   },
   {
    "cost": 9,
    "effect": "Alcance médio, esfera de 3m: o fio prende todos os alvos ao centro."
   }
  ],
  "source": "JdA",
  "page": 179
 },
 {
  "id": "alterar-memoria",
  "name": "Alterar Memória",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 4,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Vontade anula",
  "description": "Modifica ou apaga as lembranças recentes do alvo.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alcance pessoal, alvo: cone de 4,5m."
   },
   {
    "cost": 5,
    "effect": "Pode alterar ou apagar as memórias das últimas 24 horas."
   }
  ],
  "source": "JdA",
  "page": 179
 },
 {
  "id": "animar-objetos",
  "name": "Animar Objetos",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "target": "até 8 objetos Minúsculos ou Pequenos, 4 objetos Médios, 2 objetos Grandes ou 1 objeto Enorme",
  "duration": "cena",
  "description": "Objetos inanimados viram parceiros temporários sob seu comando.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Duração permanente, exige prataria (T$ 1.000); até metade do seu nível em objetos animados."
   }
  ],
  "source": "JdA",
  "page": 179
 },
 {
  "id": "assassino-fantasmagorico",
  "name": "Assassino Fantasmagórico",
  "tradition": "arcana",
  "school": "Necromancia",
  "circle": 4,
  "execution": "padrão",
  "range": "longo",
  "target": "1 criatura",
  "duration": "cena, até ser descarregada",
  "resistance": "Vontade anula, Fortitude parcial",
  "description": "Fantasma persegue o alvo para matá-lo.",
  "enhancements": [],
  "source": "JdA",
  "page": 181
 },
 {
  "id": "campo-antimagia",
  "name": "Campo Antimagia",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 4,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Barreira que suprime todos os efeitos mágicos.",
  "enhancements": [],
  "source": "JdA",
  "page": 183
 },
 {
  "id": "conceder-milagre",
  "name": "Conceder Milagre",
  "tradition": "divina",
  "school": "Encantamento",
  "circle": 4,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "permanente até ser descarregada",
  "description": "Deixa o alvo lançar uma magia de até 2º círculo.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Magia concedida de até 3º círculo; penalidade de PM –6."
   }
  ],
  "source": "JdA",
  "page": 184
 },
 {
  "id": "conjurar-elemental",
  "name": "Conjurar Elemental",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 4,
  "execution": "completa",
  "range": "médio",
  "effect": "parceiro elemental",
  "duration": "sustentada",
  "description": "Convoca um elemental como parceiro.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "O elemental vira Enorme e recebe dois tipos de parceiro do seu elemento."
   },
   {
    "cost": 5,
    "effect": "Convoca um elemental de cada tipo, cada um auxiliando você ou um aliado.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 185
 },
 {
  "id": "controlar-a-gravidade",
  "name": "Controlar a Gravidade",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "area": "cubo de 12m de lado",
  "duration": "sustentada",
  "description": "Altera a gravidade numa área.",
  "enhancements": [],
  "source": "JdA",
  "page": 186
 },
 {
  "id": "controlar-o-clima",
  "name": "Controlar o Clima",
  "tradition": "divina",
  "school": "Transmutação",
  "circle": 4,
  "execution": "completa",
  "range": "2km",
  "area": "esfera com 2km de raio",
  "duration": "4d12 horas",
  "description": "Muda o clima da região.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Área de raio 3km, duração 1d4 dias.",
    "restriction": "Apenas Druidas"
   }
  ],
  "source": "JdA",
  "page": 187
 },
 {
  "id": "circulo-da-restauracao",
  "name": "Círculo da Restauração",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 4,
  "execution": "padrão",
  "range": "curto",
  "area": "esfera com 3m de raio",
  "duration": "5 rodadas",
  "description": "Círculo luminoso que regenera PV e PM.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Regeneração de PV +1d8+1."
   }
  ],
  "source": "JdA",
  "page": 184
 },
 {
  "id": "colera-de-azgher",
  "name": "Cólera de Azgher",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "area": "esfera com 6m de raio",
  "duration": "instantânea. Resistência: Reflexos parcial",
  "description": "Explosão solar que cega, incendeia e fere.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +2d6 (+2d8 contra mortos-vivos)."
   },
   {
    "cost": 2,
    "effect": "Área +6m de raio."
   },
   {
    "cost": 5,
    "effect": "Dissipa as magias de necromancia ativas na área.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 184
 },
 {
  "id": "cupula-de-repulsao",
  "name": "Cúpula de Repulsão",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 4,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "resistance": "Vontade anula",
  "description": "Campo invisível que mantém afastado um tipo de criatura.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Ninguém se aproxima a menos de 4,5m de você."
   },
   {
    "cost": 5,
    "effect": "Criaturas afetadas também resistem ao usar ataque ou efeito à distância contra você; quem falha tem o efeito desviado.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 189
 },
 {
  "id": "desintegrar",
  "name": "Desintegrar",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura ou objeto",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Raio que reduz o alvo a pó.",
  "enhancements": [
   {
    "cost": 4,
    "effect": "Dano total +2d12 e dano mínimo +1d12."
   }
  ],
  "source": "JdA",
  "page": 190
 },
 {
  "id": "duplicata-ilusoria",
  "name": "Duplicata Ilusória",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "effect": "cópia ilusória",
  "duration": "cena",
  "description": "Projeção que repete suas ações e movimentos.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Cria mais uma cópia."
   }
  ],
  "source": "JdA",
  "page": 191
 },
 {
  "id": "explosao-caleidoscopica",
  "name": "Explosão Caleidoscópica",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 4,
  "execution": "padrão",
  "range": "curto",
  "area": "esfera com 6m de raio",
  "duration": "instantânea. Resistência: Fortitude parcial",
  "description": "Explosão de luz e som que incapacita os alvos.",
  "enhancements": [],
  "source": "JdA",
  "page": 193
 },
 {
  "id": "forma-eterea",
  "name": "Forma Etérea",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 4,
  "execution": "completa",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Torna você etéreo durante a magia.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Alcance toque, até 5 criaturas voluntárias de mãos dadas (podem se soltar depois).",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 193
 },
 {
  "id": "guardiao-divino",
  "name": "Guardião Divino",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 4,
  "execution": "padrão",
  "range": "curto",
  "effect": "elemental de luz invocado",
  "duration": "cena ou até ser descarregado",
  "description": "Elemental de luz que cura os aliados.",
  "enhancements": [],
  "source": "JdA",
  "page": 194
 },
 {
  "id": "libertacao",
  "name": "Libertação",
  "tradition": "universal",
  "school": "Abjuração",
  "circle": 4,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Torna o alvo imune a efeitos que prendem ou limitam o movimento.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "O alvo anda sobre líquidos em velocidade normal, sem proteção contra seus efeitos."
   },
   {
    "cost": 2,
    "effect": "O alvo pode escolher 20 em Atletismo."
   },
   {
    "cost": 2,
    "effect": "Pode escolher 20 em Acrobacia e usar todas as manobras da perícia sem treino."
   },
   {
    "cost": 5,
    "effect": "Alcance curto e o alvo para até 5 criaturas."
   },
   {
    "cost": 5,
    "effect": "Também dissipa Aprisionamento."
   }
  ],
  "source": "JdA",
  "page": 196
 },
 {
  "id": "ligacao-sombria",
  "name": "Ligação Sombria",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 4,
  "execution": "padrão",
  "range": "longo",
  "target": "1 criatura",
  "duration": "1 dia",
  "resistance": "Fortitude anula",
  "description": "O alvo sofre o dano e os efeitos negativos que você sofrer.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "A magia continua com o alvo a 0 PV, e o dano dela pode matá-lo."
   }
  ],
  "source": "JdA",
  "page": 196
 },
 {
  "id": "manto-do-cruzado",
  "name": "Manto do Cruzado",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 4,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Manto de energia que dá poderes a quem o veste.",
  "enhancements": [],
  "source": "JdA",
  "page": 197
 },
 {
  "id": "marionete",
  "name": "Marionete",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura",
  "duration": "sustentada",
  "resistance": "Fortitude anula",
  "description": "Controla o corpo do alvo.",
  "enhancements": [],
  "source": "JdA",
  "page": 198
 },
 {
  "id": "muralha-de-ossos",
  "name": "Muralha de Ossos",
  "tradition": "universal",
  "school": "Necromancia",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "effect": "muro de ossos",
  "duration": "cena",
  "description": "Barreira de ossos afiados que barra o avanço inimigo.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Comprimento +15m e altura +3m."
   },
   {
    "cost": 5,
    "effect": "A parede é de esqueletos animados: quem começa o turno adjacente ou escalando faz Reflexos ou fica agarrado."
   }
  ],
  "source": "JdA",
  "page": 199
 },
 {
  "id": "mao-poderosa-de-talude",
  "name": "Mão Poderosa de Talude",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "effect": "mão gigante de energia",
  "duration": "sustentada",
  "description": "Mão gigante de energia que realiza várias ações.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +1d6+5."
   },
   {
    "cost": 5,
    "effect": "Bônus adicional em Misticismo passa a +20.",
    "requiresCircle": 5
   }
  ],
  "source": "JdA",
  "page": 197
 },
 {
  "id": "premonicao",
  "name": "Premonição",
  "tradition": "divina",
  "school": "Adivinhação",
  "circle": 4,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Vislumbra o futuro e permite refazer testes.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Execução reação, curto, instantânea: alvo que acabou de testar rola de novo e aceita o novo resultado."
   },
   {
    "cost": 10,
    "effect": "Duração um dia."
   }
  ],
  "source": "JdA",
  "page": 201
 },
 {
  "id": "raio-polar",
  "name": "Raio Polar",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 4,
  "execution": "padrão",
  "range": "médio",
  "target": "1 criatura",
  "duration": "instantânea. Resistência: Fortitude parcial",
  "description": "Raio de frio que causa dano e congela.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "Dano +2d8."
   },
   {
    "cost": 5,
    "effect": "Esfera de 6m: bola de gelo que explode e atinge todas na área."
   }
  ],
  "source": "JdA",
  "page": 203
 },
 {
  "id": "relampago-flamejante-de-reynard",
  "name": "Relâmpago Flamejante de Reynard",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 4,
  "execution": "duas rodadas",
  "range": "médio",
  "effect": "bolas de fogo e relâmpagos",
  "duration": "sustentada",
  "resistance": "Reflexos reduz à metade",
  "description": "Rajadas de fogo e eletricidade.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano das rajadas +1d6 e da rajada mista +2d12."
   }
  ],
  "source": "JdA",
  "page": 203
 },
 {
  "id": "sonho",
  "name": "Sonho",
  "tradition": "arcana",
  "school": "Adivinhação",
  "circle": 4,
  "execution": "10 minutos",
  "range": "ilimitado",
  "target": "1 criatura viva",
  "duration": "veja texto",
  "description": "Entra no sonho de alguém e interage com ele.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Transforma o sonho em pesadelo: Vontade ou o alvo não recupera PV/PM, sofre 1d10 de trevas e acorda fatigado."
   },
   {
    "cost": 1,
    "effect": "Alvos +1, compartilhando o mesmo sonho entre si e com você."
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "talho-invisivel-de-edauros",
  "name": "Talho Invisível de Edauros",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 4,
  "execution": "padrão",
  "range": "pessoal",
  "area": "cone de 9m",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Lâmina de ar veloz que corta os alvos.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Dano +2d8."
   },
   {
    "cost": 2,
    "effect": "Pessoal, sustentada: 1x por rodada (movimento), uma lâmina de ar a médio alcance causa 6d8 de corte (Fortitude reduz à metade)."
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "terremoto",
  "name": "Terremoto",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 4,
  "execution": "padrão",
  "range": "longo",
  "area": "esfera com 30m de raio",
  "duration": "1 rodada",
  "resistance": "veja texto",
  "description": "Tremor que causa dano de impacto.",
  "enhancements": [],
  "source": "JdA",
  "page": 209
 },
 {
  "id": "transformacao-em-dragao",
  "name": "Transformação em Dragão",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 4,
  "execution": "completa",
  "range": "pessoal",
  "target": "você",
  "duration": "sustentada",
  "description": "Você ganha +2 em For, Con, Int e Car, +5 na Defesa, redução 30 contra o elemento escolhido e um sopro de 8d6+8 em cone de 9m (Reflexos reduz à metade). Exige componente material (T$ 1.000).",
  "enhancements": [
   {
    "cost": 2,
    "effect": "aumenta o dano do sopro em +1d6+1."
   },
   {
    "cost": 2,
    "effect": "aumenta o bônus na Defesa em +1."
   },
   {
    "cost": 6,
    "effect": "ganha asas e deslocamento de voo 18m."
   },
   {
    "cost": 3,
    "effect": "ganha mordida (1d6, x2, corte) e pode atacar extra com ela uma vez por rodada gastando 1 PM."
   },
   {
    "cost": 3,
    "effect": "o bônus em atributos se torna +4."
   }
  ],
  "source": "Ameaças",
  "page": 404
 },
 {
  "id": "viagem-planar",
  "name": "Viagem Planar",
  "tradition": "universal",
  "school": "Convocação",
  "circle": 4,
  "execution": "completa",
  "range": "toque",
  "target": "pessoal",
  "duration": "instantânea",
  "description": "Viaja a outro plano de existência.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvo: até cinco criaturas voluntárias que você esteja tocando."
   }
  ],
  "source": "JdA",
  "page": 211
 },
 {
  "id": "visao-da-verdade",
  "name": "Visão da Verdade",
  "tradition": "universal",
  "school": "Adivinhação",
  "circle": 4,
  "execution": "movimento",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Enxerga através de camuflagem, escuridão, ilusão e transmutação.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alcance toque e o alvo para 1 criatura."
   },
   {
    "cost": 1,
    "effect": "O alvo ganha +10 em Percepção."
   },
   {
    "cost": 2,
    "effect": "O alvo ganha +10 em Intuição."
   },
   {
    "cost": 4,
    "effect": "O alvo vê através de barreiras de até 30cm."
   }
  ],
  "source": "JdA",
  "page": 211
 },
 {
  "id": "alterar-destino",
  "name": "Alterar Destino",
  "tradition": "arcana",
  "school": "Adivinhação",
  "circle": 5,
  "execution": "reação",
  "range": "pessoal",
  "target": "você",
  "duration": "instantânea",
  "description": "Reação que permite repetir uma resistência com bônus ou forçar um inimigo a repetir o ataque com penalidade.",
  "enhancements": [],
  "source": "JdA",
  "page": 179
 },
 {
  "id": "aprisionamento",
  "name": "Aprisionamento",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 5,
  "execution": "completa",
  "range": "curto",
  "target": "1 criatura",
  "duration": "permanente",
  "resistance": "Vontade anula",
  "description": "Prende um alvo por meios poderosos e duradouros.",
  "enhancements": [],
  "source": "JdA",
  "page": 180
 },
 {
  "id": "aura-divina",
  "name": "Aura Divina",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 5,
  "execution": "padrão",
  "range": "pessoal",
  "area": "esfera com 9m de raio",
  "duration": "cena",
  "resistance": "Vontade parcial",
  "description": "Emana poder divino que afeta as criaturas ao redor.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Bônus na Defesa e nas resistências +1."
   }
  ],
  "source": "JdA",
  "page": 182
 },
 {
  "id": "barragem-elemental-de-vectorius",
  "name": "Barragem Elemental de Vectorius",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 5,
  "execution": "padrão",
  "range": "longo",
  "effect": "4 esferas elementais",
  "duration": "instantânea",
  "resistance": "Reflexos parcial",
  "description": "Dispara esferas elementais que explodem.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Dano +2d6."
   },
   {
    "cost": 5,
    "effect": "Dano das esferas vira essência (demais efeitos mantidos)."
   }
  ],
  "source": "JdA",
  "page": 182
 },
 {
  "id": "buraco-negro",
  "name": "Buraco Negro",
  "tradition": "universal",
  "school": "Convocação",
  "circle": 5,
  "execution": "completa",
  "range": "longo",
  "effect": "buraco negro",
  "duration": "3 rodadas",
  "resistance": "Fortitude parcial",
  "description": "Abre uma fenda no espaço que puxa tudo para si.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Efeito: que você não seja afetado."
   }
  ],
  "source": "JdA",
  "page": 182
 },
 {
  "id": "chuva-de-meteoros",
  "name": "Chuva de Meteoros",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 5,
  "execution": "completa",
  "range": "longo",
  "area": "quadrado com 18m de lado",
  "duration": "instantânea",
  "resistance": "Reflexos parcial",
  "description": "Faz cair um meteoro flamejante imenso.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Mais meteoros: +2d6 de impacto e +2d6 de fogo."
   }
  ],
  "source": "JdA",
  "page": 183
 },
 {
  "id": "controlar-o-tempo",
  "name": "Controlar o Tempo",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 5,
  "execution": "padrão",
  "range": "curto",
  "target": "veja texto",
  "duration": "veja texto",
  "description": "Acelera, avança ou congela o tempo.",
  "enhancements": [],
  "source": "JdA",
  "page": 187
 },
 {
  "id": "deflagracao-de-mana",
  "name": "Deflagração de Mana",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 5,
  "execution": "completa",
  "range": "pessoal",
  "area": "esfera com 15m de raio",
  "duration": "instantânea",
  "resistance": "Fortitude parcial",
  "description": "Explosão de energia pura que fere e interfere em magias e itens mágicos.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Dano +10."
   },
   {
    "cost": 5,
    "effect": "Afeta só criaturas à sua escolha."
   }
  ],
  "source": "JdA",
  "page": 189
 },
 {
  "id": "desejo",
  "name": "Desejo",
  "tradition": "arcana",
  "school": "Transmutação",
  "circle": 5,
  "execution": "completa",
  "range": "veja texto",
  "target": "veja texto",
  "duration": "veja texto",
  "resistance": "veja texto",
  "description": "Altera a realidade conforme sua vontade.",
  "enhancements": [],
  "source": "JdA",
  "page": 190
 },
 {
  "id": "engenho-de-mana",
  "name": "Engenho de Mana",
  "tradition": "arcana",
  "school": "Abjuração",
  "circle": 5,
  "execution": "padrão",
  "range": "médio",
  "effect": "disco de energia com 1,5m de diâmetro",
  "duration": "sustentada",
  "description": "Disco flutuante que absorve magias e gera PM.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "O disco flutua atrás de você, sempre adjacente."
   },
   {
    "cost": 4,
    "effect": "Duração um dia."
   }
  ],
  "source": "JdA",
  "page": 192
 },
 {
  "id": "furia-do-panteao",
  "name": "Fúria do Panteão",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 5,
  "execution": "completa",
  "range": "longo",
  "area": "cubo de 90m",
  "duration": "sustentada",
  "resistance": "veja texto",
  "description": "Nuvem de efeitos destrutivos.",
  "enhancements": [],
  "source": "JdA",
  "page": 194
 },
 {
  "id": "intervencao-divina",
  "name": "Intervenção Divina",
  "tradition": "divina",
  "school": "Convocação",
  "circle": 5,
  "execution": "completa",
  "range": "veja texto",
  "target": "veja texto",
  "duration": "veja texto",
  "resistance": "veja texto",
  "description": "Chama sua divindade para fazer um milagre.",
  "enhancements": [],
  "source": "JdA",
  "page": 195
 },
 {
  "id": "invulnerabilidade",
  "name": "Invulnerabilidade",
  "tradition": "universal",
  "school": "Abjuração",
  "circle": 5,
  "execution": "padrão",
  "range": "pessoal",
  "target": "você",
  "duration": "cena",
  "description": "Concede imunidades físicas ou mentais à sua escolha.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Alcance curto e o alvo para 1 criatura."
   }
  ],
  "source": "JdA",
  "page": 195
 },
 {
  "id": "katana-celestial",
  "name": "Katana Celestial",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 5,
  "execution": "padrão",
  "range": "pessoal",
  "area": "linha de 60m ou duas linhas de 30m",
  "duration": "instantânea",
  "resistance": "Reflexos parcial",
  "description": "Golpe vindo dos céus causa 12d8 de dano de luz (12d12 em mortos-vivos) em linha(s) e deixa cego e surdo; Reflexos reduz à metade e evita as condições.",
  "enhancements": [
   {
    "cost": 3,
    "effect": "aumenta o dano em +2d8 (+2d12 contra mortos-vivos)."
   },
   {
    "cost": 6,
    "effect": "muda a área para uma linha de 120m ou quatro linhas de 30m em direções opostas."
   }
  ],
  "source": "Ameaças",
  "page": 404
 },
 {
  "id": "legiao",
  "name": "Legião",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 5,
  "execution": "padrão",
  "range": "médio",
  "target": "até 10 criaturas na área",
  "duration": "sustentada. Resistência: Vontade parcial",
  "description": "Domina a mente de vários alvos ao mesmo tempo.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Alvos +1."
   }
  ],
  "source": "JdA",
  "page": 196
 },
 {
  "id": "lagrimas-de-wynna",
  "name": "Lágrimas de Wynna",
  "tradition": "divina",
  "school": "Abjuração",
  "circle": 5,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "Vontade parcial",
  "description": "Faz o alvo perder a capacidade de conjurar magia arcana.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Área: esfera com 6m de raio e o alvo para criaturas escolhidas."
   },
   {
    "cost": 5,
    "effect": "Execução de 1 dia, sacrifício de 1 PM, alvo mantido perto; Vontade: quem falha perde para sempre a conjuração arcana."
   }
  ],
  "source": "JdA",
  "page": 196
 },
 {
  "id": "mata-dragao",
  "name": "Mata-Dragão",
  "tradition": "arcana",
  "school": "Evocação",
  "circle": 5,
  "execution": "duas rodadas",
  "range": "pessoal",
  "area": "cone de 30m",
  "duration": "instantânea",
  "resistance": "Reflexos reduz à metade",
  "description": "Rajada de energia devastadora.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Dano +1d12."
   }
  ],
  "source": "JdA",
  "page": 198
 },
 {
  "id": "palavra-primordial",
  "name": "Palavra Primordial",
  "tradition": "universal",
  "school": "Encantamento",
  "circle": 5,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura com menos níveis que você",
  "duration": "instantânea ou veja texto",
  "resistance": "Vontade parcial",
  "description": "Palavras de poder que atordoam, cegam ou até matam.",
  "enhancements": [],
  "source": "JdA",
  "page": 200
 },
 {
  "id": "possessao",
  "name": "Possessão",
  "tradition": "arcana",
  "school": "Encantamento",
  "circle": 5,
  "execution": "padrão",
  "range": "longo",
  "target": "1 criatura",
  "duration": "1 dia",
  "resistance": "Vontade anula",
  "description": "Seu espírito toma o corpo do alvo.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "Você usa as habilidades de raça e classe do alvo."
   },
   {
    "cost": 5,
    "effect": "Dentro do alcance do corpo original, pode saltar para outra criatura (Vontade evita); a anterior acorda."
   },
   {
    "cost": 5,
    "effect": "Duração permanente, destruindo seu corpo original; o possuído tenta retomar o corpo com Vontade a cada dia."
   }
  ],
  "source": "JdA",
  "page": 201
 },
 {
  "id": "projetar-consciencia",
  "name": "Projetar Consciência",
  "tradition": "universal",
  "school": "Adivinhação",
  "circle": 5,
  "execution": "padrão",
  "range": "ilimitado (veja texto)",
  "target": "local ou criatura conhecidos",
  "duration": "sustentada",
  "description": "Observa qualquer lugar ou criatura à distância.",
  "enhancements": [
   {
    "cost": 10,
    "effect": "A projeção lança magias sem componente material e de duração não sustentada, em forma etérea que ainda sofre abjuração e essência."
   }
  ],
  "source": "JdA",
  "page": 202
 },
 {
  "id": "reanimacao-impura",
  "name": "Reanimação Impura",
  "tradition": "divina",
  "school": "Necromancia",
  "circle": 5,
  "execution": "completa",
  "range": "toque",
  "target": "1 criatura",
  "duration": "cena",
  "description": "Ressuscita um morto como zumbi sob seu controle.",
  "enhancements": [],
  "source": "JdA",
  "page": 203
 },
 {
  "id": "roubar-a-alma",
  "name": "Roubar a Alma",
  "tradition": "universal",
  "school": "Necromancia",
  "circle": 5,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "permanente",
  "resistance": "Vontade parcial",
  "description": "Arranca a alma do alvo e a guarda em um objeto.",
  "enhancements": [
   {
    "cost": 5,
    "effect": "O objeto guarda os PM totais do alvo; empunhando-o, você os gasta em suas magias; recupera como descanso normal."
   },
   {
    "cost": 10,
    "effect": "Como reação ao lançar, você possui o corpo sem alma do alvo como em Possessão."
   }
  ],
  "source": "JdA",
  "page": 204
 },
 {
  "id": "requiem",
  "name": "Réquiem",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 5,
  "execution": "completa",
  "range": "curto",
  "target": "criaturas escolhidas",
  "duration": "sustentada",
  "resistance": "Vontade anula",
  "description": "Aprisiona alvos numa realidade ilusória que se repete.",
  "enhancements": [],
  "source": "JdA",
  "page": 204
 },
 {
  "id": "segunda-chance",
  "name": "Segunda Chance",
  "tradition": "divina",
  "school": "Evocação",
  "circle": 5,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "description": "Cura e ressuscita aliados.",
  "enhancements": [
   {
    "cost": 1,
    "effect": "Cura +20 PV."
   },
   {
    "cost": 2,
    "effect": "Alcance curto e o alvo para até 5 criaturas."
   },
   {
    "cost": 5,
    "effect": "Alvo: criatura morta há até 1 rodada, que pode ser curada."
   }
  ],
  "source": "JdA",
  "page": 205
 },
 {
  "id": "semiplano",
  "name": "Semiplano",
  "tradition": "arcana",
  "school": "Convocação",
  "circle": 5,
  "execution": "completa",
  "range": "curto",
  "effect": "semiplano com 30m de lado",
  "duration": "1 dia",
  "description": "Cria uma pequena dimensão própria.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alvo: 1 criatura, expulsa para um labirinto; a cada rodada testa Investigação ou Sobrevivência (+1 cumulativo) para sair."
   },
   {
    "cost": 5,
    "effect": "Permanente, exige maquete de materiais preciosos (T$ 5.000); cada lançamento extra amplia o semiplano em 30m de lado."
   }
  ],
  "source": "JdA",
  "page": 205
 },
 {
  "id": "sombra-assassina",
  "name": "Sombra Assassina",
  "tradition": "arcana",
  "school": "Ilusão",
  "circle": 5,
  "execution": "padrão",
  "range": "curto",
  "target": "1 criatura",
  "duration": "cena",
  "resistance": "Vontade parcial",
  "description": "Cópia sombria do alvo que luta contra ele.",
  "enhancements": [
   {
    "cost": 10,
    "effect": "Alvo: criaturas escolhidas na área."
   }
  ],
  "source": "JdA",
  "page": 207
 },
 {
  "id": "toque-da-morte",
  "name": "Toque da Morte",
  "tradition": "universal",
  "school": "Necromancia",
  "circle": 5,
  "execution": "padrão",
  "range": "toque",
  "target": "1 criatura",
  "duration": "instantânea",
  "resistance": "veja texto",
  "description": "Pode matar uma criatura na hora.",
  "enhancements": [
   {
    "cost": 2,
    "effect": "Alcance curto: um raio púrpura em vez de toque."
   },
   {
    "cost": 10,
    "effect": "Alcance curto, alvo: inimigos no alcance, com raios púrpuras."
   }
  ],
  "source": "JdA",
  "page": 209
 }
] as Spell[];

export const SPELL_BY_ID: Record<string, Spell> = Object.fromEntries(SPELLS.map((s) => [s.id, s]));

export const MAGIC_SCHOOLS: MagicSchool[] = ["Abjuração", "Adivinhação", "Convocação", "Encantamento", "Evocação", "Ilusão", "Necromancia", "Transmutação"];

/** A magia está na lista da tradição? "universal" entra em ambas. */
export function spellInTradition(spell: Spell, tradicao: CasterTradition): boolean {
  return spell.tradition === "universal" || spell.tradition === tradicao;
}

export interface SpellQuery {
  tradicao: CasterTradition;
  /** Sem `escolas` = todas as escolas (Arcanista, Clérigo). */
  escolas?: MagicSchool[];
  /** Maior círculo que o conjurador alcança. */
  circuloMax: number;
  /** Se informado, só esse círculo (ex.: escolher magias de 1º círculo). */
  circulo?: number;
}

/** Magias disponíveis a um conjurador: lista da tradição ∩ escolas ∩ círculo. */
export function spellsBy(q: SpellQuery): Spell[] {
  return SPELLS.filter(
    (s) =>
      spellInTradition(s, q.tradicao) &&
      s.circle <= q.circuloMax &&
      (q.circulo === undefined || s.circle === q.circulo) &&
      (!q.escolas || q.escolas.length === 0 || q.escolas.includes(s.school)),
  );
}

// Compatibilidade com as telas antigas.
export function getSpellsForTradition(tradition: CasterTradition, circle?: number): Spell[] {
  return spellsBy({ tradicao: tradition, circuloMax: 5, circulo: circle });
}
export function getSpellsForSchools(tradition: CasterTradition, schools: MagicSchool[], circle?: number): Spell[] {
  return spellsBy({ tradicao: tradition, escolas: schools, circuloMax: 5, circulo: circle });
}

// ─── Quais listas cada classe usa (JdA, cap. 1) ───────────────────────────────
export interface ClassSpellAccess {
  tradicao: CasterTradition;
  /** Quantas escolas o jogador escolhe (irreversível). 0 = todas. */
  escolasEscolhidas: number;
  /** Nível mínimo de classe em que cada círculo fica disponível. */
  nivelPorCirculo: Record<1 | 2 | 3 | 4 | 5, number | null>;
}

export const CLASS_SPELL_ACCESS: Record<string, ClassSpellAccess> = {
  // Arcanista (Bruxo/Feiticeiro/Mago) e Clérigo: todas as escolas; novo círculo a cada 4 níveis.
  arcanista: { tradicao: "arcana", escolasEscolhidas: 0, nivelPorCirculo: { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 } },
  clerigo: { tradicao: "divina", escolasEscolhidas: 0, nivelPorCirculo: { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 } },
  // Bardo: magias arcanas de 3 escolas; o poder Aumentar Repertório permite arcanas ou divinas, ainda nas escolas dele.
  bardo: { tradicao: "arcana", escolasEscolhidas: 3, nivelPorCirculo: { 1: 1, 2: 6, 3: 10, 4: 14, 5: null } },
  // Druida: magias divinas de 3 escolas; Segredos da Natureza permite arcanas ou divinas, ainda nas escolas dele.
  druida: { tradicao: "divina", escolasEscolhidas: 3, nivelPorCirculo: { 1: 1, 2: 6, 3: 10, 4: 14, 5: null } },
};

/** Maior círculo que a classe alcança no nível dado (0 = nenhum / classe não conjura). */
export function maxSpellCircle(classId: string, level: number): number {
  const acc = CLASS_SPELL_ACCESS[classId];
  if (!acc) return 0;
  let max = 0;
  for (const c of [1, 2, 3, 4, 5] as const) {
    const n = acc.nivelPorCirculo[c];
    if (n !== null && level >= n) max = c;
  }
  return max;
}
