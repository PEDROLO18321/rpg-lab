"use client";

import { useEffect, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, Trash2 } from "lucide-react";
import { Badge, Button, ButtonLink, Dialog, Field, Input, Note, Panel } from "@/components/kit";
import { CODE_LENGTH, CodeField } from "@/components/auth/CodeField";
import { intlLocale, type Texto } from "@/lib/i18n";
import { useT } from "@/lib/i18n/client";
import "./conta.css";

interface Props {
  name: string;
  email: string;
  verified: boolean;
  hasPassword: boolean;
  google: boolean;
  googleOn: boolean;
  emailOn: boolean;
  isMaster: boolean;
  since: string;
  characters: number;
  campaigns: number;
}

const FALHA: Texto = { pt: "Algo deu errado do nosso lado. Tente de novo em instantes.", en: "Something went wrong on our side. Please try again shortly." };

/** Envia o pedido; sem mensagem do servidor, `falha` é o texto do erro. */
async function send(method: string, url: string, body: unknown, falha: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, error: data.error ?? (res.ok ? undefined : falha) };
  } catch {
    return { ok: false, error: falha };
  }
}

type Msg = { tone: "good" | "bad"; text: string } | null;
const Flash = ({ msg }: { msg: Msg }) => (msg ? <Note tone={msg.tone}>{msg.text}</Note> : null);

export function ContaClient(p: Props) {
  return (
    <div className="ct">
      <Perfil {...p} />
      <Acesso {...p} />
      {p.hasPassword && <TrocaSenha email={p.email} />}
      {!p.isMaster && <Excluir {...p} />}
    </div>
  );
}

function Perfil({ name, email, verified, emailOn, isMaster, hasPassword, since }: Props) {
  const router = useRouter();
  const t = useT();
  const dateFormat = new Intl.DateTimeFormat(intlLocale(t.lang), { day: "numeric", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });
  const [nome, setNome] = useState(name);
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);

  async function salvarNome(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await send("PATCH", "/api/conta", { name: nome }, t(FALHA));
    setBusy(false);
    setMsg(r.ok ? { tone: "good", text: t({ pt: "Nome salvo.", en: "Name saved." }) } : { tone: "bad", text: r.error! });
    if (r.ok) router.refresh();
  }

  return (
    <Panel title={t({ pt: "Perfil", en: "Profile" })}>
      <form onSubmit={salvarNome} className="ct-form">
        <Flash msg={msg} />
        <Field label={t({ pt: "Nome ou apelido", en: "Name or nickname" })} htmlFor="ct-nome" hint={t({ pt: "É o nome que aparece no topo e para o mestre.", en: "It's the name shown at the top and to your Game Master." })}>
          <div className="ct-inline">
            <Input id="ct-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoComplete="name" />
            <Button type="submit" variant="secondary" disabled={busy || !nome.trim() || nome.trim() === name}>{t({ pt: "Salvar", en: "Save" })}</Button>
          </div>
        </Field>
      </form>
      <div className="ct-row">
        <div className="ct-row__main">
          <span className="k-small">{isMaster ? t({ pt: "Login", en: "Username" }) : t({ pt: "E-mail", en: "Email" })}</span>
          <b className="ct-email">{email}</b>
          <span className="k-small">{t({ pt: "Conta criada em", en: "Account created on" })} {dateFormat.format(new Date(since))}</span>
        </div>
        {!isMaster && emailOn && (verified ? <Badge tone="good">{t({ pt: "Confirmado", en: "Verified" })}</Badge> : <Badge tone="gold">{t({ pt: "Não confirmado", en: "Not verified" })}</Badge>)}
      </div>
      {!isMaster && emailOn && <TrocaEmail email={email} hasPassword={hasPassword} />}
    </Panel>
  );
}

