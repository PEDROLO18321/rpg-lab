// Constante separada do Dice3D.tsx para que consumidores possam importá-la
// sem puxar three.js para o bundle principal (Dice3D é lazy via next/dynamic).
export const TUMBLE_MS = 900;

/** Duração da rolagem do dado numerado da landing. */
export const HERO_ROLL_MS = 1500;
