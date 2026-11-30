// ─── TORMENTA 20 (Jogo do Ano) — Equipamento (Capítulo 3) + Ameaças de Arton ──
// Fonte: Tabelas 3-1 a 3-6 do Livro Básico JdA (págs. 140–163) e "Bazar
// Monstruoso" do Ameaças de Arton (págs. 392–399). Moeda: Tibar (T$).
// No JdA o peso virou ESPAÇOS (carga = 10 + 2 por ponto de Força).
// Só mecânica; descrições são resumos curtos. Sem I/O.

export type ItemSource = "JdA" | "Ameaças";

export interface Weapon {
  id: string;
  name: string;
  category: "simples" | "marcial" | "exotica" | "fogo";
  /** "Ataque à Distância" ou "Corpo a Corpo — <empunhadura>" (play.ts distingue pelo grupo). */
  group: string;
  /** Empunhadura da tabela do livro. */
  grip: "leve" | "uma-mao" | "duas-maos";
  damage: string;
  critical: string;
  range?: string;
  damageType?: string;
  price: number; // T$ (0 = grátis / fácil acesso)
  spaces: number;
  special?: string;
  source: ItemSource;
  page?: number;
}

const CC_L = "Corpo a Corpo — Leve";
const CC_1 = "Corpo a Corpo — Uma Mão";
const CC_2 = "Corpo a Corpo — Duas Mãos";
const AD_L = "Ataque à Distância — Leve";
const AD_1 = "Ataque à Distância — Uma Mão";
const AD_2 = "Ataque à Distância — Duas Mãos";

type WeaponInput = Omit<Weapon, "id" | "source" | "page" | "grip">;

