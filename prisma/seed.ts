import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma  = new PrismaClient({ adapter });

/**
 * Conta principal: entra com "Publicus" no lugar do e-mail e tem acesso a tudo.
 * A senha vem do ambiente, nunca do código: o repositório vai para fora da máquina.
 */
async function seedPublicus() {
  const senha = process.env.PUBLICUS_PASSWORD;
  if (!senha) {
    console.warn("PUBLICUS_PASSWORD não definida: o usuário Publicus não foi criado nem alterado.");
    return;
  }
  const data = { name: "Publicus", password: await bcrypt.hash(senha, 12), emailVerified: new Date() };
  await prisma.user.upsert({
    where:  { email: "publicus" },
    update: data,
    create: { email: "publicus", ...data },
  });
  console.log("Usuário Publicus pronto.");
}

async function main() {
  await prisma.system.upsert({
    where:  { slug: "dnd" },
    update: { name: "5ª Edição (SRD)", version: "SRD 5.1" },
    create: { slug: "dnd", name: "5ª Edição (SRD)", version: "SRD 5.1", active: true },
  });

  // Edição completa: fechada para todos até o Publicus liberar.
  await prisma.system.upsert({
    where:  { slug: "dnd5" },
    update: { name: "D&D 5", version: "5ª edição completa" },
    create: { slug: "dnd5", name: "D&D 5", version: "5ª edição completa", active: true },
  });

  await prisma.system.upsert({
    where:  { slug: "tormenta20" },
    update: { active: true },
    create: { slug: "tormenta20", name: "Fantasia Épica", version: "Regras abertas (OGL)", active: true },
  });

  await prisma.system.upsert({
    where:  { slug: "cthulhu" },
    update: {},
    create: { slug: "cthulhu", name: "Call of Cthulhu", version: "7ª Edição", active: true },
  });

  await prisma.system.upsert({
    where:  { slug: "ordem" },
    update: { active: true, version: "1.3" },
    create: { slug: "ordem", name: "Ordem Paranormal", version: "1.3", active: true },
  });

  await prisma.system.upsert({
    where:  { slug: "starwars" },
    update: { active: true },
    create: { slug: "starwars", name: "Star Wars: Além da Fronteira", version: "1.0", active: true },
  });

  await prisma.system.upsert({
    where:  { slug: "cyberpunk" },
    update: { active: true },
    create: { slug: "cyberpunk", name: "Cyberpunk RED", version: "RED", active: true },
  });

  console.log("Sistemas inseridos com sucesso.");

  await seedPublicus();
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
