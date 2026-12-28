import type { Metadata, Viewport } from "next";
import { getLang } from "@/lib/i18n/server";
import { htmlLang } from "@/lib/i18n";
import localFont from "next/font/local";
import { Providers } from "@/components/Providers";
import { ArcaneBackdrop } from "@/components/backdrop/ArcaneBackdrop";
import "./globals.css";
import "@/components/kit/kit.css";

// Manrope em texto, títulos e números; Unbounded só no nome da marca.
// Os arquivos ficam no projeto: com next/font/google, cada início do servidor
// local baixava as fontes da internet e, se falhasse, derrubava a página.
const body = localFont({
  src: "../assets/fonts/Manrope-latin.woff2",
  variable: "--font-body",
  weight: "200 800",
});

const brand = localFont({
  src: "../assets/fonts/Unbounded-latin.woff2",
  variable: "--font-brand",
  weight: "200 900",
});

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getLang()) === "en";
  return en
    ? {
        title: "Ficha Forge — RPG character sheets and campaigns",
        description:
          "Digital character sheets for many tabletop RPG systems: 5th Edition (SRD, 5e compatible), Call of Cthulhu, Epic Fantasy and Cyberpunk RED.",
      }
    : {
        title: "Ficha Forge — Fichas e mesas de RPG",
        description:
          "Fichas digitais de personagem para múltiplos sistemas de RPG. 5ª Edição (SRD, compatível com a 5ª edição), Call of Cthulhu, Ordem Paranormal, Fantasia Épica e Cyberpunk RED.",
      };
}

// Cor da barra do navegador no celular: a mesma do fundo (--bg).
export const viewport: Viewport = { themeColor: "#07090f", colorScheme: "dark" };

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html lang={htmlLang(lang)} className={`${body.variable} ${brand.variable}`}>
      <body suppressHydrationWarning>
        {/* Primeiro elemento focável: leva direto ao conteúdo, pulando a
            navegação repetida em toda página (WCAG 2.4.1). Só aparece ao
            receber foco pelo teclado. */}
        <a href="#conteudo" className="skip-link">{lang === "en" ? "Skip to content" : "Pular para o conteúdo"}</a>
        <ArcaneBackdrop />
        <Providers lang={lang}>{children}</Providers>
      </body>
    </html>
  );
}