function slug(name: string): string {
  return name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function mkWeapons(list: WeaponInput[], source: ItemSource, page: number): Weapon[] {
  return list.map((w) => ({
    ...w,
    // A tabela do livro separa por propósito + empunhadura; guardamos a empunhadura à parte.
    grip: w.group.endsWith("Leve") ? "leve" : w.group.endsWith("Uma Mão") ? "uma-mao" : "duas-maos",
    group: w.group.startsWith("Ataque") ? "Ataque à Distância" : w.group,
    id: slug(w.name), source, page,
  }));
}

// Tabela 3-3 (JdA, págs. 144–145). Habilidades de arma vêm das descrições (págs. 146–150).
export const WEAPONS: Weapon[] = [
  ...mkWeapons([
    // Simples
    { name: "Adaga", category: "simples", group: CC_L, damage: "1d4", critical: "19", range: "Curto", damageType: "Perfuração", price: 2, spaces: 1, special: "Arremessável; +5 em Ladinagem para ocultá-la; pode usar Des no ataque em vez de For" },
    { name: "Espada curta", category: "simples", group: CC_L, damage: "1d6", critical: "19", damageType: "Perfuração", price: 10, spaces: 1 },
    { name: "Foice", category: "simples", group: CC_L, damage: "1d6", critical: "x3", damageType: "Corte", price: 4, spaces: 1 },
    { name: "Clava", category: "simples", group: CC_1, damage: "1d6", critical: "x2", damageType: "Impacto", price: 0, spaces: 1 },
    { name: "Lança", category: "simples", group: CC_1, damage: "1d6", critical: "x2", range: "Curto", damageType: "Perfuração", price: 2, spaces: 1, special: "Arremessável" },
    { name: "Maça", category: "simples", group: CC_1, damage: "1d8", critical: "x2", damageType: "Impacto", price: 12, spaces: 1 },
    { name: "Bordão", category: "simples", group: CC_2, damage: "1d6/1d6", critical: "x2", damageType: "Impacto", price: 0, spaces: 2, special: "Dupla" },
    { name: "Pique", category: "simples", group: CC_2, damage: "1d8", critical: "x2", damageType: "Perfuração", price: 2, spaces: 2, special: "Alongada" },
    { name: "Tacape", category: "simples", group: CC_2, damage: "1d10", critical: "x2", damageType: "Impacto", price: 0, spaces: 2 },
    { name: "Azagaia", category: "simples", group: AD_1, damage: "1d6", critical: "x2", range: "Médio", damageType: "Perfuração", price: 1, spaces: 1, special: "Arremessável; corpo a corpo com –5 no ataque" },
    { name: "Besta leve", category: "simples", group: AD_1, damage: "1d8", critical: "19", range: "Médio", damageType: "Perfuração", price: 35, spaces: 1, special: "Disparo; recarregar = ação de movimento; usa virotes" },
    { name: "Funda", category: "simples", group: AD_1, damage: "1d4", critical: "x2", range: "Médio", damageType: "Impacto", price: 0, spaces: 1, special: "Aplica mod. de Força ao dano; recarregar = ação de movimento; usa pedras" },
    { name: "Arco curto", category: "simples", group: AD_2, damage: "1d6", critical: "x3", range: "Médio", damageType: "Perfuração", price: 30, spaces: 2, special: "Disparo; pode ser usado montado; usa flechas" },
    // Marciais
    { name: "Machadinha", category: "marcial", group: CC_L, damage: "1d6", critical: "x3", range: "Curto", damageType: "Corte", price: 6, spaces: 1, special: "Arremessável" },
    { name: "Cimitarra", category: "marcial", group: CC_1, damage: "1d6", critical: "18", damageType: "Corte", price: 15, spaces: 1, special: "Ágil" },
    { name: "Espada longa", category: "marcial", group: CC_1, damage: "1d8", critical: "19", damageType: "Corte", price: 15, spaces: 1 },
    { name: "Florete", category: "marcial", group: CC_1, damage: "1d6", critical: "18", damageType: "Perfuração", price: 20, spaces: 1, special: "Ágil" },
    { name: "Machado de batalha", category: "marcial", group: CC_1, damage: "1d8", critical: "x3", damageType: "Corte", price: 10, spaces: 1 },
    { name: "Mangual", category: "marcial", group: CC_1, damage: "1d8", critical: "x2", damageType: "Impacto", price: 8, spaces: 1, special: "Versátil (+2 para desarmar)" },
    { name: "Martelo de guerra", category: "marcial", group: CC_1, damage: "1d8", critical: "x3", damageType: "Impacto", price: 12, spaces: 1 },
    { name: "Picareta", category: "marcial", group: CC_1, damage: "1d6", critical: "x4", damageType: "Perfuração", price: 8, spaces: 1 },
    { name: "Tridente", category: "marcial", group: CC_1, damage: "1d8", critical: "x2", range: "Curto", damageType: "Perfuração", price: 15, spaces: 1, special: "Versátil (+2 para derrubar); arremessável" },
    { name: "Alabarda", category: "marcial", group: CC_2, damage: "1d10", critical: "x3", damageType: "Corte/perfuração", price: 10, spaces: 2, special: "Alongada" },
    { name: "Alfange", category: "marcial", group: CC_2, damage: "2d4", critical: "18", damageType: "Corte", price: 75, spaces: 2 },
    { name: "Gadanho", category: "marcial", group: CC_2, damage: "2d4", critical: "x4", damageType: "Corte", price: 18, spaces: 2 },
    { name: "Lança montada", category: "marcial", group: CC_2, damage: "1d8", critical: "x3", damageType: "Perfuração", price: 10, spaces: 2, special: "Alongada; uma mão se montado; +2d8 em investida montada (dado extra não multiplica no crítico)" },
    { name: "Machado de guerra", category: "marcial", group: CC_2, damage: "1d12", critical: "x3", damageType: "Corte", price: 20, spaces: 2 },
    { name: "Marreta", category: "marcial", group: CC_2, damage: "3d4", critical: "x2", damageType: "Impacto", price: 20, spaces: 2 },
    { name: "Montante", category: "marcial", group: CC_2, damage: "2d6", critical: "19", damageType: "Corte", price: 50, spaces: 2 },
    { name: "Arco longo", category: "marcial", group: AD_2, damage: "1d8", critical: "x3", range: "Médio", damageType: "Perfuração", price: 100, spaces: 2, special: "Aplica mod. de Força ao dano; não pode ser usado montado; usa flechas" },
    { name: "Besta pesada", category: "marcial", group: AD_2, damage: "1d12", critical: "19", range: "Médio", damageType: "Perfuração", price: 50, spaces: 2, special: "Recarregar = ação padrão; usa virotes" },
    // Exóticas
    { name: "Chicote", category: "exotica", group: CC_1, damage: "1d3", critical: "x2", damageType: "Corte", price: 2, spaces: 1, special: "Alcance 4,5m; ágil; versátil (+2 para derrubar e desarmar)" },
    { name: "Espada bastarda", category: "exotica", group: CC_1, damage: "1d10", critical: "19", damageType: "Corte", price: 35, spaces: 1, special: "Adaptável; pode ser usada como marcial de duas mãos" },
    { name: "Katana", category: "exotica", group: CC_1, damage: "1d8", critical: "19", damageType: "Corte", price: 100, spaces: 1, special: "Adaptável; ágil; pode ser usada como marcial de duas mãos" },
    { name: "Machado anão", category: "exotica", group: CC_1, damage: "1d10", critical: "x3", damageType: "Corte", price: 30, spaces: 1, special: "Pode ser usado como marcial de duas mãos" },
    { name: "Corrente de espinhos", category: "exotica", group: CC_2, damage: "2d4/2d4", critical: "19", damageType: "Corte", price: 25, spaces: 2, special: "Alcance 4,5m; ágil; dupla; versátil (+2 para derrubar e desarmar)" },
    { name: "Machado táurico", category: "exotica", group: CC_2, damage: "2d8", critical: "x3", damageType: "Corte", price: 50, spaces: 2, special: "Desbalanceada (–2 no ataque)" },
    { name: "Rede", category: "exotica", group: AD_1, damage: "—", critical: "—", range: "Curto", price: 20, spaces: 1, special: "Não causa dano; enreda o alvo (até uma categoria de tamanho maior que você); 5 PV" },
    // Fogo
    { name: "Pistola", category: "fogo", group: AD_L, damage: "2d6", critical: "19/x3", range: "Curto", damageType: "Perfuração", price: 250, spaces: 1, special: "Recarregar = ação padrão; usa balas" },
    { name: "Mosquete", category: "fogo", group: AD_2, damage: "2d8", critical: "19/x3", range: "Médio", damageType: "Perfuração", price: 500, spaces: 2, special: "Recarregar = ação padrão; usa balas" },
  ], "JdA", 144),
  // Ameaças de Arton — Tabela 3-1: Novas Armas (p. 394)
  ...mkWeapons([
    { name: "Porrete", category: "simples", group: CC_L, damage: "1d6", critical: "x2", damageType: "Impacto", price: 2, spaces: 1, special: "Dano não letal" },
    { name: "Zarabatana", category: "simples", group: AD_1, damage: "1d3", critical: "x2", range: "Curto", damageType: "Perfuração", price: 5, spaces: 1, special: "+2 na CD de veneno inoculado pelos dardos (20 dardos: T$ 2, 0,5 espaço)" },
    { name: "Neko-te", category: "marcial", group: CC_L, damage: "1d4", critical: "19", damageType: "Corte", price: 10, spaces: 1, special: "+2 em Atletismo para escalar e conta como mão livre; duas neko-te: +1,5m no deslocamento ao escalar" },
    { name: "Gládio", category: "marcial", group: CC_1, damage: "1d6", critical: "19/x3", damageType: "Perfuração", price: 12, spaces: 1 },
    { name: "Tetsubo", category: "marcial", group: CC_2, damage: "1d10", critical: "x2", damageType: "Impacto", price: 20, spaces: 2, special: "Versátil (+2 para derrubar e empurrar)" },
    { name: "Traque", category: "fogo", group: AD_L, damage: "2d6", critical: "19/x3", range: "Curto", damageType: "Perfuração", price: 75, spaces: 1, special: "Errar com resultado ímpar no d20 avaria a arma; recarregar = ação padrão" },
    { name: "Arcabuz", category: "fogo", group: AD_2, damage: "2d10", critical: "19/x3", range: "Médio", damageType: "Perfuração", price: 800, spaces: 2, special: "Desbalanceada; recarregar = ação padrão" },
    { name: "Bacamarte", category: "fogo", group: AD_2, damage: "4d6", critical: "19/x3", range: "Especial", damageType: "Perfuração", price: 450, spaces: 2, special: "Cone de 6m (alcance máximo), compara com a Defesa de cada criatura; recarregar = ação completa e 2 balas" },
    { name: "Açoite finntroll", category: "exotica", group: CC_1, damage: "1d8", critical: "x2", damageType: "Corte", price: 30, spaces: 1, special: "Alvo que sofra dano fica com –2 em perícias e dano por 1 rodada" },
    { name: "Espada vespa", category: "exotica", group: CC_1, damage: "2d4", critical: "18", damageType: "Corte ou perfuração", price: 75, spaces: 1, special: "Alterna entre dano de corte e de perfuração" },
    { name: "Pistola-punhal", category: "exotica", group: CC_1, damage: "1d6", critical: "18", damageType: "Perfuração", price: 300, spaces: 1, special: "Híbrida. Modo corpo a corpo (ágil) = campos acima; modo arma de fogo: 2d6, crítico 19/x3, alcance curto. Disparo no corpo a corpo = +2d6; modo fogo exige proficiência em armas de fogo" },
    { name: "Mordida do diabo", category: "exotica", group: CC_1, damage: "1d4", critical: "x2", damageType: "Perfuração", price: 30, spaces: 1, special: "Ágil; versátil (+2 para agarrar e desarmar); alcança até 3m" },
    { name: "Presa de serpente", category: "exotica", group: CC_1, damage: "1d8", critical: "17", damageType: "Corte", price: 1000, spaces: 1, special: "Crítico aumenta o dano em um passo antes de multiplicar; ágil; não aceita material especial" },
    { name: "Lança de fogo", category: "exotica", group: CC_2, damage: "1d10", critical: "x3", damageType: "Perfuração", price: 1000, spaces: 2, special: "Híbrida. Modo corpo a corpo (alongada) = campos acima; modo arma de fogo: 2d8, crítico 19/x3, alcance médio. Disparo no corpo a corpo = +2d8" },
    { name: "Shuriken", category: "exotica", group: AD_L, damage: "1d4", critical: "x2", range: "Curto", damageType: "Perfuração", price: 1, spaces: 0.5, special: "1x por rodada, gaste 1 PM para um ataque extra (grátis com Arremesso Múltiplo)" },
    { name: "Arpão", category: "exotica", group: AD_1, damage: "1d10", critical: "x3", range: "Curto", damageType: "Perfuração", price: 30, spaces: 1, special: "Arremessável; prende no alvo (corda 9m); corpo a corpo com –5" },
  ], "Ameaças", 394),
];

export const WEAPON_BY_ID: Record<string, Weapon> = Object.fromEntries(WEAPONS.map((w) => [w.id, w]));

// Tabela 3-4: Munições (JdA p. 151). Pacote = 20 munições.
export interface Ammo { id: string; name: string; price: number; spaces: number; source: ItemSource }
export const AMMO: Ammo[] = [
  { id: "balas", name: "Balas (20)", price: 20, spaces: 1, source: "JdA" },
  { id: "flechas", name: "Flechas (20)", price: 1, spaces: 1, source: "JdA" },
  { id: "pedras", name: "Pedras (20)", price: 0.5, spaces: 1, source: "JdA" },
  { id: "virotes", name: "Virotes (20)", price: 2, spaces: 1, source: "JdA" },
  { id: "dardos", name: "Dardos de zarabatana (20)", price: 2, spaces: 0.5, source: "Ameaças" },
];

export interface Armor {
  id: string;
  name: string;
  category: "leve" | "pesada" | "escudo";
  defenseBonus: number;
  armorPenalty: number; // negativo, como na tabela
  price: number;
  spaces: number;
  special?: string;
  source: ItemSource;
  page?: number;
}

// Tabela 3-5 (JdA p. 153) + Tabela 3-2 do Ameaças (p. 395).
export const ARMORS: Armor[] = [
  { id: "acolchoada", name: "Armadura acolchoada", category: "leve", defenseBonus: 1, armorPenalty: 0, price: 5, spaces: 2, special: "+2 em Fortitude", source: "JdA", page: 153 },
  { id: "couro", name: "Armadura de couro", category: "leve", defenseBonus: 2, armorPenalty: 0, price: 20, spaces: 2, source: "JdA", page: 153 },
  { id: "couro-batido", name: "Couro batido", category: "leve", defenseBonus: 3, armorPenalty: -1, price: 35, spaces: 2, source: "JdA", page: 153 },
  { id: "gibao-peles", name: "Gibão de peles", category: "leve", defenseBonus: 4, armorPenalty: -3, price: 25, spaces: 2, source: "JdA", page: 153 },
  { id: "couraca", name: "Couraça", category: "leve", defenseBonus: 5, armorPenalty: -4, price: 500, spaces: 2, source: "JdA", page: 153 },
  { id: "brunea", name: "Brunea", category: "pesada", defenseBonus: 5, armorPenalty: -2, price: 50, spaces: 5, source: "JdA", page: 153 },
  { id: "cota-malha", name: "Cota de malha", category: "pesada", defenseBonus: 6, armorPenalty: -2, price: 150, spaces: 5, source: "JdA", page: 153 },
  { id: "loriga-segmentada", name: "Loriga segmentada", category: "pesada", defenseBonus: 7, armorPenalty: -3, price: 250, spaces: 5, source: "JdA", page: 153 },
  { id: "meia-armadura", name: "Meia armadura", category: "pesada", defenseBonus: 8, armorPenalty: -4, price: 600, spaces: 5, source: "JdA", page: 153 },
  { id: "armadura-completa", name: "Armadura completa", category: "pesada", defenseBonus: 10, armorPenalty: -5, price: 3000, spaces: 5, special: "Feita sob medida (T$ 200 para adaptar a novo usuário)", source: "JdA", page: 153 },
  { id: "escudo-leve", name: "Escudo leve", category: "escudo", defenseBonus: 1, armorPenalty: -1, price: 5, spaces: 1, special: "Como arma (exige proficiência marcial): 1d4 impacto, x2; perde o bônus até o próximo turno", source: "JdA", page: 153 },
  { id: "escudo-pesado", name: "Escudo pesado", category: "escudo", defenseBonus: 2, armorPenalty: -2, price: 15, spaces: 2, special: "Como arma (exige proficiência marcial): 1d6 impacto, x2; perde o bônus até o próximo turno", source: "JdA", page: 153 },
  { id: "armadura-ossos", name: "Armadura de ossos", category: "leve", defenseBonus: 3, armorPenalty: -2, price: 120, spaces: 2, special: "+1 em Intimidação e na CD de seus efeitos de medo", source: "Ameaças", page: 395 },
  { id: "veste-teia-aranha", name: "Veste de teia de aranha", category: "leve", defenseBonus: 4, armorPenalty: 0, price: 3000, spaces: 2, special: "+5 em Furtividade; não aceita material especial", source: "Ameaças", page: 395 },
  { id: "armadura-quitina", name: "Armadura de quitina", category: "pesada", defenseBonus: 7, armorPenalty: -3, price: 350, spaces: 5, special: "Não reduz o deslocamento", source: "Ameaças", page: 395 },
  { id: "escudo-couro", name: "Escudo de couro", category: "escudo", defenseBonus: 1, armorPenalty: -1, price: 3, spaces: 1, special: "+2 de Defesa extra contra ataques à distância; não serve como arma", source: "Ameaças", page: 395 },
];

export const ARMOR_BY_ID: Record<string, Armor> = Object.fromEntries(ARMORS.map((a) => [a.id, a]));

// No JdA o atributo entra direto (sem modificador). Armadura pesada: não soma Destreza
// na Defesa (e reduz deslocamento em 3m — regra de movimento, não de Defesa).
// O parâmetro mantém o nome antigo `desMod` por compatibilidade com as telas.
export function computeTormentaDefense(desMod: number, armorId: string | null, shieldId: string | null): number {
  const armor = armorId ? ARMOR_BY_ID[armorId] : null;
  const shield = shieldId ? ARMOR_BY_ID[shieldId] : null;
  const desApplied = armor?.category === "pesada" ? 0 : desMod;
  return 10 + desApplied + (armor?.defenseBonus ?? 0) + (shield?.defenseBonus ?? 0);
}

/** Soma das penalidades de armadura e escudo (valor negativo ou 0). */
export function totalArmorPenalty(armorId: string | null, shieldId: string | null): number {
  return (armorId ? ARMOR_BY_ID[armorId]?.armorPenalty ?? 0 : 0) + (shieldId ? ARMOR_BY_ID[shieldId]?.armorPenalty ?? 0 : 0);
}

export type GearCategory =
  | "aventura" | "ferramenta" | "vestuario" | "esoterico" | "alquimico"
  | "alimentacao" | "animal" | "veiculo";

export interface GearItem {
  id: string;
  name: string;
  category: GearCategory;
  subcategory?: "preparado" | "catalisador" | "veneno";
  price: number;
  /** Espaços de carga; undefined = não ocupa espaço ("—" na tabela). */
  spaces?: number;
  description: string;
  source: ItemSource;
  page?: number;
}

type G = [name: string, category: GearCategory, price: number, spaces: number | undefined, description: string, subcategory?: GearItem["subcategory"]];

function mkGear(list: G[], source: ItemSource, page: number): GearItem[] {
  return list.map(([name, category, price, spaces, description, subcategory]) => ({
    id: slug(name), name, category, price, spaces, description, source, page, ...(subcategory ? { subcategory } : {}),
  }));
}

// Tabela 3-6 (JdA, págs. 156–157) com as regras das descrições (págs. 155–163).
export const GEAR: GearItem[] = [
  ...mkGear([
    // Equipamento de aventura
    ["Água benta", "aventura", 10, 0.5, "Ação padrão: 2d10 de dano de luz em morto-vivo, demônio ou diabo em alcance curto (Reflexos reduz à metade)."],
    ["Algemas", "aventura", 15, 1, "Prende criatura Média; escapar exige Acrobacia CD 30 ou Força CD 25."],
    ["Arpéu", "aventura", 5, 1, "Prender exige Pontaria CD 15; com corda, +5 em Atletismo para subir."],
    ["Bandoleira de poções", "aventura", 20, 1, "Vestida, saca itens alquímicos e poções como ação livre."],
    ["Barraca", "aventura", 10, 1, "Conta como saco de dormir para 2 pessoas; +2 em Sobrevivência para acampar."],
    ["Corda", "aventura", 1, 1, "10m de corda de cânhamo; +5 em Atletismo para descer; arrebentar = Força CD 20."],
    ["Espelho", "aventura", 10, 1, "Observar cantos, sinais de luz."],
    ["Lampião", "aventura", 7, 1, "Ilumina raio de 15m; carga de óleo dura uma cena."],
    ["Mochila", "aventura", 2, undefined, "Não conta como item vestido; não ocupa espaço."],
    ["Mochila de aventureiro", "aventura", 50, undefined, "Vestida, aumenta sua capacidade de carga em 2 espaços."],
    ["Óleo", "aventura", 0.1, 0.5, "Combustível de lampião; arremessado (ação padrão, curto): +1d6 de dano de fogo se o alvo sofrer fogo e fica em chamas."],
    ["Organizador de pergaminhos", "aventura", 25, 1, "Vestido, saca pergaminhos como ação livre."],
    ["Pé de cabra", "aventura", 2, 1, "+5 em Força para abrir portas, janelas e baús; como arma, estatísticas de clava."],
    ["Saco de dormir", "aventura", 1, 1, "Necessário para descansar bem ao relento."],
    ["Símbolo sagrado", "aventura", 5, 1, "Vestido ou empunhado, de seu deus: +1 em testes de resistência."],
    ["Tocha", "aventura", 0.1, 1, "Ilumina raio de 9m por uma cena; arma simples leve (1d4 impacto + 1 fogo, x2)."],
    ["Vara de madeira (3m)", "aventura", 0.2, 1, "Haste de 3m; frágil demais para arma."],
    // Ferramentas
    ["Alaúde élfico", "ferramenta", 300, 1, "Empunhado, usa Inspiração como ação de movimento; instrumento musical."],
    ["Coleção de livros", "ferramenta", 75, 1, "+1 em uma perícia de Conhecimento, Guerra, Misticismo, Nobreza ou Religião."],
    ["Equipamento de viagem", "ferramenta", 10, 1, "Sem ele, –5 em Sobrevivência para acampar; não inclui saco de dormir nem barraca."],
    ["Estojo de disfarces", "ferramenta", 50, 1, "Sem ele, –5 em Enganação para disfarce."],
    ["Flauta mística", "ferramenta", 150, 1, "Bardo que empunha: +1 na CD de suas magias; instrumento musical."],
    ["Gazua", "ferramenta", 5, 1, "Sem ela, –5 em Ladinagem para abrir fechaduras."],
    ["Instrumentos de ofício", "ferramenta", 30, 1, "Um para cada Ofício; sem eles, –5 na perícia."],
    ["Instrumento musical", "ferramenta", 35, 1, "Instrumento típico; empunhe com as duas mãos para os benefícios de bardo."],
    ["Luneta", "ferramenta", 100, 1, "+5 em Percepção para observar em alcance longo ou além."],
    ["Maleta de medicamentos", "ferramenta", 50, 1, "Sem ela, –5 em Cura."],
    ["Sela", "ferramenta", 20, 1, "Sem ela, –5 em Cavalgar; não ocupa espaço quando usada no animal."],
    ["Tambor das profundezas", "ferramenta", 80, 1, "Empunhado, dobra o alcance de Inspiração e Músicas de Bardo; instrumento musical."],
    // Vestuário
    ["Andrajos de aldeão", "vestuario", 1, 1, "+2 em Investigação para interrogar; –2 em perícias de Carisma contra quem se importa com classe social."],
    ["Bandana", "vestuario", 5, 1, "+1 em Intimidação."],
    ["Botas reforçadas", "vestuario", 20, 1, "+1,5m no deslocamento se reduzido por terreno difícil."],
    ["Camisa bufante", "vestuario", 25, 1, "+1 em Atuação."],
    ["Capa esvoaçante", "vestuario", 25, 1, "+1 em Enganação."],
    ["Capa pesada", "vestuario", 15, 1, "+1 em Fortitude."],
    ["Casaco longo", "vestuario", 20, 1, "+5 em Fortitude contra frio; penalidade de armadura –2."],
    ["Chapéu arcano", "vestuario", 50, 1, "+1 PM, só com Caminho do Arcanista."],
    ["Enfeite de elmo", "vestuario", 15, 1, "Resistência a medo +2."],
    ["Farrapos de ermitão", "vestuario", 1, 1, "–2 em Diplomacia e Investigação para interrogar; +2 em Adestramento."],
    ["Gorro de ervas", "vestuario", 75, 1, "+1 em Vontade."],
    ["Luva de pelica", "vestuario", 5, 1, "+1 em Ladinagem."],
    ["Manopla", "vestuario", 10, 1, "Seus ataques desarmados passam a ser letais; conta como arma para melhorias e encantos."],
    ["Manto camuflado", "vestuario", 12, 1, "+2 em Furtividade no terreno correto."],
    ["Manto eclesiástico", "vestuario", 20, 1, "+1 em Religião."],
    ["Robe místico", "vestuario", 50, 1, "+1 em Misticismo."],
    ["Sapatos de camurça", "vestuario", 8, 1, "+1 em Acrobacia."],
    ["Tabardo", "vestuario", 10, 1, "+1 em Diplomacia."],
    ["Traje da corte", "vestuario", 100, 1, "Sem ele em ambientes nobres, –5 em perícias de Carisma."],
    ["Traje de viajante", "vestuario", 10, undefined, "Roupa padrão de aventureiros; não ocupa espaço."],
    ["Veste de seda", "vestuario", 25, 1, "+1 em Reflexos."],
    // Esotéricos
    ["Bolsa de pó", "esoterico", 300, 1, "Magia de encantamento ou ilusão: +2 PM para gastar em aprimoramentos."],
    ["Cajado arcano", "esoterico", 1000, 2, "Duas mãos: +1 no limite de PM e na CD das magias arcanas; usa estatísticas de bordão."],
    ["Cetro elemental", "esoterico", 750, 1, "Magia do tipo da pedra (ácido, eletricidade, fogo ou frio): +1 dado de dano do mesmo tipo."],
    ["Costela de lich", "esoterico", 300, 1, "Suas magias causam +1d6 de dano de trevas; você não recupera PV por efeitos mágicos de cura."],
    ["Dedo de ente", "esoterico", 200, 1, "Ao gastar 1+ PM em magia, role 1d4: com 4 recupera 1 PM."],
    ["Luva de ferro", "esoterico", 150, 1, "Magias arcanas pessoais que dão bônus na Defesa ou resistência: +1 no bônus."],
    ["Medalhão de prata", "esoterico", 750, 1, "Magias de alcance pessoal custam –1 PM."],
    ["Orbe cristalino", "esoterico", 750, 1, "+1 no limite de PM em magias arcanas."],
    ["Tomo hermético", "esoterico", 1500, 1, "+2 na CD das magias arcanas de uma escola."],
    ["Varinha arcana", "esoterico", 100, 1, "+1 na CD das magias arcanas."],
    // Alquímicos — preparados
    ["Ácido", "alquimico", 10, 0.5, "Ação padrão, curto: 2d4 de dano de ácido (Reflexos reduz à metade).", "preparado"],
    ["Bálsamo restaurador", "alquimico", 10, 0.5, "Ação completa: recupera 2d4 PV.", "preparado"],
    ["Bomba", "alquimico", 50, 0.5, "Acender (movimento) e arremessar (padrão, curto): 6d6 de impacto em 3m (Reflexos reduz à metade).", "preparado"],
    ["Cosmético", "alquimico", 30, 0.5, "Ação completa: +2 em perícias de Carisma até o fim da cena.", "preparado"],
    ["Elixir do amor", "alquimico", 100, 0.5, "Quem bebe fica enfeitiçado pela primeira criatura que vir (Vontade anula); 1d3 dias.", "preparado"],
    ["Essência de mana", "alquimico", 50, 0.5, "Ação padrão: recupera 1d4 PM.", "preparado"],
    ["Fogo alquímico", "alquimico", 10, 0.5, "Ação padrão, curto: 1d6 de fogo e em chamas (Reflexos reduz à metade e evita as chamas).", "preparado"],
    ["Pó do desaparecimento", "alquimico", 100, 0.5, "Alvo fica invisível por 2d6 rodadas (o usuário não sabe quando acaba).", "preparado"],
    // Alquímicos — catalisadores
    ["Baga-de-fogo", "alquimico", 30, 0.5, "Catalisador: +1d6 de dano de fogo na magia.", "catalisador"],
    ["Dente-de-dragão", "alquimico", 45, 0.5, "Catalisador: +1 dado de dano do mesmo tipo na magia.", "catalisador"],
    ["Essência abissal", "alquimico", 150, 0.5, "Catalisador: dados de dano de magias de fogo sobem uma categoria (até d12).", "catalisador"],
    ["Líquen lilás", "alquimico", 30, 0.5, "Catalisador: +1d6 de dano de frio na magia.", "catalisador"],
    ["Musgo púrpura", "alquimico", 45, 0.5, "Catalisador: +2 na CD de magias de ilusão.", "catalisador"],
    ["Ossos de monstro", "alquimico", 45, 0.5, "Catalisador: +2 na CD de magias de necromancia.", "catalisador"],
    ["Pó de cristal", "alquimico", 30, 0.5, "Catalisador: magias de encantamento custam –1 PM.", "catalisador"],
    ["Pó de giz", "alquimico", 30, 0.5, "Catalisador: magias de convocação custam –1 PM.", "catalisador"],
    ["Ramo verdejante", "alquimico", 45, 0.5, "Catalisador: magias de cura curam +1 PV por dado.", "catalisador"],
    ["Saco de sal", "alquimico", 45, 0.5, "Catalisador: +2 na CD de magias de abjuração.", "catalisador"],
    ["Seixo de âmbar", "alquimico", 30, 0.5, "Catalisador: magias de transmutação custam –1 PM.", "catalisador"],
    ["Terra de cemitério", "alquimico", 30, 0.5, "Catalisador: +1d6 de dano de trevas na magia.", "catalisador"],
    // Alquímicos — venenos
    ["Beladona", "alquimico", 1500, 0.5, "Ingestão: paralisado por 3 rodadas (lento se passar); CD de fabricar e resistir +5.", "veneno"],
    ["Bruma sonolenta", "alquimico", 150, 0.5, "Inalação: inconsciente (enjoado por 1 rodada se passar).", "veneno"],
    ["Cicuta", "alquimico", 60, 0.5, "Ingestão: perde 1d12 PV por rodada por 3 rodadas (1d12 uma vez se passar).", "veneno"],
    ["Essência de sombra", "alquimico", 100, 0.5, "Contato: debilitado (fraco se passar).", "veneno"],
    ["Névoa tóxica", "alquimico", 30, 0.5, "Inalação: perde 1d12 PV por rodada por 3 rodadas (1d12 uma vez se passar).", "veneno"],
    ["Peçonha comum", "alquimico", 15, 0.5, "Contato: perde 1d12 PV.", "veneno"],
    ["Peçonha concentrada", "alquimico", 90, 0.5, "Contato: perde 1d12 PV por rodada por 3 rodadas (1d12 se passar).", "veneno"],
    ["Peçonha potente", "alquimico", 600, 0.5, "Contato: perde 2d12 PV por rodada por 3 rodadas (2d12 se passar).", "veneno"],
    ["Pó de lich", "alquimico", 3000, 0.5, "Ingestão: perde 4d12 PV por rodada por 5 rodadas (4d12 se passar); CD de fabricar e resistir +5.", "veneno"],
    ["Riso de Nimb", "alquimico", 150, 0.5, "Inalação: confuso (lento por 1 rodada se passar).", "veneno"],
    // Alimentação
    ["Batata valkariana", "alimentacao", 2, 0.5, "Prato especial: +1d6 em um teste à escolha até o fim do dia."],
    ["Gorad quente", "alimentacao", 18, 0.5, "Prato especial: +2 PM temporários."],
    ["Macarrão de Yuvalin", "alimentacao", 6, 0.5, "Prato especial: +5 PV temporários."],
    ["Prato do aventureiro", "alimentacao", 1, 0.5, "Prato especial: na próxima noite de sono, +1 PV recuperado por nível."],
    ["Ração de viagem", "alimentacao", 0.5, 0.5, "Alimenta uma pessoa por um dia; estraga em 24h se molhada."],
    ["Refeição comum", "alimentacao", 0.3, 0.5, "Refeição típica de taverna."],
    ["Sopa de peixe", "alimentacao", 1, 0.5, "Prato especial: na próxima noite de sono, +1 PM recuperado por nível."],
    // Animais (parceiros iniciantes)
    ["Alforje", "animal", 30, undefined, "Preso à sela: a montaria carrega até 10 espaços para você."],
    ["Cão de caça", "animal", 150, undefined, "Parceiro perseguidor (Adestramento) ou montaria de Pequenos e Minúsculos."],
    ["Cavalo", "animal", 75, undefined, "Parceiro montaria; sem treino, Cavalgar CD 20 por rodada em combate."],
    ["Cavalo de guerra", "animal", 400, undefined, "Montaria treinada; dispensa o teste de Cavalgar em combate."],
    ["Estábulo (por dia)", "animal", 0.1, undefined, "Inclui alimentação do animal."],
    ["Pônei", "animal", 5, undefined, "Montaria de raças Pequenas; sem treino, Cavalgar CD 20 por rodada."],
    ["Pônei de guerra", "animal", 30, undefined, "Montaria treinada; dispensa o teste de Cavalgar em combate."],
    ["Trobo", "animal", 60, undefined, "Ave de carga, tração e montaria."],
    // Veículos
    ["Balão goblin", "veiculo", 200, undefined, "Enorme, voo 12m, Defesa 5, 100 PV; 8 criaturas Médias ou 160 espaços."],
    ["Carroça", "veiculo", 150, undefined, "Grande, deslocamento 9m, Defesa 8, 50 PV; 4 criaturas Médias ou 80 espaços."],
    ["Carruagem", "veiculo", 500, undefined, "Como carroça, com cabine fechada (cobertura leve) para 4 pessoas."],
    ["Canoa", "veiculo", 70, undefined, "Como carroça, com deslocamento de natação."],
    ["Veleiro", "veiculo", 10000, undefined, "Navio de três mastros."],
  ], "JdA", 156),
  // Ameaças de Arton — Tabela 3-3: Novos Itens Gerais (p. 398)
  ...mkGear([
    ["Caixa de voz", "aventura", 50, 1, "1d4 cargas: gaste uma ao usar habilidade de bardo ou nobre de alcance curto/médio para aumentá-lo em um passo."],
    ["Corda de teia", "aventura", 100, 1, "10m; arrebentar exige 5 de dano de corte ou Força CD 28."],
    ["Dente de wisphago", "aventura", 100, 1, "Gasto para refazer teste de resistência contra magia arcana com +2."],
    ["Ankh solar", "esoterico", 450, 1, "Arma leve simples (1d6, 19, corte); magias com resistência: +2 PM impede cura de PV por 1 rodada."],
    ["Tomo de guerra", "esoterico", 300, 1, "Magia de evocação: +1 PM para aprimoramentos."],
    ["Tomo do rancor", "esoterico", 750, 1, "Magias de dano: +2 PM para +2d8+2 de dano de corte, impacto ou perfuração."],
    ["Bálsamo de drogadora", "alquimico", 60, 0.5, "Ação completa: cura 4d6+4 PV.", "preparado"],
    ["Bomba de fumaça", "alquimico", 15, 0.5, "Como bomba, mas cria fumaça em raio de 6m até o fim da cena (camuflagem leve a 1,5m, total a 3m+).", "preparado"],
    ["Elixir quimérico", "alquimico", 120, 0.5, "Ação padrão: mordida (1d6, x2, perfuração) até o fim da cena; ataque extra por 1 PM.", "preparado"],
    ["Éter elemental", "alquimico", 60, 0.5, "Ação padrão: arma ou 20 munições causam +1d4 de dano elemental até o fim da cena.", "preparado"],
    ["Isca putrefata", "alquimico", 60, 0.5, "Atrai mortos-vivos não inteligentes por 1d6 rodadas.", "preparado"],
    ["Lágrima pétrea", "alquimico", 30, 0.5, "Remove todos os efeitos de metamorfose do alvo (Reflexos evita).", "preparado"],
    ["Óleo de baleia", "alquimico", 30, 0.5, "Arma ou munições ignoram penalidades de combate submerso até o fim da cena.", "preparado"],
    ["Óleo de besouro", "alquimico", 50, 0.5, "Dobra duração/luz de lampião; como bomba: 4d6 de fogo e em chamas em 3m.", "preparado"],
    ["Pó azul", "alquimico", 150, 0.5, "Ação completa: recupera 2d4 PM.", "preparado"],
    ["Corrosivo mineral", "alquimico", 150, 0.5, "Catalisador: dados de dano de magias de ácido sobem uma categoria (até d12).", "catalisador"],
    ["Gelo extremo", "alquimico", 150, 0.5, "Catalisador: dados de dano de magias de frio sobem uma categoria (até d12).", "catalisador"],
    ["Pedaço de língua", "alquimico", 30, 0.5, "Catalisador: +1 na CD de Fortitude contra suas magias.", "catalisador"],
    ["Raio cristalizado", "alquimico", 150, 0.5, "Catalisador: dados de dano de magias de eletricidade sobem uma categoria (até d12).", "catalisador"],
    ["Esporos de cogumelo", "alquimico", 75, 0.5, "Inalação: paralisado (lento) por 1 rodada; depois imune na cena.", "veneno"],
    ["Peçonha anciã", "alquimico", 1800, 0.5, "Contato: perde 3d12 PV por rodada por 3 rodadas; ignora imunidade a veneno.", "veneno"],
    ["Peçonha irritante", "alquimico", 10, 0.5, "Contato: perde 1d6 PV; não pode ser resistido.", "veneno"],
    ["Veneno batráquio", "alquimico", 30, 0.5, "Contato: perde 1d12 PV e fica enjoado por 1 rodada.", "veneno"],
    ["Garra feroz", "vestuario", 60, 1, "Funciona como manopla e vale para armas naturais."],
    ["Manto do mantor", "vestuario", 450, 1, "Camuflagem total na escuridão completa, mesmo contra quem enxerga no escuro."],
    ["Manto pesado", "vestuario", 10, 1, "Imunidade a ofuscado; não conta como sob luz solar."],
    ["Sombreiro", "vestuario", 10, 1, "Resistência a efeitos de sentidos +2."],
    ["Traje selako", "vestuario", 90, 1, "+2 em Atletismo para nadar e +3m no deslocamento de natação."],
    ["Algravia", "alimentacao", 3, undefined, "+1 em perícias de Carisma; doses extras exigem Fortitude."],
    ["Banquete de canceronte", "alimentacao", 36, undefined, "1d4+1 dados de auxílio (1d4) para somar em testes."],
    ["Coc-au-triz", "alimentacao", 54, undefined, "Uma habilidade com custo em PM custa –1 PM."],
    ["Cozido de serpe", "alimentacao", 12, undefined, "+1 em todos os testes de perícia."],
    ["Gorlogg ensopado", "alimentacao", 6, undefined, "Na próxima noite de sono, +1 PV e PM recuperados por nível."],
    ["Omelete monstruosa", "alimentacao", 3, undefined, "+2 em dano e –2 em perícias de Sabedoria (+5/–5 com ovos de dragão)."],
    ["Sashimi de kraken", "alimentacao", 60, undefined, "+2 em Diplomacia e 5 PM temporários."],
    ["Bulette", "animal", 500, undefined, "Parceiro montaria iniciante (preço dobra fora da Grande Savana, Deserto da Perdição e Doherimm)."],
    ["Capivara", "animal", 60, undefined, "Montaria de personagens Pequenos e Minúsculos."],
    ["Corcel do deserto", "animal", 150, undefined, "Parceiro montaria."],
    ["Dromedário", "animal", 75, undefined, "Parceiro montaria."],
    ["Elefante", "animal", 1500, undefined, "Parceiro montaria."],
    ["Hiena", "animal", 220, undefined, "Parceiro especial (Adestramento) ou montaria de Pequenos e Minúsculos."],
    ["Leão", "animal", 800, undefined, "Parceiro montaria."],
    ["Rinoceronte", "animal", 600, undefined, "Parceiro montaria; raramente à venda."],
    ["Urso pardo", "animal", 300, undefined, "Parceiro montaria."],
  ], "Ameaças", 398),
];

export const GEAR_BY_ID: Record<string, GearItem> = Object.fromEntries(GEAR.map((g) => [g.id, g]));

// Tabela 3-1 (JdA p. 140): dinheiro inicial. Nível 1 é rolado (4d6).
export const STARTING_MONEY_DICE = "4d6"; // T$ no 1º nível
export const STARTING_MONEY_BY_LEVEL: Record<number, number> = {
  2: 300, 3: 600, 4: 1000, 5: 2000, 6: 3000, 7: 5000, 8: 7000, 9: 10000, 10: 13000,
  11: 19000, 12: 27000, 13: 36000, 14: 49000, 15: 66000, 16: 88000, 17: 110000, 18: 150000, 19: 200000, 20: 260000,
};

// Equipamento inicial (JdA p. 140): além dos itens da origem.
export const DEFAULT_STARTING_KIT = ["Mochila", "Saco de dormir", "Traje de viajante"];
/** Armaduras iniciais: couro, couro batido ou gibão (brunea se proficiente em pesadas; arcanistas começam sem armadura). */
export const STARTING_LIGHT_ARMOR_IDS = ["couro", "couro-batido", "gibao-peles"];
export const STARTING_HEAVY_ARMOR_ID = "brunea";
export const STARTING_SHIELD_ID = "escudo-leve"; // se proficiente em escudos
