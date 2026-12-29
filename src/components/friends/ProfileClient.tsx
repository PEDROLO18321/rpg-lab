"use client";

import { useState } from "react";
import type { FriendStatus } from "@/lib/friends/service";
import { PersonActions } from "./PersonActions";
import { PersonFace } from "./PersonButton";
import "./friends.css";

export function ProfileClient({ id, me, name, status: first }: { id: string; me: string; name: string; status: FriendStatus }) {
  const [status, setStatus] = useState(first);
  return (
    <div className="fr-box fr-profile">
      <PersonFace id={id} name={name} size={72} />
      <PersonActions id={id} me={me} name={name} status={status} onStatus={setStatus} />
    </div>
  );
}
