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
  emailOn: boolean;
  isMaster: boolean;
  since: string;
  characters: number;
  campaigns: number;
  /** Painel de espaços de personagem, montado no servidor. */
  slots?: React.ReactNode;
}

const FALHA: Texto = { pt: "Algo deu errado do nosso lado. Tente de novo em instantes.", en: "Something went wrong on our side. Please try again shortly.", es: "Algo salió mal de nuestro lado. Inténtalo de nuevo en un momento.", zh: "我们这边出了点问题，请稍后再试。" };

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
      {p.slots}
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
    setMsg(r.ok ? { tone: "good", text: t({ pt: "Nome salvo.", en: "Name saved.", es: "Nombre guardado.", zh: "名字已保存。" }) } : { tone: "bad", text: r.error! });
    if (r.ok) router.refresh();
  }

  return (
    <Panel title={t({ pt: "Perfil", en: "Profile", es: "Perfil", zh: "个人资料" })}>
      <form onSubmit={salvarNome} className="ct-form">
        <Flash msg={msg} />
        <Field label={t({ pt: "Nome ou apelido", en: "Name or nickname", es: "Nombre o apodo", zh: "名字或昵称" })} htmlFor="ct-nome" hint={t({ pt: "É o nome que aparece no topo e para o mestre.", en: "It's the name shown at the top and to your Game Master.", es: "Es el nombre que aparece arriba y el que ve tu director de juego.", zh: "这个名字会显示在页面顶部，你的主持人（GM）也会看到。" })}>
          <div className="ct-inline">
            <Input id="ct-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} autoComplete="name" />
            <Button type="submit" variant="secondary" disabled={busy || !nome.trim() || nome.trim() === name}>{t({ pt: "Salvar", en: "Save", es: "Guardar", zh: "保存" })}</Button>
          </div>
        </Field>
      </form>
      <div className="ct-row">
        <div className="ct-row__main">
          <span className="k-small">{isMaster ? t({ pt: "Login", en: "Username", es: "Usuario", zh: "用户名" }) : t({ pt: "E-mail", en: "Email", es: "Correo electrónico", zh: "邮箱" })}</span>
          <b className="ct-email">{email}</b>
          <span className="k-small">{t({ pt: "Conta criada em", en: "Account created on", es: "Cuenta creada el", zh: "账户创建于" })} {dateFormat.format(new Date(since))}</span>
        </div>
        {!isMaster && emailOn && (verified ? <Badge tone="good">{t({ pt: "Confirmado", en: "Verified", es: "Confirmado", zh: "已验证" })}</Badge> : <Badge tone="gold">{t({ pt: "Não confirmado", en: "Not verified", es: "Sin confirmar", zh: "未验证" })}</Badge>)}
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
    setMsg(step === "code" ? { tone: "good", text: t({ pt: "Mandamos um código novo. O anterior deixou de valer.", en: "We've sent a new code. The previous one no longer works.", es: "Te enviamos un código nuevo. El anterior ya no sirve.", zh: "新验证码已发送，之前的验证码已失效。" }) } : null);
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

  if (!open) return <Button variant="ghost" size="sm" icon={<Mail />} onClick={() => setOpen(true)}>{t({ pt: "Trocar e-mail", en: "Change email", es: "Cambiar correo", zh: "更改邮箱" })}</Button>;

  return (
    <div className="ct-box">
      {step === "form" ? (
        <form onSubmit={pedir} className="ct-form">
          <Flash msg={msg} />
          <Field label={t({ pt: "E-mail novo", en: "New email", es: "Correo nuevo", zh: "新邮箱" })} htmlFor="ct-novo" hint={t({ pt: "Mandamos um código para ele. A troca só vale depois do código.", en: "We'll send a code to it. The change only takes effect once you enter the code.", es: "Te enviaremos un código a ese correo. El cambio solo se aplica cuando escribas el código.", zh: "我们会向该邮箱发送验证码，输入验证码后更改才会生效。" })}>
            <Input id="ct-novo" type="email" value={novo} onChange={(e) => setNovo(e.target.value)} autoComplete="email" required autoFocus />
          </Field>
          {hasPassword && (
            <Field label={t({ pt: "Sua senha", en: "Your password", es: "Tu contraseña", zh: "你的密码" })} htmlFor="ct-senha-email">
              <Input id="ct-senha-email" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
            </Field>
          )}
          <div className="ct-actions">
            <Button variant="ghost" onClick={fechar}>{t({ pt: "Cancelar", en: "Cancel", es: "Cancelar", zh: "取消" })}</Button>
            <Button type="submit" variant="brand" disabled={busy || !novo.includes("@") || (hasPassword && !senha)}>{busy ? t({ pt: "Enviando…", en: "Sending…", es: "Enviando…", zh: "正在发送…" }) : t({ pt: "Enviar código", en: "Send code", es: "Enviar código", zh: "发送验证码" })}</Button>
          </div>
        </form>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); confirmar(); }} className="ct-form">
          <p className="k-text">{t.lang === "en"
            ? <>Enter the six digits we sent to <b>{novo}</b>. Until then, the account stays on {email}.</>
            : t.lang === "es"
            ? <>Escribe los seis dígitos que enviamos a <b>{novo}</b>. Mientras tanto, la cuenta sigue con {email}.</>
            : t.lang === "zh"
            ? <>请输入我们发送到 <b>{novo}</b> 的 6 位验证码。在此之前，账户仍使用 {email}。</>
            : <>Digite os seis dígitos que mandamos para <b>{novo}</b>. Até lá, a conta continua com {email}.</>}</p>
          <Flash msg={msg} />
          <CodeField value={code} onChange={setCode} onComplete={confirmar} busy={busy} />
          <div className="ct-actions">
            <Button variant="ghost" onClick={() => pedir()} disabled={busy || wait > 0}>{wait > 0 ? t({ pt: `Mandar outro em ${wait}s`, en: `Send another in ${wait}s`, es: `Enviar otro en ${wait} s`, zh: `${wait} 秒后可重新发送` }) : t({ pt: "Mandar outro", en: "Send another", es: "Enviar otro", zh: "重新发送" })}</Button>
            <Button type="submit" variant="brand" disabled={busy || code.length < CODE_LENGTH}>{busy ? t({ pt: "Conferindo…", en: "Checking…", es: "Verificando…", zh: "正在验证…" }) : t({ pt: "Confirmar troca", en: "Confirm change", es: "Confirmar cambio", zh: "确认更改" })}</Button>
          </div>
        </form>
      )}
    </div>
  );
}

