"use client";

// ─── Corpo comum das fichas ──────────────────────────────────────────────────
// Mesma grade das áreas de Jogar (components/play/PlayShell): faixa de vitais
// em largura cheia, depois duas colunas `1.4fr / 1fr`. Ficha e Jogar passam a
// ter o mesmo esqueleto, então alternar entre as abas não reposiciona nada.
//
// Antes eram três formatos: D&D e Cthulhu em `1fr 1fr`, Ordem e Star Wars em
// `1.4fr / 1fr`, e o Tormenta sem colunas nenhuma, só empilhando.

import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import "./sheet.css";

interface Props {
  /**
   * Projeta a cor do sistema na subárvore do corpo. O `SheetHeader` faz o
   * mesmo na dele, mas os dois são irmãos: sem isto, `var(--accent-light)` no
   * meio da ficha cairia no dourado global e o Star Wars sairia dourado.
   */
  system: PlaySystem;
  /** Vitais, chips derivados e alertas — largura cheia, no topo. */
  band?: React.ReactNode;
  /** Coluna larga: atributos, perícias, poderes, magias, inventário. */
  left: React.ReactNode;
  /** Coluna estreita: identidade, antecedentes, equipamento, notas. */
  right: React.ReactNode;
  /** Blocos que ocupam a largura toda, abaixo das colunas. */
  full?: React.ReactNode;
}

export function SheetShell({ system, band, left, right, full }: Props) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        ...systemVars(system),
      }}
    >
      {band}

      {/* Fluxo em duas colunas balanceadas: os cartões de `left` e depois os de
          `right` descem pela primeira coluna e continuam na segunda, e o
          navegador equilibra as alturas. Ficha com perícias longas e lateral
          curta (ou o contrário) não deixa mais um buraco embaixo de uma das
          colunas, e subir de nível / ganhar itens reequilibra sozinho. */}
      <div className="sheet-flow">
        {left}
        {right}
      </div>

      {full}
    </div>
  );
}

/** Faixa de vitais: PV, PM, Sanidade, Sorte — os cartões grandes do topo. */
export function SheetVitals({ children, minCard = 200 }: { children: React.ReactNode; minCard?: number }) {
  return (
    <div
      className="sheet-vitals"
      style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(${minCard}px, 1fr))`, gap: 12 }}
    >
      {children}
    </div>
  );
}

/** Linha de chips derivados: Defesa, Deslocamento, NEX, dinheiro. */
export function SheetChips({ children }: { children: React.ReactNode }) {
  return <div className="sheet-chips">{children}</div>;
}
