"use client";

import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { BookMarked, BookOpen, Dices, PenLine, Printer } from "lucide-react";
import { Button, ButtonLink, Monogram, Page, Panel, Tabs } from "@/components/kit";
import type { PlaySystem } from "@/components/play/theme";
import { SYSTEM_COPY } from "@/components/dashboard/systemCopy";
import { ShareSheetButton } from "@/components/party/ShareSheetButton";
import { useSheetAccess } from "@/components/party/SheetAccess";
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
export function SheetPage({ mode, onMode, preload, actions, rules, ownPrint, name, portraitUrl, subtitle, manage, children }: {
  mode: SheetMode;
  onMode: (m: SheetMode) => void;
  /** Pede o chunk da aba Jogar antes do clique (mouse ou foco na barra de abas). */
  preload?: () => void;
  /** Só o que é regra do jogo (evoluir); Regras, Imprimir e Compartilhar saem daqui. */
  actions?: ReactNode;
  /** Troca o link do guia quando o sistema tem o manual dentro da própria ficha. */
  rules?: ReactNode;
  /** A ficha traz a própria folha de impressão (5ª Edição); sem isso imprime o papel da aba Ficha. */
  ownPrint?: boolean;
  name: string;
  portraitUrl?: string | null;
  subtitle: string;
  /** Exportar e excluir: caminho da API do personagem e para onde voltar. */
  manage: { characterId: string; system: PlaySystem; redirectTo: string };
  children: ReactNode;
}) {
  const api = `/api/${manage.system}/characters/${manage.characterId}`;
  const editor = useSheetAccess()?.editor;

  function print() {
    // O papel só existe na aba Ficha, e precisa estar na tela antes do diálogo abrir.
    if (!ownPrint && mode !== "ficha") flushSync(() => onMode("ficha"));
    window.print();
  }

  return (
    <Page className={ownPrint || mode !== "ficha" ? "no-print" : "dsh-print"}>
      <div className="dsh-bar" onPointerEnter={preload} onFocus={preload}>
        <Tabs items={TABS} value={mode} onChange={onMode} label="Modos da ficha" />
        <div className="dsh-bar__actions">
          {actions}
          {rules ?? <ButtonLink href={SYSTEM_COPY[manage.system].guideHref} target="_blank" variant="secondary" icon={<BookMarked />}>Regras</ButtonLink>}
          <Button variant="secondary" icon={<Printer />} onClick={print}>Imprimir</Button>
          {!editor && <ShareSheetButton characterId={manage.characterId} />}
        </div>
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
