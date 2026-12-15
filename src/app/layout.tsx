import type { Metadata, Viewport } from "next";
import { Manrope, Unbounded } from "next/font/google";
import { Providers } from "@/components/Providers";
import { ArcaneBackdrop } from "@/components/backdrop/ArcaneBackdrop";
import "./globals.css";
import "@/components/kit/kit.css";

// Manrope no texto corrido (legível em ficha densa); Unbounded em títulos e
// números de destaque: geométrica e larga, não puxa para nenhum gênero.
const body = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const title = Unbounded({
  variable: "--font-title",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "RPG Lab — Laboratório de Fichas",
  description:
    "Laboratório digital de fichas de personagem para múltiplos sistemas de RPG. 5ª Edição (SRD, compatível com a 5ª edição), Call of Cthulhu, Tormenta 20, Cyberpunk RED, Star Wars: Além da Fronteira e muito mais.",
};

// Cor da barra do navegador no celular: a mesma do fundo (--bg).
export const viewport: Viewport = { themeColor: "#080517", colorScheme: "dark" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${body.variable} ${title.variable}`}>
      <body suppressHydrationWarning>
        {/* Primeiro elemento focável: leva direto ao conteúdo, pulando a
            navegação repetida em toda página (WCAG 2.4.1). Só aparece ao
            receber foco pelo teclado. */}
        <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
        <ArcaneBackdrop />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
