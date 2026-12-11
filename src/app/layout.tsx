import type { Metadata } from "next";
import { Inter, Cinzel } from "next/font/google";
import { Providers } from "@/components/Providers";
import { ImmersiveBackground } from "@/components/three/ImmersiveBackground";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "RPG Lab — Laboratório de Fichas",
  description:
    "Laboratório digital de fichas de personagem para múltiplos sistemas de RPG. 5ª Edição (SRD, compatível com a 5ª edição), Call of Cthulhu, Tormenta 20, Cyberpunk RED, Star Wars: Além da Fronteira e muito mais.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${cinzel.variable}`}>
      <body suppressHydrationWarning>
        {/* Primeiro elemento focável: leva direto ao conteúdo, pulando a
            navegação repetida em toda página (WCAG 2.4.1). Só aparece ao
            receber foco pelo teclado. */}
        <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
        <ImmersiveBackground />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
