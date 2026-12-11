import Link from "next/link";
import { BrandLink } from "./BrandMark";
import { SYSTEM_NAME, SYSTEM_ORDER } from "./systemArt";
import "./site.css";

// Rodapé único das páginas públicas (landing e guias de sistema). Os links de
// conta mudam conforme a sessão; os de sistema sempre apontam para o guia.
export function SiteFooter({ isAuthed }: { isAuthed: boolean }) {
  return (
    <footer className="sitefoot">
      <div className="sitefoot__in">
        <div className="sitefoot__grid">
          <div className="sitefoot__brand">
            <BrandLink />
            <p className="sitefoot__blurb">
              Laboratório de fichas de RPG: crie, jogue e compartilhe personagens de vários sistemas, com as contas feitas pela ficha.
            </p>
          </div>

          <nav aria-label="Sistemas">
            <p className="sitefoot__title">Sistemas</p>
            <ul className="sitefoot__list">
              {SYSTEM_ORDER.map((id) => (
                <li key={id}><Link href={`/system/${id}`}>{SYSTEM_NAME[id]}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Conta">
            <p className="sitefoot__title">Conta</p>
            <ul className="sitefoot__list">
              {isAuthed ? (
                <>
                  <li><Link href="/dashboard">Laboratório</Link></li>
                  <li><Link href="/dashboard/mapa">Mapa</Link></li>
                </>
              ) : (
                <>
                  <li><Link href="/login">Entrar</Link></li>
                  <li><Link href="/register">Criar conta</Link></li>
                </>
              )}
              <li><Link href="/planos">Planos</Link></li>
            </ul>
          </nav>
        </div>

        <div className="sitefoot__bottom">
          <span>© {new Date().getFullYear()} RPG Lab</span>
          <span>Fichas, campanhas e dados para a sua mesa · <Link href="/licencas">Licenças</Link></span>
        </div>
      </div>
    </footer>
  );
}