function Acesso({ email, hasPassword, emailOn, isMaster }: Props) {
  const t = useT();
  const criarSenha = `/esqueci-senha?email=${encodeURIComponent(email)}`;
  return (
    <Panel title={t({ pt: "Como você entra", en: "How you sign in", es: "Cómo inicias sesión", zh: "登录方式" })}>
      <ul className="ct-list">
        <li className="ct-row">
          <span className="ct-row__icon" aria-hidden><KeyRound /></span>
          <div className="ct-row__main"><b>{t({ pt: "E-mail e senha", en: "Email and password", es: "Correo y contraseña", zh: "邮箱和密码" })}</b><span className="k-small">{hasPassword ? t({ pt: "Você entra com o seu e-mail e a sua senha.", en: "You sign in with your email and password.", es: "Inicias sesión con tu correo y contraseña.", zh: "你使用邮箱和密码登录。" }) : t({ pt: "Sua conta ainda não tem senha.", en: "Your account doesn't have a password yet.", es: "Tu cuenta todavía no tiene contraseña.", zh: "你的账户还没有设置密码。" })}</span></div>
          {hasPassword ? <Badge tone="good">{t({ pt: "Ativo", en: "Active", es: "Activo", zh: "已启用" })}</Badge> : emailOn && !isMaster && <ButtonLink href={criarSenha} variant="secondary" size="sm">{t({ pt: "Criar senha", en: "Create password", es: "Crear contraseña", zh: "设置密码" })}</ButtonLink>}
        </li>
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
    if (form.nova !== form.repete) return setMsg({ tone: "bad", text: t({ pt: "As duas senhas novas não são iguais.", en: "The two new passwords don't match.", es: "Las dos contraseñas nuevas no coinciden.", zh: "两次输入的新密码不一致。" }) });
    setBusy(true);
    const r = await send("POST", "/api/conta/senha", { atual: form.atual, nova: form.nova }, t(FALHA));
    if (!r.ok) { setBusy(false); return setMsg({ tone: "bad", text: r.error! }); }
    // A troca derruba todos os logins, este também: entra de novo com a senha nova.
    await signIn("credentials", { email, password: form.nova, redirect: false });
    setBusy(false);
    setForm({ atual: "", nova: "", repete: "" });
    setMsg({ tone: "good", text: t({ pt: "Senha trocada. Os outros aparelhos precisam entrar de novo.", en: "Password changed. Your other devices will need to sign in again.", es: "Contraseña cambiada. Tus otros dispositivos tendrán que iniciar sesión de nuevo.", zh: "密码已更改。你的其他设备需要重新登录。" }) });
    router.refresh();
  }

  return (
    <Panel title={t({ pt: "Senha", en: "Password", es: "Contraseña", zh: "密码" })}>
      <form onSubmit={salvar} className="ct-form">
        <Flash msg={msg} />
        <Field label={t({ pt: "Senha atual", en: "Current password", es: "Contraseña actual", zh: "当前密码" })} htmlFor="ct-atual">
          <Input id="ct-atual" type="password" value={form.atual} onChange={set("atual")} autoComplete="current-password" required />
        </Field>
        <div className="ct-grid">
          <Field label={t({ pt: "Senha nova", en: "New password", es: "Contraseña nueva", zh: "新密码" })} htmlFor="ct-nova" hint={t({ pt: "Pelo menos 8 caracteres.", en: "At least 8 characters.", es: "Al menos 8 caracteres.", zh: "至少 8 个字符。" })}>
            <Input id="ct-nova" type="password" value={form.nova} onChange={set("nova")} autoComplete="new-password" required />
          </Field>
          <Field label={t({ pt: "Repita a senha nova", en: "Repeat the new password", es: "Repite la contraseña nueva", zh: "再次输入新密码" })} htmlFor="ct-repete">
            <Input id="ct-repete" type="password" value={form.repete} onChange={set("repete")} autoComplete="new-password" required />
          </Field>
        </div>
        <div className="ct-actions">
          <ButtonLink href={`/esqueci-senha?email=${encodeURIComponent(email)}`} variant="ghost" size="sm" style={{ marginLeft: "calc(var(--sp-3) * -1)" }}>{t({ pt: "Esqueci a senha atual", en: "Forgot your current password?", es: "¿Olvidaste tu contraseña actual?", zh: "忘记当前密码？" })}</ButtonLink>
          <Button type="submit" variant="brand" disabled={busy || !form.atual || form.nova.length < 8 || !form.repete}>{busy ? t({ pt: "Salvando…", en: "Saving…", es: "Guardando…", zh: "正在保存…" }) : t({ pt: "Trocar senha", en: "Change password", es: "Cambiar contraseña", zh: "更改密码" })}</Button>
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
  // Em inglês a palavra é DELETE, em espanhol ELIMINAR e em chinês 删除; o servidor aceita as quatro.
  const palavra = t({ pt: "EXCLUIR", en: "DELETE", es: "ELIMINAR", zh: "删除" });
  const ok = confirm === palavra && (!hasPassword || !!senha);

  return (
    <Panel title={t({ pt: "Excluir a conta", en: "Delete account", es: "Eliminar la cuenta", zh: "删除账户" })} tone="plain" className="ct-danger">
      <div className="ct-danger__body">
      <p className="k-text">{t.lang === "en"
        ? <>Deletes the account and everything that&apos;s yours: {characters === 0 ? "no characters" : `${characters} ${characters === 1 ? "character" : "characters"}`} and {campaigns === 0 ? "no tables" : `${campaigns} ${campaigns === 1 ? "table" : "tables"}`}. This can&apos;t be undone. If you like, export your sheets first from each sheet.</>
        : t.lang === "es"
        ? <>Elimina la cuenta y todo lo que es tuyo: {characters === 0 ? "ningún personaje" : `${characters} ${characters === 1 ? "personaje" : "personajes"}`} y {campaigns === 0 ? "ninguna mesa" : `${campaigns} ${campaigns === 1 ? "mesa" : "mesas"}`}. No se puede deshacer. Si quieres, exporta antes tus fichas desde cada ficha.</>
        : t.lang === "zh"
        ? <>删除账户及你的所有内容：{characters === 0 ? "没有角色" : `${characters} 个角色`}和{campaigns === 0 ? "没有牌桌" : `${campaigns} 个牌桌`}。此操作无法撤销。如有需要，请先在每张角色卡中导出。</>
        : <>Apaga a conta e tudo o que é seu: {characters === 0 ? "nenhum personagem" : `${characters} ${characters === 1 ? "personagem" : "personagens"}`} e {campaigns === 0 ? "nenhuma mesa" : `${campaigns} ${campaigns === 1 ? "mesa" : "mesas"}`}. Não dá para desfazer. Antes, se quiser, exporte as fichas pela própria ficha.</>}</p>
      <Button variant="danger" icon={<Trash2 />} onClick={() => setOpen(true)}>{t({ pt: "Excluir minha conta", en: "Delete my account", es: "Eliminar mi cuenta", zh: "删除我的账户" })}</Button>
      </div>
      <Dialog
        open={open}
        onClose={fechar}
        title={t({ pt: "Excluir a conta para sempre?", en: "Delete your account for good?", es: "¿Eliminar tu cuenta para siempre?", zh: "要永久删除你的账户吗？" })}
        footer={<>
          <Button variant="ghost" onClick={fechar}>{t({ pt: "Cancelar", en: "Cancel", es: "Cancelar", zh: "取消" })}</Button>
          <Button variant="danger" disabled={!ok || busy} onClick={excluir}>{busy ? t({ pt: "Excluindo…", en: "Deleting…", es: "Eliminando…", zh: "正在删除…" }) : t({ pt: "Excluir para sempre", en: "Delete for good", es: "Eliminar para siempre", zh: "永久删除" })}</Button>
        </>}
      >
        <div className="ct-form">
          <Flash msg={msg} />
          <p className="k-text">{t({ pt: "Personagens, mesas, mapas e anotações somem. Os jogadores das suas mesas ficam com as fichas deles.", en: "Characters, tables, maps and notes will be gone. Players at your tables keep their own sheets.", es: "Los personajes, mesas, mapas y notas desaparecen. Los jugadores de tus mesas conservan sus fichas.", zh: "角色、牌桌、地图和笔记都会消失。你牌桌上的玩家会保留他们自己的角色卡。" })}</p>
          <Field label={t({ pt: "Digite EXCLUIR para confirmar", en: "Type DELETE to confirm", es: "Escribe ELIMINAR para confirmar", zh: "请输入“删除”以确认" })} htmlFor="ct-confirm">
            <Input id="ct-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
          </Field>
          {hasPassword && (
            <Field label={t({ pt: "Sua senha", en: "Your password", es: "Tu contraseña", zh: "你的密码" })} htmlFor="ct-senha-del">
              <Input id="ct-senha-del" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" />
            </Field>
          )}
        </div>
      </Dialog>
    </Panel>
  );
}
