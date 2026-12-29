"use client";

// Denúncias abertas: quem denunciou, quem foi denunciado, o motivo e a cópia
// do que foi denunciado. A conta principal apaga a mensagem, limpa o nome e o
// apelido, ou só marca como resolvida.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eraser, Trash2 } from "lucide-react";
import { Button, Note } from "@/components/kit";
import type { OpenReport, ReportAction } from "@/lib/friends/report";

const REASON: Record<string, string> = { ofensa: "Ofensa", assedio: "Assédio", spam: "Spam", outro: "Outro" };
const WHEN = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const who = (u: OpenReport["target"]) => `${u.name ?? "Sem nome"}${u.handle ? ` (@${u.handle})` : ""} · ${u.email}`;

export function ReportList({ reports }: { reports: OpenReport[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function act(id: string, action: ReportAction, ask?: string) {
    if (ask && !confirm(ask)) return;
    setBusy(id);
    setError("");
    const res = await fetch("/api/permissoes/denuncias", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, action }) });
    setBusy("");
    if (!res.ok) setError((await res.json().catch(() => ({}))).error ?? "Não deu certo.");
    else router.refresh();
  }

  if (reports.length === 0) return <p className="k-text">Nenhuma denúncia aberta.</p>;
  return (
    <ul className="pm-errors">
      {error && <Note tone="bad">{error}</Note>}
      {reports.map((r) => (
        <li key={r.id} className="pm-error pm-report">
          <b>{REASON[r.reason] ?? r.reason} · {r.messageId ? "mensagem" : "perfil"}</b>
          {WHEN.format(new Date(r.createdAt))}
          <span>Denunciado: {who(r.target)}</span>
          <span>Por: {who(r.reporter)}</span>
          {r.excerpt && <blockquote>{r.excerpt}</blockquote>}
          {r.note && <span>Comentário: {r.note}</span>}
          {r.messageId && !r.messageAlive && <span>A mensagem já foi apagada.</span>}
          <div className="k-row">
            {r.messageAlive && (
              <Button size="sm" variant="danger" icon={<Trash2 />} disabled={!!busy} onClick={() => act(r.id, "delete-message", "Apagar esta mensagem do chat? Não dá para desfazer.")}>
                Apagar mensagem
              </Button>
            )}
            <Button size="sm" variant="ghost" icon={<Eraser />} disabled={!!busy} onClick={() => act(r.id, "clear-profile", `Tirar o nome e trocar o apelido de ${r.target.name ?? "esta pessoa"}?`)}>
              Limpar nome e apelido
            </Button>
            <Button size="sm" variant="ghost" icon={<Check />} disabled={!!busy} onClick={() => act(r.id, "done")}>Resolvida</Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