function TrocaEmail({ email, hasPassword }: { email: string; hasPassword: boolean }) {
  const router = useRouter();
  const t = useT();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "code">("form");
  const [novo, setNovo] = useState("");
  const [senha, setSenha] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);
  // O servidor só manda outro código depois de um minuto; a contagem mostra quando.
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (wait === 0) return;
    const t = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  function fechar() { setOpen(false); setStep("form"); setNovo(""); setSenha(""); setCode(""); setMsg(null); }

  async function pedir(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    const r = await send("POST", "/api/conta/email", { email: novo, password: senha }, t(FALHA));
    setBusy(false);
    if (!r.ok) return setMsg({ tone: "bad", text: r.error! });
    setMsg(step === "code" ? { tone: "good", text: t({ pt: "Mandamos um código novo. O anterior deixou de valer.", en: "We've sent a new code. The previous one no longer works." }) } : null);
    setStep("code");
    setWait(60);
  }

  async function confirmar(digits = code) {
    setBusy(true);
    const r = await send("PUT", "/api/conta/email", { email: novo, code: digits }, t(FALHA));
    setBusy(false);
    if (!r.ok) { setCode(""); return setMsg({ tone: "bad", text: r.error! }); }
    fechar();
    router.refresh();
  }

  if (!open) return <Button variant="ghost" size="sm" icon={<Mail />} onClick={() => setOpen(true)}>{t({ pt: "Trocar e-mail", en: "Change email" })}</Button>;

  return (
    <div className="ct-box">
      {step === "form" ? (
        <form onSubmit={pedir} className="ct-form">
          <Flash msg={msg} />
          <Field label={t({ pt: "E-mail novo", en: "New email" })} htmlFor="ct-novo" hint={t({ pt: "Mandamos um código para ele. A troca só vale depois do código.", en: "We'll send a code to it. The change only takes effect once you enter the code." })}>
            <Input id="ct-novo" type="email" value={novo} onChange={(e) => setNovo(e.target.value)} autoComplete="email" required autoFocus />
          </Field>
          {hasPassword && (
            <Field label={t({ pt: "Sua senha", en: "Your password" })} htmlFor="ct-senha-email">
              <Input id="ct-senha-email" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
            </Field>
          )}
          <div className="ct-actions">
            <Button variant="ghost" onClick={fechar}>{t({ pt: "Cancelar", en: "Cancel" })}</Button>
            <Button type="submit" variant="brand" disabled={busy || !novo.includes("@") || (hasPassword && !senha)}>{busy ? t({ pt: "Enviando…", en: "Sending…" }) : t({ pt: "Enviar código", en: "Send code" })}</Button>
          </div>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); confirmar(); }} className="ct-form">
          <p className="k-text">{t.lang === "en"
            ? <>Enter the six digits we sent to <b>{novo}</b>. Until then, the account stays on {email}.</>
            : <>Digite os seis dígitos que mandamos para <b>{novo}</b>. Até lá, a conta continua com {email}.</>}</p>
          <Flash msg={msg} />
          <CodeField value={code} onChange={setCode} onComplete={confirmar} busy={busy} />
          <div className="ct-actions">
            <Button variant="ghost" onClick={() => pedir()} disabled={busy || wait > 0}>{wait > 0 ? t({ pt: `Mandar outro em ${wait}s`, en: `Send another in ${wait}s` }) : t({ pt: "Mandar outro", en: "Send another" })}</Button>
            <Button type="submit" variant="brand" disabled={busy || code.length < CODE_LENGTH}>{busy ? t({ pt: "Conferindo…", en: "Checking…" }) : t({ pt: "Confirmar troca", en: "Confirm change" })}</Button>
          </div>
        </form>
      )}
    </div>
  );
}

function Acesso({ email, hasPassword, google, googleOn, emailOn, isMaster }: Props) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const criarSenha = `/esqueci-senha?email=${encodeURIComponent(email)}`;
  return (
    <Panel title={t({ pt: "Como você entra", en: "How you sign in" })}>
      <ul className="ct-list">
        <li className="ct-row">
          <span className="ct-row__icon" aria-hidden><KeyRound /></span>
          <div className="ct-row__main"><b>{t({ pt: "E-mail e senha", en: "Email and password" })}</b><span className="k-small">{hasPassword ? t({ pt: "Você entra com o seu e-mail e a sua senha.", en: "You sign in with your email and password." }) : t({ pt: "Sua conta ainda não tem senha.", en: "Your account doesn't have a password yet." })}</span></div>
          {hasPassword ? <Badge tone="good">{t({ pt: "Ativo", en: "Active" })}</Badge> : emailOn && !isMaster && <ButtonLink href={criarSenha} variant="secondary" size="sm">{t({ pt: "Criar senha", en: "Create password" })}</ButtonLink>}
        </li>
        {(googleOn || google) && (
          <li className="ct-row">
            <span className="ct-row__icon" aria-hidden><GoogleMark /></span>
            <div className="ct-row__main"><b>Google</b><span className="k-small">{google ? t({ pt: "Conectado: você pode entrar com a conta Google.", en: "Connected: you can sign in with your Google account." }) : t({ pt: "Entre com um clique, sem senha.", en: "Sign in with one click, no password." })}</span></div>
            {google ? <Badge tone="good">{t({ pt: "Conectado", en: "Connected" })}</Badge> : (
              <Button variant="secondary" size="sm" disabled={busy} onClick={() => { setBusy(true); signIn("google", { redirectTo: "/dashboard/conta" }); }}>
                {busy ? t({ pt: "Abrindo…", en: "Opening…" }) : t({ pt: "Conectar", en: "Connect" })}
              </Button>
            )}
          </li>
        )}
      </ul>
    </Panel>
  );
}

