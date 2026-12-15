import Link from "next/link";
import type { ReactNode } from "react";
import { Calculator, Cloud, Dices } from "lucide-react";
import { Panel } from "@/components/kit";
import { BrandLink } from "@/components/ui/BrandMark";
import "./auth.css";

interface Props {
  title: string;
  subtitle: ReactNode;
  /** Link para a outra tela ("Não tem conta? Criar"). */
  footer: ReactNode;
  /** Qual aba aparece marcada. Na confirmação de e-mail não há abas. */
  mode?: "login" | "register";
  children: ReactNode;
}

const PERKS = [
  { icon: Calculator, text: "Contas automáticas" },
  { icon: Dices, text: "Dados 3D" },
  { icon: Cloud, text: "Salvo na nuvem" },
];

// Casca de /login, /register e da confirmação de e-mail: uma coluna centrada,
// com as duas entradas como abas no topo do cartão. O <main id="conteudo"> mora
// aqui porque o link "Pular para o conteúdo" do layout aponta para ele.
export function AuthShell({ title, subtitle, footer, mode, children }: Props) {
  return (
    <main id="conteudo" className="au">
      <div className="au__brand"><BrandLink size={38} /></div>

      <div className="au__stage">
        <Panel tone="ring" pad="none" className="au__card">
          {mode && (
            <nav className="k-tabs au__tabs" aria-label="Entrar ou criar conta">
              <Link href="/login" className="k-tab" aria-current={mode === "login" ? "page" : undefined}>Entrar</Link>
              <Link href="/register" className="k-tab" aria-current={mode === "register" ? "page" : undefined}>Criar conta</Link>
            </nav>
          )}
          <div className="au__body">
            <header className="au__head">
              <h1 className="k-h1 au__title">{title}</h1>
              <p className="k-text">{subtitle}</p>
            </header>
            {children}
          </div>
        </Panel>

        <p className="au__foot">{footer}</p>

        <ul className="au__perks">
          {PERKS.map((p) => <li key={p.text}><p.icon aria-hidden />{p.text}</li>)}
        </ul>
      </div>
    </main>
  );
}
