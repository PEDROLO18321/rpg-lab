"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Plus, Swords, UserRound, UsersRound } from "lucide-react";
import { SYSTEM_COPY } from "@/components/dashboard/systemCopy";
import type { PlaySystem } from "@/components/play/theme";
import { SYSTEM_ART, systemName } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { useT } from "@/lib/i18n/client";

// Escolha de sistema do início: a lista troca o painel ao lado, que ganha a
// arte, a cor e os atalhos do sistema escolhido.

export interface HubSystem { characters: number; mesas: number; last: { id: string; name: string } | null }

const summary = ({ characters: c, mesas: m }: HubSystem, t: ReturnType<typeof useT>) =>
  c + m === 0
    ? t({ pt: "Ainda não jogou", en: "Not played yet" })
    : [
        c && `${c} ${c === 1 ? t({ pt: "ficha", en: "sheet" }) : t({ pt: "fichas", en: "sheets" })}`,
        m && `${m} ${m === 1 ? t({ pt: "mesa", en: "campaign" }) : t({ pt: "mesas", en: "campaigns" })}`,
      ].filter(Boolean).join(", ");

export function SystemHub({ order, systems, initial }: { order: PlaySystem[]; systems: Record<PlaySystem, HubSystem>; initial: PlaySystem }) {
  const t = useT();
  const [id, setId] = useState(initial);
  const copy = SYSTEM_COPY[id];
  const mine = systems[id];
  const base = `/dashboard/${id}`;

  const actions = [
    ...(mine.last ? [{ href: `${base}/${mine.last.id}`, icon: <Swords />, title: t({ pt: "Continuar jogando", en: "Keep playing" }), text: mine.last.name }] : []),
    { href: `${base}/new`, icon: <Plus />, title: copy.create, text: t({ pt: "Passo a passo ou ficha pronta", en: "Step by step or a ready-made sheet" }) },
    { href: `${base}/jogador`, icon: <UserRound />, title: t({ pt: "Personagens", en: "Characters" }), text: mine.characters ? t({ pt: `${mine.characters} na sua conta`, en: `${mine.characters} on your account` }) : t({ pt: "Sua lista, ainda vazia", en: "Your list, still empty" }) },
    { href: `${base}/mestre`, icon: <UsersRound />, title: t({ pt: "Mesas", en: "Campaigns" }), text: mine.mesas ? t({ pt: `${mine.mesas} em andamento`, en: `${mine.mesas} in progress` }) : t({ pt: `Conduza como ${copy.master}`, en: "Run one as Game Master" }) },
    { href: copy.guideHref, icon: <BookOpen />, title: t({ pt: "Guia do sistema", en: "System guide" }), text: t({ pt: "Entenda como se joga", en: "Learn how to play" }) },
  ];

  return (
    <div className="mh-hub" style={systemVars(id)}>
      <div className="mh-hub__list" role="group" aria-label={t({ pt: "Sistemas", en: "Systems" })}>
        {order.map((s) => (
          <button key={s} type="button" aria-pressed={s === id} onClick={() => setId(s)} style={systemVars(s)}>
            <Image src={SYSTEM_ART[s]} alt="" width={96} height={96} />
            <span><b>{systemName(s, t.lang)}</b><small>{summary(systems[s], t)}</small></span>
          </button>
        ))}
      </div>

      <div className="mh-hub__panel">
        <div key={id} className="mh-hub__art">
          <Image src={SYSTEM_ART[id]} alt="" fill sizes="(max-width: 860px) 100vw, 820px" />
          <div className="mh-hub__title" aria-live="polite">
            <h3>{systemName(id, t.lang)}</h3>
            <p>{copy.pitch}</p>
          </div>
        </div>
        <div className="mh-acts">
          {actions.map((a) => (
            <Link key={a.title} href={a.href} className="mh-act">
              {a.icon}
              <span><b>{a.title}</b><small>{a.text}</small></span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
