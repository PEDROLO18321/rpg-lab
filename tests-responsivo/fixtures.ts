// ─── Fixtures do teste de responsividade ─────────────────────────────────────
// Cria um usuário e um personagem por sistema, grava os ids num arquivo que o
// spec lê, e limpa tudo no fim. Mesmo padrão do `scripts/e2e-play.test.ts` — a
// ficha nasce direto no banco porque o alvo aqui é o layout, não a criação.
//
// Roda com `tsx` antes do Playwright, não como globalSetup dele: o carregador
// de TS do Playwright compila para CommonJS, e o cliente Prisma gerado usa
// `import.meta`. O `tsx` lida com ESM — é o mesmo motivo de o e2e já usá-lo.

import { writeFileSync, rmSync } from "node:fs";
import { prisma } from "@/lib/prisma";
import { LOCKED } from "@/lib/access/features";
import { CAMPAIGNS } from "@/lib/campaign/registry";

const BASE = "http://localhost:3100";
const SENHA = "senha-de-teste-123";
const MARCA = "pw-responsivo";
const EMAIL = `${MARCA}@example.com`;
const ARQUIVO = "tests-responsivo/.ids.json";

type Sistema = "dnd" | "tormenta" | "cthulhu" | "ordem" | "starwars" | "cyberpunk";
const SISTEMAS: Sistema[] = ["dnd", "tormenta", "cthulhu", "ordem", "starwars", "cyberpunk"];

async function systemId(slug: string) {
  const s = await prisma.system.findUnique({ where: { slug }, select: { id: true } });
  if (!s) throw new Error(`sistema ${slug} não existe no banco (rodou o seed?)`);
  return s.id;
}

async function criaFicha(sistema: Sistema, userId: string) {
  const base = {
    userId,
    systemId: await systemId(CAMPAIGNS[sistema].slug),
    name: `Herói ${sistema} ${MARCA}`,
  };

  const fichas: Record<Sistema, object> = {
    dnd: {
      dndSheet: {
        create: {
          race: "anao", background: "Soldado", alignment: "Leal e Bom", level: 3, xp: 900,
          str: 16, dex: 12, con: 14, int: 8, wis: 10, cha: 13,
          hpMax: 28, hpCurrent: 22, hpTemp: 0, hitDice: "3d10", armorClass: 18,
          conditions: [],
          classes: { create: [{ className: "guerreiro", level: 3 }] },
          skills: { create: [{ skillName: "Atletismo", proficient: true }] },
        },
      },
    },
    tormenta: {
      tormentaSheet: {
        create: {
          race: "humano", className: "guerreiro", origin: "batedor", level: 2,
          // Jogo do Ano: valor direto do atributo (sem modificador).
          forca: 3, des: 2, con: 2, int: 0, sab: 1, car: -1,
          pvMax: 28, pvCurrent: 24, pmMax: 6, pmCurrent: 4, defense: 12,
          skills: { atletismo: true }, conditions: [],
        },
      },
    },
    cthulhu: {
      cthulhuSheet: {
        create: {
          occupation: "antiquario", era: "1920s", age: 42,
          atribFor: 55, atribCon: 60, atribTam: 65, atribDes: 50,
          atribApa: 45, atribInt: 70, atribPod: 55, atribEdu: 80,
          pvMax: 12, pvCurrent: 9, sanMax: 99, sanCurrent: 48, luck: 55, mov: 8,
          skills: { avaliacao: 60 },
        },
      },
    },
    ordem: {
      ordemSheet: {
        create: {
          origin: "academico", className: "ocultista", nex: 25, patente: "operador",
          agi: 2, forca: 1, int: 3, pre: 2, vig: 1,
          pvMax: 18, pvCurrent: 12, peMax: 8, peCurrent: 5, sanMax: 20, sanCurrent: 14,
          skills: { ocultismo: "veterano" }, conditions: [],
        },
      },
    },
    starwars: {
      starWarsSheet: {
        create: {
          species: "cathar", planet: "tatooine", path: "luz", level: 3,
          classes: { soldado: 3 },
          agi: 3, int: 1, forca: 2, vig: 2, pre: 1, sen: 1,
          pvMax: 30, pvCurrent: 30, peMax: 4, peCurrent: 4, ppMax: 2, ppCurrent: 1,
          skills: { atletismo: "treinado" },
        },
      },
    },
    // Netrunner com armas, armadura e ciberware preenchidos: é o caso que mais
    // empilha conteúdo (aba Netrunning, listas de itens, nomes longos).
    cyberpunk: {
      cyberpunkSheet: {
        create: {
          role: "netrunner", roleRank: 4, creationMethod: "streetrat",
          int: 7, ref: 6, dex: 6, tech: 7, cool: 6, will: 5, luck: 7, move: 6, body: 5, emp: 6,
          luckCurrent: 5, hpMax: 40, hpCurrent: 28, humanityMax: 60, humanity: 47,
          eurobucks: 1200,
          skills: { perception: 4, handgun: 6, cryptography: 6, librarySearch: 6, "language:streetslang": 2 },
          armor: {
            head: { name: "Armadura Leve", sp: 11, spMax: 11, penalty: 0 },
            body: { name: "Armadura Leve", sp: 9, spMax: 11, penalty: 0 },
          },
          weapons: [
            { id: "w1", name: "Pistola Muito Pesada", skill: "handgun", damage: "4d6", rof: 1, mag: 8, ammo: 6, hands: 1, concealable: false, quality: "standard", notes: "" },
          ],
          cyberware: [
            { id: "c1", key: "neuralLink", name: "Neural Link", category: "neuralware", humanityLoss: 7, cost: 500, notes: "" },
            { id: "c2", key: "interfacePlugs", name: "Plugues de Interface", category: "neuralware", humanityLoss: 7, cost: 500, notes: "" },
          ],
          gear: [{ id: "g1", name: "Ciberdeck", qty: 1, cost: 500, notes: "" }],
          criticalInjuries: [],
          lifepath: { origin: "Norte-americana", personality: "Teimoso", goal: "Sobreviver" },
          background: {},
        },
      },
    },
  };

  const c = await prisma.character.create({
    data: { ...base, ...fichas[sistema] },
    select: { id: true },
  });
  return c.id;
}

async function main() {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });

  const res = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Teste Responsivo", email: EMAIL, password: SENHA }),
  });
  if (![200, 201].includes(res.status)) {
    throw new Error(`cadastro falhou (${res.status}) — o servidor está no ar em ${BASE}?`);
  }

  const user = await prisma.user.findUnique({ where: { email: EMAIL }, select: { id: true } });
  if (!user) throw new Error("usuário não apareceu no banco depois do cadastro");

  // Sistemas fechados por padrão também entram no teste.
  await prisma.user.updateMany({
    where: { email: { contains: MARCA } },
    // semLimite: a conta já tem uma ficha de cada sistema e ainda abre a criação.
    data: { permissions: { ...Object.fromEntries([...LOCKED].map((f) => [f, true])), semLimite: true } },
  });

  const ids: Record<string, string> = {};
  for (const s of SISTEMAS) ids[s] = await criaFicha(s, user.id);

  writeFileSync(ARQUIVO, JSON.stringify(ids, null, 2));
  await prisma.$disconnect();
}

async function limpa() {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });
  await prisma.$disconnect();
  try {
    rmSync(ARQUIVO);
  } catch {
    // Já não existe — nada a limpar.
  }
}

// `--limpar` desfaz o que a execução anterior criou.
if (process.argv.includes("--limpar")) {
  limpa();
} else {
  main();
}
