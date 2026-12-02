import {
  ArrowLeft, ArrowRight, ArrowUp, BookOpen, Brain, Camera, Coffee, Crosshair, Moon, RotateCcw, Save, ShieldHalf, TrendingUp, Wind, X, Calculator, Check, ChevronDown, CircleAlert, Cloud, Copy,
  Dices, Download, Ellipsis, Eye, EyeOff, FileText, Layers, Link2, Lock, LogOut, Plus,
  Rocket, ScrollText, Search, Share2, ShieldCheck, Skull, Smartphone, Sparkles, Star, Swords,
  Trash2, UserPlus, UserRound, UsersRound, WandSparkles, Zap,
  // Brasões de D&D (raças, classes e antecedentes no assistente de criação).
  Axe, BicepsFlexed, BookOpenText, BowArrow, Castle, Church, Cog, Compass, Crown, Drama, Feather,
  Flame, FlaskRound, Footprints, Hammer, HandFist, HeartPulse, KeyRound, Leaf, Medal, MoonStar,
  MountainSnow, Music, Pickaxe, Rat, ShieldPlus, ShipWheel, Sun, VenetianMask, Wheat, ZodiacAries,
  type LucideIcon,
} from "lucide-react";

// Um único conjunto de ícones de linha em toda a interface pública. Os nomes
// são semânticos (o que o ícone significa), não os da biblioteca: trocar de
// biblioteca no futuro mexe só neste arquivo.
const ICONS = {
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  arrowUp: ArrowUp,
  brain: Brain,
  camera: Camera,
  coffee: Coffee,
  target: Crosshair,
  moon: Moon,
  reset: RotateCcw,
  save: Save,
  shieldHalf: ShieldHalf,
  trendingUp: TrendingUp,
  wind: Wind,
  close: X,
  book: BookOpen,
  calculator: Calculator,
  check: Check,
  chevronDown: ChevronDown,
  alert: CircleAlert,
  cloud: Cloud,
  copy: Copy,
  dice: Dices,
  download: Download,
  more: Ellipsis,
  eye: Eye,
  eyeOff: EyeOff,
  file: FileText,
  layers: Layers,
  link: Link2,
  lock: Lock,
  logout: LogOut,
  plus: Plus,
  rocket: Rocket,
  scroll: ScrollText,
  search: Search,
  share: Share2,
  shield: ShieldCheck,
  skull: Skull,
  phone: Smartphone,
  sparkles: Sparkles,
  star: Star,
  sword: Swords,
  trash: Trash2,
  userPlus: UserPlus,
  user: UserRound,
  users: UsersRound,
  wand: WandSparkles,
  zap: Zap,
  // Brasões de D&D
  axe: Axe,
  biceps: BicepsFlexed,
  bow: BowArrow,
  castle: Castle,
  cog: Cog,
  compass: Compass,
  crown: Crown,
  drama: Drama,
  feather: Feather,
  fist: HandFist,
  flame: Flame,
  footprints: Footprints,
  hammer: Hammer,
  heartPulse: HeartPulse,
  holyShield: ShieldPlus,
  horns: ZodiacAries,
  key: KeyRound,
  leaf: Leaf,
  mask: VenetianMask,
  medal: Medal,
  moonStar: MoonStar,
  mountain: MountainSnow,
  music: Music,
  pickaxe: Pickaxe,
  potion: FlaskRound,
  rat: Rat,
  shipWheel: ShipWheel,
  spellbook: BookOpenText,
  sun: Sun,
  temple: Church,
  wheat: Wheat,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  size?: 16 | 20 | 24 | 28 | 32;
  /** Sem rótulo o ícone é decorativo e some para o leitor de tela. */
  label?: string;
  className?: string;
}

export function Icon({ name, size = 20, label, className }: IconProps) {
  const Cmp = ICONS[name];
  return (
    <Cmp
      size={size}
      strokeWidth={1.75}
      className={className}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable="false"
    />
  );
}
