"use client";

import { useState } from "react";
import { Settings, Users } from "lucide-react";
import { ButtonLink } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import type { Person, Profile } from "@/lib/friends/service";
import { PersonActions } from "./PersonActions";
import { OnlineTag, PersonButton, PersonFace, mutualText } from "./PersonButton";
import "./friends.css";

export function ProfileClient({ me, profile: p }: { me: string; profile: Profile }) {
  const t = useT();
  const [status, setStatus] = useState(p.status);
  // Os amigos dela só aparecem para quem é amigo; em comum, para todos.
  const friendsShown = status === "friends" || status === "self" ? p.friends : null;
  return (
    <div className="k-stack">
      <div className="fr-box fr-profile">
        <PersonFace id={p.id} name={p.name} size={72} online={status === "friends" && p.online} />
        <div className="fr-actions">
          {p.handle && <p className="fr-handle">@{p.handle}</p>}
          {status === "friends" && p.online !== null && <OnlineTag online={!!p.online} lastSeen={p.lastSeen} />}
          {status === "self" ? (
            <>
              <p className="k-small">{t({ pt: "Este é o seu perfil, do jeito que os outros veem.", en: "This is your profile, as others see it.", es: "Este es tu perfil, tal como lo ven los demás.", zh: "这是你的资料，也就是别人看到的样子。" })}</p>
              <div className="k-row">
                <ButtonLink href="/dashboard/amigos" variant="primary" icon={<Users />}>{t({ pt: "Amizades", en: "Friends", es: "Amistades", zh: "好友" })}</ButtonLink>
                <ButtonLink href="/dashboard/conta" variant="ghost" icon={<Settings />}>{t({ pt: "Minha conta", en: "My account", es: "Mi cuenta", zh: "我的账户" })}</ButtonLink>
              </div>
            </>
          ) : (
            <PersonActions id={p.id} me={me} name={p.name} status={status} onStatus={setStatus} blockAllowsRequests={p.blockAllowsRequests} />
          )}
        </div>
      </div>

      {status !== "self" && p.mutualCount > 0 && (
        <PeopleBox title={mutualText(t.lang, p.mutualCount)} people={p.mutual} />
      )}
      {friendsShown && (
        <PeopleBox
          title={`${t({ pt: "Amigos", en: "Friends", es: "Amigos", zh: "好友" })} (${p.friendCount})`}
          people={friendsShown}
          empty={t({ pt: "Nenhum amigo ainda.", en: "No friends yet.", es: "Ningún amigo todavía.", zh: "还没有好友。" })}
        />
      )}
    </div>
  );
}

function PeopleBox({ title, people, empty }: { title: string; people: Person[]; empty?: string }) {
  return (
    <section className="fr-box">
      <h2 className="k-h3">{title}</h2>
      {people.length === 0 ? (
        <p className="k-small">{empty}</p>
      ) : (
        <ul className="fr-people">
          {people.map((f) => (
            <li key={f.id}>
              <PersonFace id={f.id} name={f.name} size={28} />
              <span className="fr-people__text">
                <PersonButton id={f.id} name={f.name} />
                {f.handle && <small>@{f.handle}</small>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
