"use client";

import { useState } from "react";
import { Settings, Users } from "lucide-react";
import { ButtonLink } from "@/components/kit";
import type { FriendStatus } from "@/lib/friends/service";
import { PersonActions } from "./PersonActions";
import { PersonFace } from "./PersonButton";
import "./friends.css";

export function ProfileClient({ id, me, name, status: first }: { id: string; me: string; name: string; status: FriendStatus }) {
  const [status, setStatus] = useState(first);
  return (
    <div className="fr-box fr-profile">
      <PersonFace id={id} name={name} size={72} />
      {status === "self" ? (
        <div className="fr-actions">
          <p className="k-small">Este é o seu perfil, do jeito que os outros veem.</p>
          <div className="k-row">
            <ButtonLink href="/dashboard/amigos" variant="primary" icon={<Users />}>Amizades</ButtonLink>
            <ButtonLink href="/dashboard/conta" variant="ghost" icon={<Settings />}>Minha conta</ButtonLink>
          </div>
        </div>
      ) : (
        <PersonActions id={id} me={me} name={name} status={status} onStatus={setStatus} />
      )}
    </div>
  );
}
