import { auth } from "@/lib/auth";
import { ButtonLink, Panel } from "@/components/kit";
import { BrandLink } from "@/components/ui/BrandMark";
import "./status-pages.css";

export default async function NotFound() {
  const isAuthed = !!(await auth())?.user;
  return (
    <main id="conteudo" className="st">
      <BrandLink />
      <Panel tone="ring" pad="none" className="st__card">
        <span className="st__die" aria-hidden>
          <svg viewBox="0 0 24 24"><path d="M12 1.5 21.5 7v10L12 22.5 2.5 17V7z" /></svg>
          <b className="k-num">404</b>
        </span>
        <span className="k-eyebrow">Página não encontrada</span>
        <h1 className="st__title">Esta sala não está no mapa</h1>
        <p className="k-lead">O endereço pode ter mudado, ou nunca ter existido. Volte ao início ou siga para o Salão.</p>
        <div className="k-row" style={{ justifyContent: "center" }}>
          {/* Quem não entrou cairia no login ao tocar em "Abrir o Salão": o botão principal vira o início. */}
          {isAuthed ? (
            <>
              <ButtonLink href="/dashboard" variant="brand" size="lg">Abrir o Salão</ButtonLink>
              <ButtonLink href="/" variant="secondary" size="lg">Voltar ao início</ButtonLink>
            </>
          ) : (
            <>
              <ButtonLink href="/" variant="brand" size="lg">Voltar ao início</ButtonLink>
              <ButtonLink href="/login" variant="secondary" size="lg">Entrar</ButtonLink>
            </>
          )}
        </div>
      </Panel>
    </main>
  );
}
