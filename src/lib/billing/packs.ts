// ─── Pacotes de espaços de personagem ────────────────────────────────────────
// Pagamento único: o espaço é da pessoa para sempre, sem assinatura. Os pacotes
// somam em User.extraSlots (lib/access/quota.ts), que vale só nos sistemas que
// a licença deixa cobrar. A compra (Stripe + webhook) ainda não existe: quando
// existir, o webhook confirmado soma `slots` e nada mais muda aqui.

/** Espaços que contam como "sem limite" (o teto de User.extraSlots é 999). */
export const UNLIMITED_SLOTS = 999;

export interface SlotPack {
  id: "pack5" | "unlimited";
  /** Espaços somados à conta. */
  slots: number;
  /** Preço em centavos de real. */
  priceBRL: number;
}

export const SLOT_PACKS: readonly SlotPack[] = [
  { id: "pack5", slots: 5, priceBRL: 1290 },
  { id: "unlimited", slots: UNLIMITED_SLOTS, priceBRL: 3490 },
];

/** A compra ainda não abriu: os botões mostram "Em breve". */
export const PURCHASE_OPEN = false;

export const packById = (id: string) => SLOT_PACKS.find((p) => p.id === id) ?? null;