function TrocaSenha({ email }: { email: string }) {
  const router = useRouter();
  const t = useT();
  const [form, setForm] = useState({ atual: "", nova: "", repete: "" });
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (form.nova !== form.repete) return setMsg({ tone: "bad", text: t({ pt: "As duas senhas novas não são iguais.", en: "The two new passwords don't match." }) });
    setBusy(true);
    const r = await send("POST", "/api/conta/senha", { atual: form.atual, nova: form.nova }, t(FALHA));
    if (!r.ok) { setBusy(false); return setMsg({ tone: "bad", text: r.error! }); }
    // A troca derruba todos os logins, este também: entra de novo com a senha nova.
    await signIn("credentials", { email, password: form.nova, redirect: false });
    setBusy(false);
    setForm({ atual: "", nova: "", repete: "" });
    setMsg({ tone: "good", text: t({ pt: "Senha trocada. Os outros aparelhos precisam entrar de novo.", en: "Password changed. Your other devices will need to sign in again." }) });
    router.refresh();
  }

  return (
    <Panel title={t({ pt: "Senha", en: "Password" })}>
      <form onSubmit={salvar} className="ct-form">
        <Flash msg={msg} />
        <Field label={t({ pt: "Senha atual", en: "Current password" })} htmlFor="ct-atual">
          <Input id="ct-atual" type="password" value={form.atual} onChange={set("atual")} autoComplete="current-password" required />
        </Field>
        <div className="ct-grid">
          <Field label={t({ pt: "Senha nova", en: "New password" })} htmlFor="ct-nova" hint={t({ pt: "Pelo menos 8 caracteres.", en: "At least 8 characters." })}>
            <Input id="ct-nova" type="password" value={form.nova} onChange={set("nova")} autoComplete="new-password" required />
          </Field>
          <Field label={t({ pt: "Repita a senha nova", en: "Repeat the new password" })} htmlFor="ct-repete">
            <Input id="ct-repete" type="password" value={form.repete} onChange={set("repete")} autoComplete="new-password" required />
          </Field>
        </div>
        <div className="ct-actions">
          <ButtonLink href={`/esqueci-senha?email=${encodeURIComponent(email)}`} variant="ghost" size="sm" style={{ marginLeft: "calc(var(--sp-3) * -1)" }}>{t({ pt: "Esqueci a senha atual", en: "Forgot your current password?" })}</ButtonLink>
          <Button type="submit" variant="brand" disabled={busy || !form.atual || form.nova.length < 8 || !form.repete}>{busy ? t({ pt: "Salvando…", en: "Saving…" }) : t({ pt: "Trocar senha", en: "Change password" })}</Button>
        </div>
      </form>
    </Panel>
  );
}

function Excluir({ hasPassword, characters, campaigns }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [senha, setSenha] = useState("");
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);

  async function excluir() {
    setBusy(true);
    const r = await send("DELETE", "/api/conta", { confirm, password: senha }, t(FALHA));
    if (!r.ok) { setBusy(false); return setMsg({ tone: "bad", text: r.error! }); }
    await signOut({ callbackUrl: "/" });
  }

  const fechar = () => { setOpen(false); setConfirm(""); setSenha(""); setMsg(null); };
  // Em inglês a palavra é DELETE; o servidor aceita as duas.
  const palavra = t({ pt: "EXCLUIR", en: "DELETE" });
  const ok = confirm === palavra && (!hasPassword || !!senha);

  return (
    <Panel title={t({ pt: "Excluir a conta", en: "Delete account" })} tone="plain" className="ct-danger">
      <div className="ct-danger__body">
      <p className="k-text">{t.lang === "en"
        ? <>Deletes the account and everything that&apos;s yours: {characters === 0 ? "no characters" : `${characters} ${characters === 1 ? "character" : "characters"}`} and {campaigns === 0 ? "no tables" : `${campaigns} ${campaigns === 1 ? "table" : "tables"}`}. This can&apos;t be undone. If you like, export your sheets first from each sheet.</>
        : <>Apaga a conta e tudo o que é seu: {characters === 0 ? "nenhum personagem" : `${characters} ${characters === 1 ? "personagem" : "personagens"}`} e {campaigns === 0 ? "nenhuma mesa" : `${campaigns} ${campaigns === 1 ? "mesa" : "mesas"}`}. Não dá para desfazer. Antes, se quiser, exporte as fichas pela própria ficha.</>}</p>
      <Button variant="danger" icon={<Trash2 />} onClick={() => setOpen(true)}>{t({ pt: "Excluir minha conta", en: "Delete my account" })}</Button>
      </div>
      <Dialog
        open={open}
        onClose={fechar}
        title={t({ pt: "Excluir a conta para sempre?", en: "Delete your account for good?" })}
        footer={<>
          <Button variant="ghost" onClick={fechar}>{t({ pt: "Cancelar", en: "Cancel" })}</Button>
          <Button variant="danger" disabled={!ok || busy} onClick={excluir}>{busy ? t({ pt: "Excluindo…", en: "Deleting…" }) : t({ pt: "Excluir para sempre", en: "Delete for good" })}</Button>
        </>}
      >
        <div className="ct-form">
          <Flash msg={msg} />
          <p className="k-text">{t({ pt: "Personagens, mesas, mapas e anotações somem. Os jogadores das suas mesas ficam com as fichas deles.", en: "Characters, tables, maps and notes will be gone. Players at your tables keep their own sheets." })}</p>
          <Field label={t({ pt: "Digite EXCLUIR para confirmar", en: "Type DELETE to confirm" })} htmlFor="ct-confirm">
            <Input id="ct-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
          </Field>
          {hasPassword && (
            <Field label={t({ pt: "Sua senha", en: "Your password" })} htmlFor="ct-senha-del">
              <Input id="ct-senha-del" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
            </Field>
          )}
        </div>
      </Dialog>
    </Panel>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
