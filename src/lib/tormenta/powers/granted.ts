// ─── TORMENTA 20 (JdA) — Poderes Concedidos (cap. 2, pág. 131–136) ──────────
// 72 poderes únicos. Um poder compartilhado por vários deuses (ex.: Coragem
// Total) aparece UMA vez, com todos os deuses em `gods`. Atributo-chave dos
// poderes concedidos: Sabedoria. A lista por deus fica em gods.ts e os testes
// conferem que as duas visões batem.
import { gp } from "./build";
import type { Power } from "./types";

// Ids de deus (iguais a gods.ts).
const g = (name: string, gods: string[], description: string, extra?: { prerequisite?: string; req?: Power["req"]; magic?: boolean }): Power => {
  const names = gods.map((id) => GOD_LABEL[id]).join(", ");
  return gp("concedido", name, description, extra?.prerequisite ?? `Devoto de ${names}`, { other: `Devoto de ${names}`, ...extra?.req }, { magic: extra?.magic, gods });
};

const GOD_LABEL: Record<string, string> = {
  aharadak: "Aharadak", allihanna: "Allihanna", arsenal: "Arsenal", azgher: "Azgher", hyninn: "Hyninn",
  kallyadranoch: "Kallyadranoch", khalmyr: "Khalmyr", lena: "Lena", "lin-wu": "Lin-Wu", marah: "Marah",
  megalokk: "Megalokk", nimb: "Nimb", oceano: "Oceano", sszzaas: "Sszzaas", "tanna-toh": "Tanna-Toh",
  tenebra: "Tenebra", thwor: "Thwor", thyatis: "Thyatis", valkaria: "Valkaria", wynna: "Wynna",
};

