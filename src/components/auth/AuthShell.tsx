"use client";

import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { Calculator, Cloud, Dices } from "lucide-react";
import { HomeBackdrop } from "@/components/backdrop/HomeBackdrop";
import { Panel } from "@/components/kit";
import { BrandLink } from "@/components/ui/BrandMark";
import { GoogleButton } from "./GoogleButton";
import { useT } from "@/lib/i18n/client";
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
  { icon: Calculator, text: { pt: "Contas automáticas", en: "Automatic maths", es: "Cálculos automáticos", zh: "自动计算" } },
  { icon: Dices, text: { pt: "Dados 3D", en: "3D dice", es: "Dados 3D", zh: "3D 骰子" } },
  { icon: Cloud, text: { pt: "Salvo na nuvem", en: "Saved in the cloud", es: "Guardado en la nube", zh: "云端保存" } },
];

// Casca de /login, /register e da confirmação de e-mail: uma coluna centrada,
// com as duas entradas como abas no topo do cartão. O <main id="conteudo"> mora
// aqui porque o link "Pular para o conteúdo" do layout aponta para ele.
//
// Trocar de aba é trocar de rota. O cartão e o marcador da aba têm nome de view
// transition: o Next anima a navegação, o marcador desliza para a outra aba e o
// cartão muda de tamanho enquanto um conteúdo vira o outro (CSS em auth.css).
export function AuthShell({ title, subtitle, footer, mode, children }: Props) {
  const t = useT();
  return (
    <main id="conteudo" className="au">
      <HomeBackdrop variant="auth" />
      <div className="au__brand"><BrandLink size={38} /></div>

      <div className="au__stage">
        <ViewTransition name="auth-card" share="auth-morph" default="none">
        <Panel pad="none" className="au__card">
          {mode && (
            <nav className="k-tabs au__tabs" data-mode={mode} aria-label={t({ pt: "Entrar ou criar conta", en: "Sign in or create account", es: "Inicia sesión o crea tu cuenta", zh: "登录或注册" })}>
              <ViewTransition name="auth-pill" share="auth-slide" default="none">
                <span className="au__pill" aria-hidden />
              </ViewTransition>
              <Link href="/login" className="k-tab" aria-current={mode === "login" ? "page" : undefined}>{t({ pt: "Entrar", en: "Sign in", es: "Iniciar sesión", zh: "登录" })}</Link>
              <Link href="/register" className="k-tab" aria-current={mode === "register" ? "page" : undefined}>{t({ pt: "Criar conta", en: "Create account", es: "Crear cuenta", zh: "注册" })}</Link>
            </nav>
          )}
          <div className="au__body">
            <header className="au__head">
              <h1 className="k-h1 au__title">{title}</h1>
              <p className="k-text">{subtitle}</p>
            </header>
            {mode && <GoogleButton />}
            {children}
          </div>
        </Panel>
        </ViewTransition>

        <p className="au__foot">{footer}</p>

        <ul className="au__perks">
          {PERKS.map((p) => <li key={p.text.pt}><p.icon aria-hidden />{t(p.text)}</li>)}
        </ul>
      </div>
    </main>
  );
}
