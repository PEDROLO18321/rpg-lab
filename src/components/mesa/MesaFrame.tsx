"use client";

import { CalendarDays, Compass, Home } from "lucide-react";
import { Badge, ButtonLink, Empty, Skeleton } from "@/components/kit";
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

/** Link de volta no cabeçalho da mesa. */
export function MesaBack({ href }: { href: string }) {
  return <ButtonLink href={href} variant="ghost" size="sm">Todas as mesas</ButtonLink>;
}

interface Facts { nextSessionAt: string | null; sessions: unknown[]; clues: { discovered: boolean }[] }

/** Selos do cabeçalho: próxima sessão, sessões registradas e pistas reveladas. `children` vem antes. */
export function MesaFacts({ c, children }: { c: Facts; children?: ReactNode }) {
  const next = c.nextSessionAt ? new Date(c.nextSessionAt) : null;
  return (
    <span className="k-row">
      {children}
      <Badge tone={next ? "accent" : "neutral"} icon={<CalendarDays />}>
        {next ? next.toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "Sem sessão marcada"}
      </Badge>
      <Badge>{c.sessions.length} {c.sessions.length === 1 ? "sessão" : "sessões"}</Badge>
      {c.clues.length > 0 && <Badge tone="good">{c.clues.filter((x) => x.discovered).length}/{c.clues.length} pistas reveladas</Badge>}
    </span>
  );
}

/** Cabeçalho de cada ferramenta da Mesa: ícone, título, uma linha de ajuda e ações. */
export function ToolHead({ icon, title, lead, actions }: { icon: ReactNode; title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mesa-tool__head">
      <div className="mesa-tool__text">
        <div className="mesa-tool__title">
          <span className="mesa-tool__icon" aria-hidden>{icon}</span>
          <h2 className="k-h2">{title}</h2>
        </div>
        {lead && <p className="k-text">{lead}</p>}
      </div>
      {actions && <div className="k-row">{actions}</div>}
    </div>
  );
}
