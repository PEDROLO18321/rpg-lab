"use client";

// Nome clicável de uma pessoa (no chat, no mapa): abre o cartão com o perfil
// curto e os botões de amizade.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Dialog, ButtonLink, Skeleton, Note } from "@/components/kit";
import type { FriendStatus } from "@/lib/friends/service";
import { colorOf } from "@/components/chat/people";
import { PersonActions } from "./PersonActions";
import "./friends.css";

interface Profile { id: string; name: string; since: string; status: FriendStatus; me: string }

export function PersonButton({ id, name, className, style, children }: {
  id: string; name: string; className?: string; style?: CSSProperties; children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`fr-name ${className ?? ""}`} style={style} title={`Ver ${name}`} onClick={() => setOpen(true)}>
        {children ?? name}
      </button>
      {open && <PersonDialog id={id} name={name} onClose={() => setOpen(false)} />}
    </>
  );
}

function PersonDialog({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const [p, setP] = useState<Profile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    fetch(`/api/friends/${id}`)
      .then(async (r) => (r.ok ? r.json() : Promise.reject(new Error((await r.json().catch(() => ({}))).error ?? "Não abriu."))))
      .then((data) => alive && setP(data), (e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, [id]);

  return (
    <Dialog open onClose={onClose} title={p?.name ?? name}>
      <div className="fr-card">
        <PersonFace id={id} name={p?.name ?? name} size={64} />
        {error && <Note tone="bad">{error}</Note>}
        {!p && !error && <Skeleton h={80} w="100%" />}
        {p && (
          <>
            <p className="k-small">No Ficha Forge desde {new Date(p.since).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</p>
            <PersonActions id={id} me={p.me} name={p.name} status={p.status} onStatus={(status) => setP({ ...p, status })} />
            <ButtonLink href={p.status === "self" ? "/dashboard/amigos" : `/dashboard/perfil/${id}`} variant="ghost" size="sm" onClick={onClose}>
              {p.status === "self" ? "Abrir meu perfil" : "Ver perfil"}
            </ButtonLink>
          </>
        )}
      </div>
    </Dialog>
  );
}

export function PersonFace({ id, name, size = 40 }: { id: string; name: string; size?: number }) {
  return (
    <span className="fr-face" style={{ "--who": colorOf(id), width: size, height: size, fontSize: size * 0.42 } as CSSProperties} aria-hidden>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
