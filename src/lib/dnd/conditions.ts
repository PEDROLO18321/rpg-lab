// ─── Sistema 5E — Condições (SRD 5.1, apêndice PH-A "Conditions") ────────────
// 14 condições + exaustão (rastreada à parte, em níveis). Tradução própria.
export interface DndCondition { id: string; name: string; desc: string; /** Nome oficial em inglês no SRD 5.1. */ srdName?: string }

export const DND_CONDITIONS: DndCondition[] = [
  { id: "agarrado",     name: "Agarrado",     srdName: "Grappled",      desc: "Deslocamento 0, sem bônus de deslocamento. Termina se quem agarra ficar incapacitado ou se algo afastar a criatura do alcance dele." },
  { id: "amedrontado",  name: "Amedrontado",  srdName: "Frightened",    desc: "Desvantagem em testes de habilidade e ataques enquanto vê a fonte do medo; não pode se aproximar dela por vontade própria." },
  { id: "atordoado",    name: "Atordoado",    srdName: "Stunned",       desc: "Incapacitado, parado no lugar e com fala hesitante. Falha em resistências de FOR/DES. Ataques contra têm vantagem." },
  { id: "caido",        name: "Caído",        srdName: "Prone",         desc: "Só rasteja até se levantar. Desvantagem ao atacar. Ataque contra a até 1,5 m tem vantagem; de mais longe, desvantagem." },
  { id: "cego",         name: "Cego",         srdName: "Blinded",       desc: "Não enxerga e falha em testes que dependam de visão. Desvantagem ao atacar; ataques contra têm vantagem." },
  { id: "enfeiticado",  name: "Enfeitiçado",  srdName: "Charmed",       desc: "Não pode atacar quem o enfeitiçou nem mirá-lo com efeitos nocivos; este tem vantagem em testes sociais com a criatura." },
  { id: "envenenado",   name: "Envenenado",   srdName: "Poisoned",      desc: "Desvantagem em ataques e testes de habilidade." },
  { id: "incapacitado", name: "Incapacitado", srdName: "Incapacitated", desc: "Não pode realizar ações nem reações." },
  { id: "inconsciente", name: "Inconsciente", srdName: "Unconscious",   desc: "Incapacitado, sem noção do entorno; larga o que segura e fica caído. Falha em resistências de FOR/DES. Ataques contra têm vantagem; acerto a até 1,5 m é crítico." },
  { id: "invisivel",    name: "Invisível",    srdName: "Invisible",     desc: "Ninguém o vê sem magia ou sentido especial; conta como área de escuridão densa para se esconder, mas ruído e rastros o denunciam. Vantagem ao atacar; ataques contra têm desvantagem." },
  { id: "paralisado",   name: "Paralisado",   srdName: "Paralyzed",     desc: "Incapacitado, não se move nem fala. Falha em resistências de FOR/DES. Ataques contra têm vantagem; acerto a até 1,5 m é crítico." },
  { id: "petrificado",  name: "Petrificado",  srdName: "Petrified",     desc: "Vira substância sólida (peso ×10, não envelhece). Incapacitado e sem noção do entorno; falha em resistências de FOR/DES; ataques contra têm vantagem; resistência a todo dano; imune a veneno e doença (os já presentes ficam suspensos)." },
  { id: "restringido",  name: "Restringido",  srdName: "Restrained",    desc: "Deslocamento 0, sem bônus de deslocamento. Desvantagem ao atacar e em testes de resistência de Destreza; ataques contra têm vantagem." },
  { id: "surdo",        name: "Surdo",        srdName: "Deafened",      desc: "Não ouve e falha em testes que dependam de audição." },
];

export const DND_CONDITION_BY_ID: Record<string, DndCondition> = Object.fromEntries(
  DND_CONDITIONS.map((c) => [c.id, c]),
);

// Exaustão (srdName "Exhaustion", 6 níveis cumulativos) — rastreada à parte (não é toggle simples).
export const EXHAUSTION_LEVELS = [
  "1 — Desvantagem em testes de habilidade",
  "2 — Deslocamento reduzido à metade",
  "3 — Desvantagem em ataques e testes de resistência",
  "4 — Máximo de PV reduzido à metade",
  "5 — Deslocamento reduzido a 0",
  "6 — Morte",
];
