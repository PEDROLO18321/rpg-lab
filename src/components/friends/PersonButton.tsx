"use client";

// Nome clicável de uma pessoa (no chat, no mapa): abre o cartão com o perfil
// curto (apelido, amigos em comum, online para amigos) e os botões de amizade.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Dialog, ButtonLink, Skeleton, Note } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import { intlLocale, type Lang } from "@/lib/i18n";
import type { Profile } from "@/lib/friends/service";
import { colorOf } from "@/components/chat/people";
import { PersonActions } from "./PersonActions";
import "./friends.css";

export function PersonButton({ id, name, className, style, children }: {
  id: string; name: string; className?: string; style?: CSSProperties; children?: ReactNode;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`fr-name ${className ?? ""}`} style={style} title={t({ pt: `Ver ${name}`, en: `View ${name}`, es: `Ver a ${name}`, zh: `查看 ${name}` })} onClick={() => setOpen(true)}>
        {children ?? name}
      </button>
      {open && <PersonDialog id={id} name={name} onClose={() => setOpen(false)} />}
    </>
  );
}

function PersonDialog({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const t = useT();
  const [p, setP] = useState<(Profile & { me: string }) | null>(null);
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
        <PersonFace id={id} name={p?.name ?? name} size={64} online={p?.online} />
        {error && <Note tone="bad">{error}</Note>}
        {!p && !error && <Skeleton h={80} w="100%" />}
        {p && (
          <>
            {p.handle && <p className="fr-handle">@{p.handle}</p>}
            {p.online !== null && <OnlineTag online={!!p.online} lastSeen={p.lastSeen} />}
            <p className="k-small">
              {t({ pt: "No Ficha Forge desde", en: "On Ficha Forge since", es: "En Ficha Forge desde", zh: "Ficha Forge 注册于" })}{" "}
              {new Date(p.since).toLocaleDateString(intlLocale(t.lang), { month: "long", year: "numeric" })}
              {p.status !== "self" && p.mutualCount > 0 && ` · ${mutualText(t.lang, p.mutualCount)}`}
            </p>
            <PersonActions id={id} me={p.me} name={p.name} status={p.status} onStatus={(status) => setP({ ...p, status })} blockAllowsRequests={p.blockAllowsRequests} />
            <ButtonLink href={`/dashboard/perfil/${id}`} variant="ghost" size="sm" onClick={onClose}>
              {p.status === "self" ? t({ pt: "Abrir meu perfil", en: "Open my profile", es: "Abrir mi perfil", zh: "打开我的资料" }) : t({ pt: "Ver perfil", en: "View profile", es: "Ver perfil", zh: "查看资料" })}
            </ButtonLink>
          </>
        )}
      </div>
    </Dialog>
  );
}

export function mutualText(lang: Lang, n: number): string {
  if (lang === "en") return n === 1 ? "1 mutual friend" : `${n} mutual friends`;
  if (lang === "es") return n === 1 ? "1 amigo en común" : `${n} amigos en común`;
  if (lang === "zh") return `${n} 位共同好友`;
  return n === 1 ? "1 amigo em comum" : `${n} amigos em comum`;
}

/** "Online" ou "Visto há 3 horas", só para amigos. */
export function OnlineTag({ online, lastSeen }: { online: boolean; lastSeen: string | null }) {
  const t = useT();
  if (online) return <span className="fr-online" data-on>{t({ pt: "Online", en: "Online", es: "En línea", zh: "在线" })}</span>;
  if (!lastSeen) return <span className="fr-online">{t({ pt: "Offline", en: "Offline", es: "Desconectado", zh: "离线" })}</span>;
  return <span className="fr-online">{t({ pt: "Visto", en: "Seen", es: "Visto", zh: "上次在线" })} {ago(t.lang, lastSeen)}</span>;
}

function ago(lang: Lang, iso: string): string {
  const rtf = new Intl.RelativeTimeFormat(intlLocale(lang), { numeric: "auto" });
  const min = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (min > -60) return rtf.format(Math.min(min, -1), "minute");
  const h = Math.round(min / 60);
  if (h > -24) return rtf.format(h, "hour");
  const d = Math.round(h / 24);
  return d > -30 ? rtf.format(d, "day") : rtf.format(Math.round(d / 30), "month");
}

export function PersonFace({ id, name, size = 40, online }: { id: string; name: string; size?: number; online?: boolean | null }) {
  return (
    <span className="fr-face" style={{ "--who": colorOf(id), width: size, height: size, fontSize: size * 0.42 } as CSSProperties} aria-hidden>
      {name.slice(0, 1).toUpperCase()}
      {online && <i className="fr-dot" />}
    </span>
  );
}
