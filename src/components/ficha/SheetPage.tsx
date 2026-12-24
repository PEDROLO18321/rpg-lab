"use client";

import type { ReactNode } from "react";
import { BookOpen, Dices, PenLine } from "lucide-react";
import { Monogram, Page, Panel, Tabs } from "@/components/kit";
import { DeleteCharacterButton } from "@/components/dashboard/DeleteCharacterButton";
import { ExportJsonButton } from "@/components/dashboard/ExportJsonButton";
import "./frame.css";

export type SheetMode = "ficha" | "jogar" | "editar";

const TABS = [
  { id: "ficha" as const, label: "Ficha", icon: <BookOpen /> },
  { id: "jogar" as const, label: "Jogar", icon: <Dices /> },
  { id: "editar" as const, label: "Editar", icon: <PenLine /> },
];

/** Página do personagem nos seis sistemas: três modos, ações à direita e o gerenciamento no fim. */
export function SheetPage({ mode, onMode, preload, actions, name, portraitUrl, subtitle, manage, children }: {
  mode: SheetMode;
  onMode: (m: SheetMode) => void;
  /** Pede o chunk da aba Jogar antes do clique (mouse ou foco na barra de abas). */
  preload?: () => void;
  actions?: ReactNode;
  name: string;
  portraitUrl?: string | null;
  subtitle: string;
  /** Exportar e excluir: caminho da API do personagem e para onde voltar. */
  manage: { characterId: string; system: string; redirectTo: string };
  children: ReactNode;
}) {
  const api = `/api/${manage.system}/characters/${manage.characterId}`;
  return (
    <Page width="wide" className="no-print">
      <div className="dsh-bar" onPointerEnter={preload} onFocus={preload}>
        <Tabs items={TABS} value={mode} onChange={onMode} label="Modos da ficha" />
        <div className="dsh-bar__actions">{actions}</div>
      </div>

      {/* Na aba Ficha, o cabeçalho é o da própria ficha. */}
      {mode !== "ficha" && (
        <div className="dsh-hero">
          <Monogram name={name} src={portraitUrl} size={64} />
          <div className="dsh-hero__text">
            <h1 className="k-h1">{name}</h1>
            <p className="k-text">{subtitle}</p>
          </div>
        </div>
      )}

      {children}

      <Panel title="Gerenciar personagem" pad="tight" eyebrow="Fora do jogo">
        <div className="k-row k-row--between">
          <ExportJsonButton exportUrl={`${api}/export`} characterName={name} systemSlug={manage.system} />
          <div><DeleteCharacterButton characterId={manage.characterId} characterName={name} apiPath={api} redirectTo={manage.redirectTo} /></div>
        </div>
      </Panel>
    </Page>
  );
}
