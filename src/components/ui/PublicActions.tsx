import { ButtonLink } from "@/components/kit";

// Botões da barra pública, escolhidos pela sessão: todas as páginas sem painel
// mostram o mesmo par, para o topo não mudar de uma página para outra.
export function PublicActions({ isAuthed }: { isAuthed: boolean }) {
  if (isAuthed) return <ButtonLink href="/dashboard" variant="secondary" size="sm">Abrir o Salão</ButtonLink>;
  return (
    <>
      <ButtonLink href="/login" variant="ghost" size="sm">Entrar</ButtonLink>
      <ButtonLink href="/register" variant="primary" size="sm">Criar conta</ButtonLink>
    </>
  );
}
