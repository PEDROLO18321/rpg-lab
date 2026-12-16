"use client";

import { Compass, Home, Map as MapIcon } from "lucide-react";
import { ButtonLink, Empty, Skeleton, Stat, cx } from "@/components/kit";
import { SheetBalloon } from "@/components/backdrop/BattleBalloon";
import type { ReactNode } from "react";
import "./mesa.css";

/** Esqueleto enquanto a mesa chega do servidor, com o balão da batalha por cima. */
export function MesaLoading() {
  return (
    <div className="k-page k-page--wide bb-page" aria-busy="true">
      <span role="status" className="sr-only">Abrindo a mesa…</span>
      <Skeleton h={28} w="40%" />
      <Skeleton h={72} />
      <div className="k-ws"><Skeleton h={360} /><Skeleton h={360} /></div>
      <div className="bb-page__spot"><SheetBalloon table /></div>
    </div>
  );
}

/** Mesa que não existe (ou não é sua). */
export function MesaMissing({ backHref }: { backHref: string }) {
  return (
    <div className="k-page k-page--narrow">
      <Empty
        icon={<Compass />}
        title="Esta mesa não está aqui"
        action={<ButtonLink href={backHref} icon={<Home />}>Voltar às mesas</ButtonLink>}
      >
        Ela pode ter sido excluída, ou pertence a outra conta. Volte à lista e abra uma das suas.
      </Empty>
    </div>
  );
}

/** Ações do cabeçalho da mesa, iguais nos dois sistemas. */
export function MesaActions({ backHref }: { backHref: string }) {
  return (
    <>
      <ButtonLink href="/dashboard/mapa" variant="secondary" icon={<MapIcon />}>Mapa tático</ButtonLink>
      <ButtonLink href={backHref} variant="ghost" icon={<Home />}>Todas as mesas</ButtonLink>
    </>
  );
}

export interface PulseItem { label: string; value: ReactNode; sub?: ReactNode; onClick?: () => void; accent?: boolean }

/** Faixa de situação: o que está em jogo agora, com atalho para a ferramenta. */
export function MesaPulse({ items }: { items: PulseItem[] }) {
  return (
    <div className="mesa-pulse k-stagger">
      {items.map((s, i) => (
        <div key={s.label} style={{ "--i": i } as React.CSSProperties}>
          <Stat label={s.label} value={s.value} sub={s.sub} accent={s.accent} onClick={s.onClick} />
        </div>
      ))}
    </div>
  );
}

/** Cabeçalho de ferramenta dentro do Workspace. */
export function ToolHead({ title, lead, actions, className }: { title: ReactNode; lead?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cx("mesa-tool__head", className)}>
      <div>
        <h2 className="k-h2">{title}</h2>
        {lead && <p className="k-text">{lead}</p>}
      </div>
      {actions && <div className="k-row">{actions}</div>}
    </div>
  );
}
