import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardNav } from "./DashboardNav";
import { SystemHero } from "@/components/ui/SystemHero";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { systemVars } from "@/components/ui/systemTheme";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import "./dashboard-ui.css";

interface Props {
  system: PlaySystem;
  userName: string;
  systemName: string;
  backLabel: string;
  eyebrow: string;
  /** "Meus" + destaque ("Heróis"). */
  titleLead: string;
  titleHighlight: string;
  createLabel: string;
  count: number;
  emptyTitle: string;
  emptyText: string;
  /** Os cartões (CharacterCard & cia), já renderizados pela página do sistema. */
  children: ReactNode;
}

// Moldura única das seis listas "Meus personagens". A página do sistema só busca
// os dados e escolhe o cartão; cabeçalho, grade responsiva, estado vazio e o
// atalho de "novo" ficam iguais em todos — e a cor do sistema vem das variáveis.
export function PlayerListPage({
  system, userName, systemName, backLabel, eyebrow, titleLead, titleHighlight, createLabel, count,
  emptyTitle, emptyText, children,
}: Props) {
  const createHref = `/dashboard/${system}/new`;

  return (
    <div style={{ ...systemVars(system), minHeight: "100vh", background: "transparent" }}>
      <DashboardNav
        userName={userName}
        systemName={systemName}
        systemHref={`/dashboard/${system}`}
        backLabel={backLabel}
        accentColor={PLAY_THEME[system].accent}
      />

      <main id="conteudo" style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 24px 96px" }}>
        <SystemHero
          system={system}
          eyebrow={eyebrow}
          title={<>{titleLead} <span className="ui-hl">{titleHighlight}</span></>}
          actions={count > 0 ? <Button href={createHref} icon="plus" size="lg">{createLabel}</Button> : undefined}
        />

        {count === 0 ? (
          <EmptyState
            icon="sparkles"
            title={emptyTitle}
            text={emptyText}
            action={<Button href={createHref} icon="plus" size="lg">{createLabel}</Button>}
          />
        ) : (
          <>
            <div className="pl-count"><Badge>{count} {count === 1 ? "ficha" : "fichas"}</Badge></div>
            <div className="pl-grid">
              {children}
              <Link href={createHref} className="pl-new">
                <span className="pl-new__plus"><Icon name="plus" size={20} /></span>
                {createLabel}
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
