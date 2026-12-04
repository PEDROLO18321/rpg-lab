import { COLORS } from "@/lib/map/board";

const NAMES = ["Dourado", "Vermelho", "Azul", "Verde", "Roxo", "Branco"];

export function Colors({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div className="mapa-colors" role="group" aria-label="Cor">
      {COLORS.map((c, i) => (
        <button key={c} type="button" aria-pressed={value === c} aria-label={NAMES[i]} title={NAMES[i]} onClick={() => onChange(c)}>
          <span style={{ background: c }} />
        </button>
      ))}
    </div>
  );
}
