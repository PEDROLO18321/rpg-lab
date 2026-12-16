"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Plus, Swords, UserRound, UsersRound } from "lucide-react";
import { SYSTEM_COPY } from "@/components/dashboard/systemCopy";
import type { PlaySystem } from "@/components/play/theme";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";

// Escolha de sistema do início: a lista troca o painel ao lado, que ganha a
// arte, a cor e os atalhos do sistema escolhido.

export interface HubSystem { characters: number; mesas: number; last: { id: string; name: string } | null }

const summary = ({ characters: c, mesas: m }: HubSystem) =>
  c + m === 0 ? "Ainda não jogou" : [c && `${c} ${c === 1 ? "ficha" : "fichas"}`, m && `${m} ${m === 1 ? "mesa" : "mesas"}`].filter(Boolean).join(", ");

export function SystemHub({ order, systems, initial }: { order: PlaySystem[]; systems: Record<PlaySystem, HubSystem>; initial: PlaySystem }) {
  const [id, setId] = useState(initial);
  const copy = SYSTEM_COPY[id];
  const mine = systems[id];
  const base = `/dashboard/${id}`;

  const actions = [
    ...(mine.last ? [{ href: `${base}/${mine.last.id}`, icon: <Swords />, title: "Continuar jogando", text: mine.last.name }] : []),
    { href: `${base}/new`, icon: <Plus />, title: copy.create, text: "Passo a passo ou ficha pronta" },
    { href: `${base}/jogador`, icon: <UserRound />, title: "Personagens", text: mine.characters ? `${mine.characters} na sua conta` : "Sua lista, ainda vazia" },
    { href: `${base}/mestre`, icon: <UsersRound />, title: "Mesas", text: mine.mesas ? `${mine.mesas} em andamento` : `Conduza como ${copy.master}` },
    { href: copy.guideHref, icon: <BookOpen />, title: "Guia do sistema", text: "Entenda como se joga" },
  ];

  return (
    <div className="mh-hub" style={systemVars(id)}>
      <div className="mh-hub__list" role="group" aria-label="Sistemas">
        {order.map((s) => (
          <button key={s} type="button" aria-pressed={s === id} onClick={() => setId(s)} style={systemVars(s)}>
            <Image src={SYSTEM_ART[s]} alt="" width={96} height={96} />
            <span><b>{SYSTEM_NAME[s]}</b><small>{summary(systems[s])}</small></span>
          </button>
        ))}
      </div>

      <div className="mh-hub__panel">
        <div key={id} className="mh-hub__art">
          <Image src={SYSTEM_ART[id]} alt="" fill sizes="(max-width: 860px) 100vw, 820px" />
          <div className="mh-hub__title" aria-live="polite">
            <h3>{SYSTEM_NAME[id]}</h3>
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
