// ─── ORDEM PARANORMAL — Sanidade & Insanidade (Cap. 4 e 5) ───────────────────

// Efeitos de insanidade, escritos para o Ficha Forge. Rolados quando o personagem fica
// perturbado (SAN < metade) pela primeira vez em uma cena. Sem efeito mecânico
// direto — alteram a interpretação.
export const INSANITY_EFFECTS: string[] = [
  "Você conta tudo em voz baixa: degraus, janelas, pessoas. O total nunca bate.",
  "Espelhos deixam de ser confiáveis. O seu reflexo chega sempre um instante atrasado.",
  "Alguém do grupo lhe parece um impostor. Você não diz quem, mas fica de olho.",
  "Um cheiro de terra molhada segue você por toda parte, e só você o sente.",
  "Você passa a falar de si mesmo na terceira pessoa.",
  "Portas fechadas viram uma ofensa. Você precisa abrir todas, mesmo quando é má ideia.",
  "Você ouve um telefone tocar ao longe e se irrita porque ninguém atende.",
  "O chão parece inclinado. Você anda apoiado nas paredes.",
  "Você guarda objetos sem valor nos bolsos e se recusa a explicar o motivo.",
  "Toda frase que ouve soa como deboche. Você responde na defensiva.",
  "Você tem certeza de que já viveu esta cena e tenta corrigir o que deu errado.",
  "O silêncio incomoda demais. Você cantarola, batuca ou puxa conversa na hora errada.",
  "Você perde a noção das horas e insiste que já é noite, ou que ainda não amanheceu.",
  "Uma cor específica o deixa apavorado. Escolha qual e evite tudo o que for dela.",
  "Você pede desculpas a pessoas que não estão ali.",
  "Suas mãos parecem de outra pessoa. Você desconfia de tudo o que elas pegam.",
  "Você ri quando deveria ter medo e só percebe pelo olhar dos outros.",
  "Você vê um desenho se repetir em manchas, rachaduras e sombras, e quer copiá-lo.",
  "Ficar sozinho é impossível. Você segue o colega mais próximo até nos lugares errados.",
  "Você decide que descansar é perigoso e tenta manter todo mundo acordado.",
];

// Rola 1d20 e retorna um efeito de insanidade.
export function rollInsanity(): { roll: number; effect: string } {
  const roll = Math.floor(Math.random() * 20) + 1;
  return { roll, effect: INSANITY_EFFECTS[roll - 1] };
}

// ─── Estados de sanidade ─────────────────────────────────────────────────────

export type SanityStatus = "estavel" | "perturbado" | "enlouquecendo" | "insano";

export const SANITY_STATUS_LABEL: Record<SanityStatus, string> = {
  estavel: "Estável",
  perturbado: "Perturbado",
  enlouquecendo: "Enlouquecendo",
  insano: "Insano",
};

// Perturbado: SAN < metade da máxima. Enlouquecendo: SAN 0.
export function sanityStatus(sanCurrent: number, sanMax: number): SanityStatus {
  if (sanCurrent <= 0) return "enlouquecendo";
  if (sanCurrent < sanMax / 2) return "perturbado";
  return "estavel";
}

export function isPerturbado(sanCurrent: number, sanMax: number): boolean {
  return sanCurrent > 0 && sanCurrent < sanMax / 2;
}

// ─── Estados de vida (PV) ────────────────────────────────────────────────────

export type LifeStatus = "saudavel" | "machucado" | "morrendo" | "inconsciente";

// Machucado: PV <= metade. Morrendo/inconsciente: PV 0.
export function lifeStatus(pvCurrent: number, pvMax: number): LifeStatus {
  if (pvCurrent <= 0) return "morrendo";
  if (pvCurrent <= pvMax / 2) return "machucado";
  return "saudavel";
}
