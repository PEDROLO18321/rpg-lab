import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { DashboardNav } from "./DashboardNav";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import "./dashboard-ui.css";

export interface Role {
  label: string;
  subtitle: string;
  desc: string;
  href: string;
  cta: string;
  icon: IconName;
}

interface Props {
  system: PlaySystem;
  userName: string;
  systemName: string;
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  roles: Role[];
}

// Tela "Jogador ou Mestre" dos seis sistemas. Antes eram seis cópias de um
// cliente com hover em JS; agora o hover é CSS e a página é de servidor.
export function RoleHubPage({ system, userName, systemName, eyebrow, title, subtitle, roles }: Props) {
  return (
    <div style={{ ...systemVars(system), minHeight: "100vh", background: "transparent" }}>
      <DashboardNav userName={userName} systemName={systemName} systemHref="/dashboard" accentColor={PLAY_THEME[system].accent} />

      <main id="conteudo" style={{ maxWidth: 900, margin: "0 auto", padding: "72px 24px 96px" }}>
        <PageHeader align="center" eyebrow={eyebrow} title={title} subtitle={subtitle} />

        <div className="role-grid">
          {roles.map((role, i) => (
            <Card key={role.href} variant="interactive" padding="none" className="role-portal" style={{ animationDelay: `${i * 90}ms` }}>
              <Link href={role.href} className="role-card">
                <span className="role-card__art" aria-hidden>
                  <Image src={SYSTEM_ART[system]} alt="" fill sizes="380px" className="role-card__img" />
                </span>
                <span className="role-card__num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <span className="role-card__icon"><Icon name={role.icon} size={28} /></span>
                <p className="ui-eyebrow" style={{ marginBottom: 6 }}>{role.subtitle}</p>
                <h2 className="role-card__title">{role.label}</h2>
                <p className="role-card__desc">{role.desc}</p>
                <span className="role-card__cta">{role.cta}<Icon name="arrowRight" size={16} /></span>
              </Link>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