export const GRANTED_POWER_LIST: Power[] = [
  g("Afinidade com a Tormenta", ["aharadak"], "+10 em resistência contra efeitos da Tormenta, suas criaturas e devotos de Aharadak; seu primeiro poder da Tormenta não conta para a perda de Carisma."),
  g("Almejar o Impossível", ["thwor", "valkaria"], "Em teste de perícia, um resultado 19 ou mais no dado sempre é sucesso."),
  g("Anfíbio", ["oceano"], "Respira debaixo d'água e tem deslocamento de natação igual ao terrestre."),
  g("Apostar com o Trapaceiro", ["hyninn"], "Em teste de perícia, gasta 1 PM: você e o mestre rolam 1d20 (o dele fica oculto) e você escolhe entre seu resultado e o dele.", { magic: true }),
  g("Armas da Ambição", ["valkaria"], "+1 em ataques e na margem de ameaça com armas nas quais é proficiente."),
  g("Arsenal das Profundezas", ["oceano"], "+2 no dano com azagaias, lanças e tridentes e +1 no multiplicador de crítico com elas."),
  g("Astúcia da Serpente", ["sszzaas"], "+2 em Enganação, Furtividade e Intuição."),
  g("Ataque Piedoso", ["lena", "thyatis"], "Causa dano não letal com armas corpo a corpo sem a penalidade de –5 no ataque."),
  g("Aura de Medo", ["kallyadranoch"], "Gasta 2 PM: aura de 9m até o fim da cena; inimigos que entrarem fazem Vontade (CD Car) ou ficam abalados; quem passa fica imune por um dia.", { magic: true }),
  g("Aura de Paz", ["marah"], "Gasta 2 PM: aura de paz em alcance curto por uma cena; inimigo que tente ação hostil contra você faz Vontade (CD Car) ou perde a ação; quem passa fica imune por um dia.", { magic: true }),
  g("Aura Restauradora", ["lena"], "Efeitos de cura seus e de aliados em alcance curto recuperam +1 PV por dado."),
  g("Bênção do Mana", ["wynna"], "+1 PM a cada nível ímpar."),
  g("Carícia Sombria", ["tenebra"], "Ação padrão + 1 PM: toque de energia negativa causa 2d6 de trevas (Fortitude CD Sab reduz à metade) e você recupera metade do dano em PV. Pode aprender Toque Vampírico como magia divina (custo –1 PM).", { magic: true }),
  g("Centelha Mágica", ["wynna"], "Aprende e lança uma magia arcana ou divina de 1º círculo à escolha.", { magic: true }),
  g("Compreender os Ermos", ["allihanna"], "+2 em Sobrevivência e usa Sabedoria (em vez de Carisma) em Adestramento."),
  g("Conhecimento Enciclopédico", ["tanna-toh"], "Fica treinado em duas perícias de Inteligência à escolha."),
  g("Conjurar Arma", ["arsenal"], "Gasta 1 PM: invoca arma corpo a corpo ou de arremesso proficiente (+1 ataque e dano, mágica, dura a cena); pode criar 20 munições, mas não armas de disparo.", { magic: true }),
  g("Coragem Total", ["arsenal", "khalmyr", "lin-wu", "valkaria"], "Imune a efeitos de medo, mágicos ou não (não elimina fobias raciais)."),
  g("Cura Gentil", ["lena"], "Soma Carisma aos PV restaurados por seus efeitos mágicos de cura."),
  g("Curandeira Perfeita", ["lena"], "Sempre pode escolher 10 em Cura e não sofre penalidade sem maleta; com ela, +2 (+5 se aprimorada)."),
  g("Dedo Verde", ["allihanna"], "Aprende e lança Controlar Plantas (se aprender de novo, custo –1 PM).", { magic: true }),
  g("Descanso Natural", ["allihanna"], "Dormir ao relento conta como descanso confortável para você."),
  g("Dom da Esperança", ["marah"], "Soma Sabedoria (em vez de Constituição) aos PV e fica imune a alquebrado, esmorecido e frustrado."),
  g("Dom da Imortalidade", ["thyatis"], "Você é imortal: ao morrer por qualquer motivo, volta à vida após 3d6 dias. Só paladinos; incompatível com Dom da Ressurreição.", { prerequisite: "Devoto de Thyatis, paladino", req: { other: "Devoto de Thyatis; paladino" }, magic: true }),
  g("Dom da Profecia", ["thyatis"], "Lança Augúrio (se aprender de novo, custo –1 PM) e gasta 2 PM para +2 em um teste.", { magic: true }),
  g("Dom da Ressurreição", ["thyatis"], "Ação completa e todos os PM (mín. 1): ressuscita criatura morta há menos de um ano com 1 PV e 0 PM, que perde 1 de Constituição; uma vez por criatura. Só clérigos; incompatível com Dom da Imortalidade.", { prerequisite: "Devoto de Thyatis, clérigo", req: { other: "Devoto de Thyatis; clérigo" }, magic: true }),
  g("Dom da Verdade", ["khalmyr"], "Gasta 2 PM: +5 em Intuição e em Percepção contra Enganação e Furtividade até o fim da cena."),
  g("Escamas Dracônicas", ["kallyadranoch"], "+2 na Defesa e em Fortitude."),
  g("Escudo Mágico", ["wynna"], "Ao lançar magia, ganha bônus na Defesa igual ao círculo dela até seu próximo turno."),
  g("Espada Justiceira", ["khalmyr"], "Gasta 1 PM: encanta sua espada (ou arma corpo a corpo de corte): dano um passo maior até o fim da cena.", { magic: true }),
  g("Espada Solar", ["azgher"], "Gasta 1 PM: arma corpo a corpo de corte causa +1d6 de fogo até o fim da cena.", { magic: true }),
  g("Êxtase da Loucura", ["aharadak", "nimb"], "Cada vez que criaturas falham em Vontade contra uma habilidade mágica sua, ganha 1 PM temporário cumulativo (máx. por cena = Sabedoria)."),
  g("Familiar Ofídico", ["sszzaas"], "Ganha um familiar cobra que não conta no limite de parceiros."),
  g("Farsa do Fingidor", ["hyninn"], "Aprende e lança Criar Ilusão (se aprender de novo, custo –1 PM).", { magic: true }),
  g("Fé Guerreira", ["arsenal"], "Usa Sabedoria em Guerra (no lugar de Inteligência) e, em combate, gasta 2 PM para substituir um teste de perícia (exceto ataque) por Guerra."),
  g("Forma de Macaco", ["hyninn"], "Ação completa + 2 PM: vira macaco Minúsculo (+5 Furtividade, –5 manobras, escalada 9m); equipamento some. Termina se atacar, lançar magia ou sofrer dano.", { magic: true }),
  g("Fulgor Solar", ["azgher"], "RD a frio e trevas 5; ao ser alvo de ataque, gasta 1 PM para ofuscar o atacante por uma rodada."),
  g("Fúria Divina", ["thwor"], "Gasta 2 PM: fúria até o fim da cena (+2 ataque e dano corpo a corpo, sem ações de calma); com a habilidade Fúria, ela também dura a cena.", { magic: true }),
  g("Golpista Divino", ["hyninn"], "+2 em Enganação, Jogatina e Ladinagem."),
  g("Habitante do Deserto", ["azgher"], "RD a fogo 10 e paga 1 PM para criar água potável para um odre."),
  g("Inimigo de Tenebra", ["azgher"], "+1d6 de dano contra mortos-vivos; a iluminação dos seus efeitos de luz dobra o alcance."),
  g("Kiai Divino", ["lin-wu"], "Uma vez por rodada, em ataque corpo a corpo paga 3 PM: se acertar, causa dano máximo."),
  g("Liberdade Divina", ["valkaria"], "Gasta 2 PM: imunidade a efeitos de movimento por uma rodada.", { magic: true }),
  g("Manto da Penumbra", ["tenebra"], "Aprende e lança Escuridão (se aprender de novo, custo –1 PM).", { magic: true }),
  g("Mente Analítica", ["tanna-toh"], "+2 em Intuição, Investigação e Vontade."),
  g("Mente Vazia", ["lin-wu"], "+2 em Iniciativa, Percepção e Vontade."),
  g("Mestre dos Mares", ["oceano"], "Fala com animais aquáticos (como Voz Divina) e lança Acalmar Animal só contra aquáticos (repetida: custo –1 PM).", { magic: true }),
  g("Olhar Amedrontador", ["megalokk", "thwor"], "Aprende e lança Amedrontar (se aprender de novo, custo –1 PM).", { magic: true }),
  g("Palavras de Bondade", ["marah"], "Aprende e lança Enfeitiçar (se aprender de novo, custo –1 PM).", { magic: true }),
  g("Percepção Temporal", ["aharadak"], "Gasta 3 PM: soma Sabedoria (limitada ao nível) a ataques, Defesa e Reflexos até o fim da cena."),
  g("Pesquisa Abençoada", ["tanna-toh"], "Com uma hora de pesquisa, rerrola teste de perícia de Inteligência ou Sabedoria feito desde a última cena; bônus de +2 (biblioteca pequena) ou +5 (biblioteca de templo ou universidade)."),
  g("Poder Oculto", ["nimb"], "Ação de movimento + 2 PM: rola 1d6 para +2 em Força (1–2), Destreza (3–4) ou Constituição (5–6) até o fim da cena; bônus no mesmo atributo não se acumulam.", { magic: true }),
  g("Presas Primordiais", ["kallyadranoch", "megalokk"], "Gasta 1 PM: dentes viram arma natural de mordida (1d6, crítico x2, perfuração) até o fim da cena; uma vez por rodada, 1 PM para um ataque extra com ela (já tendo mordida, o dano dela sobe dois passos).", { magic: true }),
  g("Presas Venenosas", ["sszzaas"], "Ação de movimento + 1 PM: envenena arma corpo a corpo, que causa perda de 1d12 PV até atingir alguém ou o fim da cena."),
  g("Rejeição Divina", ["aharadak"], "Resistência a magia divina +5."),
  g("Reparar Injustiça", ["khalmyr"], "Uma vez por rodada, quando oponente em alcance curto acerta você ou aliado, gasta 2 PM para ele repetir o ataque, valendo o pior resultado."),
  g("Sangue de Ferro", ["arsenal"], "Gasta 3 PM: +2 no dano e RD 5 até o fim da cena.", { magic: true }),
  g("Sangue Ofídico", ["sszzaas"], "Resistência a veneno +5 e +2 na CD dos seus venenos."),
  g("Servos do Dragão", ["kallyadranoch"], "Ação completa + 2 PM: invoca 2d4+1 kobolds capangas (1 PV, Defesa 12, 1d6–1 de perfuração, desaparecem no fim da cena e só agem sob ordem).", { magic: true }),
  g("Sopro do Mar", ["oceano"], "Ação padrão + 1 PM: cone de 6m com 2d6 de frio (Reflexos CD Sab reduz à metade). Pode aprender Sopro das Uivantes como magia divina (custo –1 PM).", { magic: true }),
  g("Sorte dos Loucos", ["nimb"], "Gasta 1 PM para rerrolar um teste recém feito; se ainda falhar, perde 1d6 PM."),
  g("Talento Artístico", ["marah"], "+2 em Acrobacia, Atuação e Diplomacia."),
  g("Teurgista Místico", ["wynna"], "Uma magia de cada círculo que aprender pode vir da tradição oposta (divinas, para conjurador arcano; arcanas, para divino).", { prerequisite: "Devoto de Wynna, habilidade de classe Magias", req: { other: "Devoto de Wynna; habilidade de classe Magias" } }),
  g("Tradição de Lin-Wu", ["lin-wu"], "Considera a katana arma simples e, se proficiente em marciais, +1 na margem de ameaça com ela."),
  g("Transmissão da Loucura", ["nimb"], "Lança Sussurros Insanos (CD Car); se aprender de novo, custo –1 PM.", { magic: true }),
  g("Tropas Duyshidakk", ["thwor"], "Ação completa + 2 PM: invoca 1d4+1 goblinoides capangas (1 PV, Defesa 15, 1d6+1 de corte, desaparecem no fim da cena e só agem sob ordem).", { magic: true }),
  g("Urro Divino", ["megalokk"], "Ao atacar ou lançar magia, paga 1 PM para somar Constituição (mín. +1) ao dano."),
  g("Visão nas Trevas", ["tenebra"], "Enxerga perfeitamente no escuro, inclusive em escuridão mágica."),
  g("Voz da Civilização", ["tanna-toh"], "Está sempre sob o efeito de Compreensão.", { magic: true }),
  g("Voz da Natureza", ["allihanna"], "Fala com animais (como Voz Divina) e lança Acalmar Animal só contra animais (repetida: custo –1 PM).", { magic: true }),
  g("Voz dos Monstros", ["megalokk"], "Conhece os idiomas de monstros inteligentes e se comunica com os não inteligentes (Int –4 ou menos) como sob Voz Divina.", { magic: true }),
  g("Zumbificar", ["tenebra"], "Ação completa + 3 PM: reanima cadáver Pequeno ou Médio adjacente por um dia como parceiro iniciante (combatente, fortão ou guardião); ao sofrer dano, pode sacrificá-lo para sofrer só metade.", { magic: true }),
];
