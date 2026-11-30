// Bestiário do Tormenta20 (Jogo do Ano + Ameaças de Arton).
// Sem I/O: o JSON é gerado offline por scripts de extração e importado como dado.
// Só mecânica (números, CDs, efeitos); a prosa de ambientação não é transcrita.
import raw from "./officialBestiary.json";

export type FonteBestiario = "JdA" | "Ameaças";
export type PapelCriatura = "solo" | "lacaio" | "especial";

export interface AtaqueCriatura {
  tipo: "corpo a corpo" | "à distância";
  texto: string;
}

export interface HabilidadeCriatura {
  nome: string;
  texto: string;
}

// Valor direto do atributo (sem modificador); null = "—" (sem o atributo).
export interface AtributosCriatura {
  for: number | null;
  des: number | null;
  con: number | null;
  int: number | null;
  sab: number | null;
  car: number | null;
}

export interface Criatura {
  id: string;
  nome: string;
  /** ND numérico: 1/4 = 0.25, 1/2 = 0.5; ND S = 21 e S+ = 22 (ver ndTexto). */
  nd: number;
  ndTexto: string;
  tipo: string;
  subtipo: string | null;
  tamanho: string;
  papel: PapelCriatura | null;
  iniciativa: number;
  percepcao: number;
  percepcaoNota?: string;
  sentidos: string[];
  defesa: number;
  defesaNota?: string;
  fort: number;
  ref: number;
  von: number;
  /** Resistências, imunidades, RD etc. em texto livre. */
  resistencias: string;
  pv: number;
  pvNota?: string;
  pm?: number;
  deslocamento: string;
  ataques: AtaqueCriatura[];
  habilidades: HabilidadeCriatura[];
  atributos: AtributosCriatura;
  pericias: string;
  equipamento?: string;
  tesouro: string;
  capitulo: string;
  familia: string;
  source: FonteBestiario;
  /** Página impressa no livro. */
  page: number;
}

export const BESTIARY: Criatura[] = raw as unknown as Criatura[];

function semAcento(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export interface FiltroBestiario {
  texto?: string;
  ndMin?: number;
  ndMax?: number;
  tipo?: string;
}

/** Filtra por nome/família (sem acento), faixa de ND e tipo. Ordena por ND e nome. */
export function buscar(filtro: FiltroBestiario = {}): Criatura[] {
  const t = filtro.texto ? semAcento(filtro.texto.trim()) : "";
  const tipo = filtro.tipo ? semAcento(filtro.tipo) : "";
  return BESTIARY.filter((c) => {
    if (filtro.ndMin !== undefined && c.nd < filtro.ndMin) return false;
    if (filtro.ndMax !== undefined && c.nd > filtro.ndMax) return false;
    if (tipo && semAcento(c.tipo) !== tipo) return false;
    if (t && !semAcento(c.nome).includes(t) && !semAcento(c.familia).includes(t)) return false;
    return true;
  }).sort((a, b) => a.nd - b.nd || a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Famílias/seções do livro (Duyshidakk, Mortos-Vivos...), sem repetição, em ordem alfabética. */
export function familias(): string[] {
  return [...new Set(BESTIARY.map((c) => c.familia).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "pt-BR"),
  );
}
