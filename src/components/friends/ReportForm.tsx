"use client";

// Formulário curto de denúncia: motivo e um comentário opcional. Serve ao
// perfil (denunciar a pessoa) e ao chat (denunciar uma mensagem).
import { useState, type FormEvent } from "react";
import { Flag } from "lucide-react";
import { Button, Field, Note, Select, Textarea } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import { NOTE_MAX, REPORT_REASONS, type ReportReason } from "@/lib/friends/rules";

export function ReportForm({ what, onSend, onCancel }: {
  what: "person" | "message";
  onSend: (reason: ReportReason, note: string) => Promise<void>;
  onCancel: () => void;
}) {
  const t = useT();
  const [reason, setReason] = useState<ReportReason>("ofensa");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const LABEL: Record<ReportReason, string> = {
    ofensa: t({ pt: "Ofensa ou conteúdo impróprio", en: "Offensive or inappropriate content", es: "Ofensa o contenido inapropiado", zh: "冒犯或不当内容" }),
    assedio: t({ pt: "Assédio ou ameaça", en: "Harassment or threat", es: "Acoso o amenaza", zh: "骚扰或威胁" }),
    spam: t({ pt: "Spam ou golpe", en: "Spam or scam", es: "Spam o estafa", zh: "垃圾信息或诈骗" }),
    outro: t({ pt: "Outro motivo", en: "Something else", es: "Otro motivo", zh: "其他原因" }),
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSend(reason, note);
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <Note tone="good">
        {t({ pt: "Denúncia enviada. A equipe do site vai olhar. Se quiser, bloqueie a pessoa também.", en: "Report sent. The site team will take a look. You can block the person too.", es: "Denuncia enviada. El equipo del sitio la revisará. Si quieres, bloquea también a la persona.", zh: "举报已发送，网站团队会查看。你也可以屏蔽此人。" })}
      </Note>
    );
  }
  return (
    <form className="fr-report" onSubmit={submit}>
      <p className="k-small">
        {what === "message"
          ? t({ pt: "A equipe do site recebe uma cópia desta mensagem.", en: "The site team gets a copy of this message.", es: "El equipo del sitio recibe una copia de este mensaje.", zh: "网站团队会收到这条消息的副本。" })
          : t({ pt: "A equipe do site recebe o nome e o apelido desta pessoa.", en: "The site team gets this person's name and username.", es: "El equipo del sitio recibe el nombre y el apodo de esta persona.", zh: "网站团队会收到此人的名字和用户名。" })}
      </p>
      <Field label={t({ pt: "Motivo", en: "Reason", es: "Motivo", zh: "原因" })} htmlFor="fr-reason">
        <Select id="fr-reason" value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
          {REPORT_REASONS.map((r) => <option key={r} value={r}>{LABEL[r]}</option>)}
        </Select>
      </Field>
      <Field label={t({ pt: "Comentário (opcional)", en: "Comment (optional)", es: "Comentario (opcional)", zh: "备注（可选）" })} htmlFor="fr-note">
        <Textarea id="fr-note" rows={3} maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      {error && <Note tone="bad">{error}</Note>}
      <div className="k-row">
        <Button type="submit" variant="danger" size="sm" icon={<Flag />} disabled={busy}>{t({ pt: "Enviar denúncia", en: "Send report", es: "Enviar denuncia", zh: "发送举报" })}</Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>{t({ pt: "Cancelar", en: "Cancel", es: "Cancelar", zh: "取消" })}</Button>
      </div>
    </form>
  );
}
