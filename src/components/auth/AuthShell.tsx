import type { ReactNode } from "react";
import { BrandLink } from "@/components/ui/BrandMark";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import "./auth.css";

interface Props {
  title: string;
  subtitle: ReactNode;
  /** Link para a outra tela ("Não tem conta? Criar"). */
  footer: ReactNode;
  children: ReactNode;
}

// Casca de /login e /register. O <main id="conteudo"> mora aqui porque o link
// "Pular para o conteúdo" do layout aponta para ele.
export function AuthShell({ title, subtitle, footer, children }: Props) {
  return (
    <main id="conteudo" className="auth">
      <aside className="auth__aside">
        <BrandLink size={40} />
        <h2 className="auth__headline">Todas as suas fichas de RPG num só laboratório.</h2>
        <ul className="auth__points">
          <li><span className="auth__point-icon"><Icon name="calculator" /></span>Mecânicas calculadas automaticamente</li>
          <li><span className="auth__point-icon"><Icon name="dice" /></span>Modo de jogo com rolagem de dados</li>
          <li><span className="auth__point-icon"><Icon name="cloud" /></span>Tudo salvo na nuvem, em qualquer dispositivo</li>
        </ul>
      </aside>

      <section className="auth__panel">
        <div className="auth__mobile-brand"><BrandLink /></div>
        <Card variant="elevated" padding="lg" className="auth__card grad-ring">
          <h1 className="auth__title">{title}</h1>
          <p className="auth__sub">{subtitle}</p>
          {children}
        </Card>
        <p className="auth__footer">{footer}</p>
      </section>
    </main>
  );
}
