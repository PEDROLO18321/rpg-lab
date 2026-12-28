import Link from "next/link";
import { BrandLink } from "./BrandMark";
import { SYSTEM_NAME, SYSTEM_ORDER } from "./systemArt";
import "./site.css";

// Rodapé das páginas sem login. Em vez de colunas de links soltas, a marca
// ocupa uma faixa própria e os guias viram uma fileira de etiquetas.
// `current` é o caminho da página aberta: o link para ela vira texto marcado com
// aria-current, em vez de um botão que recarrega a mesma tela.
export function SiteFooter({ isAuthed, current }: { isAuthed: boolean; current?: string }) {
  const item = (href: string, label: string) => href === current
    ? <span key={href} className="sf__here" aria-current="page">{label}</span>
    : <Link key={href} href={href}>{label}</Link>;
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
            {item("/planos", "Planos")}
          </nav>
        </div>

        <nav className="sf__systems" aria-label="Guias dos sistemas">
          <span className="sf__label">Guias</span>
          {SYSTEM_ORDER.map((id) => (
            <Link key={id} href={`/system/${id}`}>{SYSTEM_NAME[id]}</Link>
          ))}
        </nav>

        <div className="sf__bottom">
          <span>© {new Date().getFullYear()} Ficha Forge</span>
          <nav className="sf__legal" aria-label="Documentos">
            {item("/privacidade", "Privacidade")}
            {item("/termos", "Termos de Uso")}
            {item("/licencas", "Licenças e atribuições")}
          </nav>
        </div>
      </div>
    </footer>
  );
}
