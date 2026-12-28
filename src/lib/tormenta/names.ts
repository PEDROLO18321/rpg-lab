// Gerador de nomes de fantasia, com sonoridades inventadas para o Ficha Forge.

const MALE = [
  "Aldren", "Borvak", "Caelis", "Darion", "Edrik", "Fenor", "Garrick", "Hadren", "Iskal", "Jorund", "Kelmor",
  "Lothar", "Maelor", "Norvik", "Orsen", "Perrin", "Rurik", "Soren", "Tavian", "Ulric", "Varek", "Wendel",
];

const FEMALE = [
  "Aelis", "Brenna", "Cyra", "Dalva", "Elowen", "Fiora", "Galena", "Hedra", "Ilsa", "Jessamin", "Kaela",
  "Liora", "Maren", "Nerissa", "Odele", "Petra", "Rowena", "Selka", "Tamsin", "Vianne",
];

const SURNAME = [
  "Pedra-Alta", "Corvo-Manso", "Três-Pontes", "do Vau Fundo", "Ferro-Frio", "Campo-Aberto", "Mão-Ligeira",
  "Quebra-Vento", "da Serra Azul", "Lume-Bravo", "Folha-Seca", "Martelo-Surdo", "do Último Farol", "Água-Parada",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomTormentaName(gender: "m" | "f" = pick(["m", "f"])): string {
  const first = gender === "m" ? pick(MALE) : pick(FEMALE);
  return `${first} ${pick(SURNAME)}`;
}
