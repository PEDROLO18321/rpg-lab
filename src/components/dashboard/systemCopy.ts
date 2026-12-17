import type { PlaySystem } from "@/components/play/theme";

// Vocabulário de cada sistema para as telas de Salão, base e lista. Fica num
// arquivo só porque os seis sistemas diferem no substantivo ("herói", "agente"),
// no nome do papel de quem conduz e no caminho da Mesa — e três telas leem isto.

export interface SystemCopy {
  /** Slug gravado em System.slug (Tormenta é a única que difere do id da rota). */
  slug: string;
  noun: string;
  nounPlural: string;
  create: string;
  /** Quem conduz a mesa neste sistema. */
  master: string;
  edition: string;
  pitch: string;
  /** Rota da área de trabalho de uma Mesa. */
  mesaHref: (id: string) => string;
  guideHref: string;
}

export const SYSTEM_COPY: Record<PlaySystem, SystemCopy> = {
  dnd: {
    slug: "dnd", noun: "personagem", nounPlural: "personagens", create: "Criar personagem", master: "Mestre",
    edition: "Compatível com a 5ª edição",
    pitch: "Fantasia heroica com as regras abertas do SRD 5.1: d20, classes, magias e masmorras.",
    mesaHref: (id) => `/dashboard/dnd/mestre/campanha/${id}`,
    guideHref: "/system/dnd",
  },
  dnd5: {
    slug: "dnd5", noun: "personagem", nounPlural: "personagens", create: "Criar personagem", master: "Mestre",
    edition: "Edição completa, em construção",
    pitch: "A 5ª edição com espaço para o que vai além do SRD. Por enquanto, parte da mesma base de regras.",
    mesaHref: (id) => `/dashboard/dnd5/mestre/campanha/${id}`,
    guideHref: "/system/dnd",
  },
  tormenta: {
    slug: "tormenta20", noun: "herói", nounPlural: "heróis", create: "Criar herói", master: "Mestre",
    edition: "Regras abertas (OGL)",
    pitch: "Heróis, deuses e magia contra a Ruína, uma corrupção que devora o mundo.",
    mesaHref: (id) => `/dashboard/tormenta/mestre/campanha/${id}`,
    guideHref: "/system/tormenta",
  },
  cthulhu: {
    slug: "cthulhu", noun: "investigador", nounPlural: "investigadores", create: "Criar investigador", master: "Guardião",
    edition: "7ª Edição",
    pitch: "Horror cósmico e investigação: junte pistas, encare o desconhecido e proteja a Sanidade.",
    mesaHref: (id) => `/dashboard/cthulhu/mestre/cenario/${id}`,
    guideHref: "/system/cthulhu",
  },
  ordem: {
    slug: "ordem", noun: "agente", nounPlural: "agentes", create: "Criar agente", master: "Mestre",
    edition: "Versão 1.3",
    pitch: "Agentes contra o Outro Lado, com NEX, perícias, PE e Sanidade calculados na ficha.",
    mesaHref: (id) => `/dashboard/ordem/mestre/operacao/${id}`,
    guideHref: "/system/ordem",
  },
  cyberpunk: {
    slug: "cyberpunk", noun: "edgerunner", nounPlural: "edgerunners", create: "Criar edgerunner", master: "Mestre",
    edition: "Conteúdo de fã, para uso com Cyberpunk RED",
    pitch: "Edgerunners no limite: armadura por local, ciberware que custa Humanidade e d10.",
    mesaHref: (id) => `/dashboard/cyberpunk/mestre/campanha/${id}`,
    guideHref: "/system/cyberpunk",
  },
  starwars: {
    slug: "starwars", noun: "personagem", nounPlural: "personagens", create: "Criar personagem", master: "Mestre",
    edition: "Sistema autoral",
    pitch: "Regiões Desconhecidas: 35 espécies, 18 classes e progressão até o nível 2000.",
    mesaHref: (id) => `/dashboard/starwars/mestre/campanha/${id}`,
    guideHref: "/system/starwars",
  },
};

const BY_SLUG: Record<string, PlaySystem> = Object.fromEntries(
  (Object.keys(SYSTEM_COPY) as PlaySystem[]).map((s) => [SYSTEM_COPY[s].slug, s]),
);

export const systemFromSlug = (slug: string): PlaySystem | null => BY_SLUG[slug] ?? null;
