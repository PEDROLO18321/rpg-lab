import NextAuth from "next-auth";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "@/lib/auth.config";
import { LANG_COOKIE, LANG_HEADER, isLang, stripLang } from "@/lib/i18n";

const { auth } = NextAuth(authConfig);

/**
 * Idioma: /en, /es ou /zh na frente do endereço vale esse idioma (e fica salvo no cookie); sem
 * prefixo, vale o cookie e, sem cookie, português. Enquanto a tradução não cobre o
 * painel e as fichas, o idioma do navegador não é usado e o botão de idioma só
 * aparece para a conta principal (components/ui/LangSwitch.tsx). A página
 * recebe a escolha no cabeçalho x-lang. O prefixo some antes de chegar às rotas, então
 * as mesmas telas servem os dois idiomas.
 */
function withLang(request: NextRequest) {
  const { lang: fromPath, path } = stripLang(request.nextUrl.pathname);
  const saved = request.cookies.get(LANG_COOKIE)?.value;
  const lang = fromPath ?? (isLang(saved) ? saved : "pt");

  const headers = new Headers(request.headers);
  headers.set(LANG_HEADER, lang);

  let res: NextResponse;
  if (fromPath) {
    const url = request.nextUrl.clone();
    url.pathname = path;
    res = NextResponse.rewrite(url, { request: { headers } });
  } else {
    res = NextResponse.next({ request: { headers } });
  }
  if (fromPath && saved !== lang) res.cookies.set(LANG_COOKIE, lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}

// O `authorized` de auth.config barra /dashboard (e com prefixo de idioma) sem sessão antes de chegar aqui.
export const proxy = auth((request) => withLang(request));

export const config = {
  // Páginas, não API nem arquivos estáticos.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
