import Link from "next/link";
import { BrandLink } from "./BrandMark";
import { SYSTEM_ORDER, systemName } from "./systemArt";
import { LangSwitch } from "./LangSwitch";
import { getT } from "@/lib/i18n/server";
import "./site.css";

// Rodapé das páginas sem login. Em vez de colunas de links soltas, a marca
// ocupa uma faixa própria e os guias viram uma fileira de etiquetas.
// `current` é o caminho da página aberta: o link para ela vira texto marcado com
// aria-current, em vez de um botão que recarrega a mesma tela.
export async function SiteFooter({ isAuthed, current }: { isAuthed: boolean; current?: string }) {
  const t = await getT();
  const item = (href: string, label: string) => href === current
    ? <span key={href} className="sf__here" aria-current="page">{label}</span>
    : <Link key={href} href={href}>{label}</Link>;
  return (
    <footer className="sf">
      <div className="sf__in">
        <div className="sf__top">
          <div className="sf__brand">
            <BrandLink />
            <p>{t({ pt: "Fichas que fazem as contas, mesas que cabem na aba do navegador e dados que rolam de verdade.", en: "Sheets that do the maths, tables that fit in a browser tab and dice that really roll." })}</p>
          </div>
          <nav className="sf__cta" aria-label={t({ pt: "Conta", en: "Account" })}>
            {isAuthed ? (
              <Link href="/dashboard">{t({ pt: "Abrir o Salão", en: "Open the Hall" })}</Link>
            ) : (
              <>
                <Link href="/login">{t({ pt: "Entrar", en: "Sign in" })}</Link>
                <Link href="/register">{t({ pt: "Criar conta", en: "Create account" })}</Link>
              </>
            )}
            {item("/planos", t({ pt: "Planos", en: "Plans" }))}
          </nav>
        </div>

        <nav className="sf__systems" aria-label={t({ pt: "Guias dos sistemas", en: "System guides" })}>
          <span className="sf__label">{t({ pt: "Guias", en: "Guides" })}</span>
          {SYSTEM_ORDER.map((id) => (
            <Link key={id} href={`/system/${id}`}>{systemName(id, t.lang)}</Link>
          ))}
        </nav>

        <div className="sf__bottom">
          <span>© {new Date().getFullYear()} Ficha Forge</span>
          <LangSwitch />
          <nav className="sf__legal" aria-label={t({ pt: "Documentos", en: "Documents" })}>
            {item("/privacidade", t({ pt: "Privacidade", en: "Privacy" }))}
            {item("/termos", t({ pt: "Termos de Uso", en: "Terms of Use" }))}
            {item("/licencas", t({ pt: "Licenças e atribuições", en: "Licences and credits" }))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
