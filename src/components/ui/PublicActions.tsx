import { ButtonLink } from "@/components/kit";
import { getT } from "@/lib/i18n/server";

// Botões da barra pública, escolhidos pela sessão: todas as páginas sem painel
// mostram o mesmo par, para o topo não mudar de uma página para outra.
export async function PublicActions({ isAuthed }: { isAuthed: boolean }) {
  const t = await getT();
  if (isAuthed) return <ButtonLink href="/dashboard" variant="secondary" size="sm">{t({ pt: "Abrir o Salão", en: "Open the Hall" })}</ButtonLink>;
  return (
    <>
      <ButtonLink href="/login" variant="ghost" size="sm">{t({ pt: "Entrar", en: "Sign in" })}</ButtonLink>
      <ButtonLink href="/register" variant="primary" size="sm">{t({ pt: "Criar conta", en: "Create account" })}</ButtonLink>
    </>
  );
}
