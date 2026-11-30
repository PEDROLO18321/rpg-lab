// ─── TORMENTA 20 (Jogo do Ano) — Tipo comum dos Poderes ──────────────────────
// Poderes de classe, gerais (combate/destino/magia/tormenta) e concedidos
// compartilham este formato. Os textos em `description` são PARÁFRASES curtas
// (ver ATTRIBUTION.md): só a mecânica, sem copiar a prosa do livro.
// Funções puras, sem I/O — a ficha apenas guarda o id escolhido.

import type { AttrKey } from "../data";

export type PowerCategory = "combate" | "destino" | "magia" | "tormenta" | "concedido" | "classe";
export type RuleSource = "JdA" | "Ameaças";

// Pré-requisito estruturado. `text` (Power.prerequisite) continua sendo a
// versão legível; este objeto existe para a tela filtrar/validar sem parsear.
export interface PowerReq {
  attrs?: Partial<Record<AttrKey, number>>; // valor mínimo do atributo (JdA usa o valor direto)
  skills?: string[];   // ids de perícia que precisam estar treinadas
  classLevel?: number; // nível NA CLASSE dona do poder (poder de classe)
  level?: number;      // nível de personagem (poder geral)
  powers?: string[];   // ids de outros poderes exigidos
  other?: string;      // exigência que não cabe nos campos acima (caminho, raça, devoção...)
}

export interface Power {
  id: string;
  name: string;
  category: PowerCategory;
  classId?: string;        // só para category "classe": id da classe dona do poder
  prerequisite: string;    // texto legível; "—" quando não há pré-requisito
  req?: PowerReq;          // forma estruturada (ausente = sem pré-requisito)
  description: string;     // paráfrase curta do efeito
  gods?: string[];         // só poderes concedidos: ids dos deuses que o oferecem
  magic?: boolean;         // poderes marcados com o símbolo de magia no livro
  special?: "attribute-increase"; // altera atributos de verdade, tratado à parte na UI
  source: RuleSource;
  page?: number;
}

// "Aumento de Atributo" (JdA): +1 num atributo, escolhível várias vezes, mas só
// UMA vez por patamar de jogo para o mesmo atributo (patamares: 1–4, 5–10,
// 11–16, 17–20). Texto idêntico nas 14 classes, então fica centralizado aqui.
export const ATTRIBUTE_INCREASE_POWER: Power = {
  id: "aumento-de-atributo",
  name: "Aumento de Atributo",
  category: "classe",
  prerequisite: "—",
  description:
    "Você recebe +1 em um atributo à sua escolha. Pode escolher este poder várias vezes, mas apenas uma vez por patamar de jogo para o mesmo atributo.",
  special: "attribute-increase",
  source: "JdA",
  page: 37,
};

// Slug estável para ids ("Voz da Natureza" -> "voz-da-natureza").
export function slug(name: string): string {
  return name
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
