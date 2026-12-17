import Link from "next/link";
import { BrandLink } from "./BrandMark";
import { SYSTEM_NAME, SYSTEM_ORDER } from "./systemArt";
import "./site.css";

// Rodapé das páginas sem login. Em vez de colunas de links soltas, a marca
// ocupa uma faixa própria e os guias viram uma fileira de etiquetas.
export function SiteFooter({ isAuthed }: { isAuthed: boolean }) {
  return (
    <footer className="sf">
      <div className="sf__in">
        <div className="sf__top">
          <div className="sf__brand">
            <BrandLink />
            <p>Fichas que fazem as contas, mesas que cabem na aba do navegador e dados que rolam de verdade.</p>
          </div>
          <nav className="sf__cta" aria-label="Conta">
            {isAuthed ? (
              <Link href="/dashboard">Abrir o Salão</Link>
            ) : (
              <>
                <Link href="/login">Entrar</Link>
                <Link href="/register">Criar conta</Link>
              </>
            )}
            <Link href="/planos">Planos</Link>
          </nav>
        </div>

        <nav className="sf__systems" aria-label="Guias dos sistemas">
          <span className="sf__label">Guias</span>
          {SYSTEM_ORDER.map((id) => (
            <Link key={id} href={`/system/${id}`}>{SYSTEM_NAME[id]}</Link>
          ))}
        </nav>

        <div className="sf__bottom">
          <span>© {new Date().getFullYear()} RPG Lab</span>
          <nav className="sf__legal" aria-label="Documentos">
            <Link href="/privacidade">Privacidade</Link>
            <Link href="/termos">Termos de Uso</Link>
            <Link href="/licencas">Licenças e atribuições</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
