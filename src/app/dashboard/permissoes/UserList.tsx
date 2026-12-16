"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, SearchX, UsersRound } from "lucide-react";
import { Empty, Field, Input, Monogram, Note } from "@/components/kit";
import { ALL_SYSTEMS } from "@/components/play/theme";
import { SYSTEM_NAME } from "@/components/ui/systemArt";
import type { Feature } from "@/lib/access/features";
import "./permissoes.css";

interface UserRow { id: string; name: string; email: string; allowed: Feature[] }

const GROUPS: { title: string; items: { id: Feature; label: string }[] }[] = [
  { title: "Sistemas", items: ALL_SYSTEMS.map((id) => ({ id, label: SYSTEM_NAME[id] })) },
  { title: "Ferramentas", items: [{ id: "mapa", label: "Mapa tático" }, { id: "oraculo", label: "Oráculo" }] },
];

const summary = (allowed: Feature[]) =>
  GROUPS.map((g) => `${g.items.filter((i) => allowed.includes(i.id)).length} de ${g.items.length} ${g.title.toLowerCase()}`).join(", ");

// Busca no servidor (a lista pode ser grande) e chaves por pessoa.
export function UserList({ users, total, query }: { users: UserRow[]; total: number; query: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [text, setText] = useState(query);
  const [searching, startSearch] = useTransition();

  useEffect(() => {
    const q = text.trim();
    if (q === query) return;
    const t = setTimeout(() => startSearch(() => router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false })), 300);
    return () => clearTimeout(t);
  }, [text, query, pathname, router]);

  return (
    <div className="k-stack">
      <Field label="Buscar usuário" htmlFor="pm-busca">
        <Input id="pm-busca" type="search" maxLength={100} value={text} onChange={(e) => setText(e.target.value)} placeholder="Nome ou e-mail" autoComplete="off" />
      </Field>

      <p className="k-small" role="status" aria-live="polite">
        {searching
          ? "Buscando…"
          : total > users.length
            ? `Mostrando ${users.length} de ${total} usuários. Busque para achar os outros.`
            : `${total} ${total === 1 ? "usuário" : "usuários"}`}
      </p>

      {users.length > 0 ? (
        <ul className="pm-list">{users.map((u) => <UserItem key={u.id} user={u} />)}</ul>
      ) : query ? (
        <Empty icon={<SearchX />} title="Ninguém com esse nome">Confira a grafia ou busque pelo e-mail.</Empty>
      ) : (
        <Empty icon={<UsersRound />} title="Nenhum usuário ainda">Quem criar uma conta aparece aqui.</Empty>
      )}
    </div>
  );
}

function UserItem({ user }: { user: UserRow }) {
  const [allowed, setAllowed] = useState(user.allowed);
  const [failed, setFailed] = useState(false);

  const set = (feature: Feature, on: boolean) =>
    setAllowed((a) => (on ? [...a, feature] : a.filter((f) => f !== feature)));

  async function toggle(feature: Feature, on: boolean) {
    set(feature, on);
    setFailed(false);
    const res = await fetch(`/api/permissoes/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feature, allowed: on }),
    }).catch(() => null);
    if (!res?.ok) { set(feature, !on); setFailed(true); }
  }

  return (
    <li>
      <details className="pm-user">
        <summary>
          <Monogram name={user.name} size={44} />
          <span className="pm-user__id"><b>{user.name}</b><small>{user.email}</small></span>
          <small className="pm-user__sum">{summary(allowed)}</small>
          <ChevronDown aria-hidden />
        </summary>
        <div className="pm-user__body">
          {failed && <Note tone="bad">Não foi possível salvar. Confira a conexão e tente de novo.</Note>}
          {GROUPS.map((g) => (
            <fieldset key={g.title} className="pm-group">
              <legend>{g.title}</legend>
              {g.items.map((i) => (
                <label key={i.id} className="pm-switch">
                  <span>{i.label}</span>
                  <input type="checkbox" role="switch" checked={allowed.includes(i.id)} onChange={(e) => toggle(i.id, e.target.checked)} />
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </details>
    </li>
  );
}
