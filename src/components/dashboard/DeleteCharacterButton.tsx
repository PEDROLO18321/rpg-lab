"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button, Note } from "@/components/kit";

interface Props {
  characterId: string;
  characterName: string;
  apiPath?: string;    // padrão: /api/dnd/characters/{id}
  redirectTo?: string; // padrão: /dashboard/dnd
}

export function DeleteCharacterButton({ characterId, characterName, apiPath, redirectTo }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleDelete() {
    setLoading(true);
    setFailed(false);
    try {
      const res = await fetch(apiPath ?? `/api/dnd/characters/${characterId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      router.push(redirectTo ?? "/dashboard/dnd");
    } catch {
      setLoading(false);
      setFailed(true);
    }
  }

  if (!confirming) {
    return <Button variant="danger" block icon={<Trash2 />} onClick={() => setConfirming(true)}>Excluir esta ficha</Button>;
  }

  return (
    <div className="k-stack" role="alertdialog" aria-label={`Confirmar exclusão de ${characterName}`}>
      <Note tone="bad">
        <strong>{characterName}</strong> será apagado da sua conta, com tudo o que a ficha guarda. Não dá para desfazer.
      </Note>
      {failed && <Note tone="bad">Não foi possível excluir agora. Confira sua conexão e tente de novo.</Note>}
      <div className="k-row">
        <Button variant="danger" onClick={handleDelete} disabled={loading}>{loading ? "Excluindo…" : "Excluir para sempre"}</Button>
        <Button variant="ghost" onClick={() => { setConfirming(false); setFailed(false); }} disabled={loading}>Manter</Button>
      </div>
    </div>
  );
}
