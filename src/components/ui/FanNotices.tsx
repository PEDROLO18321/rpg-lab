// Avisos exigidos pelas políticas de conteúdo de fã das editoras. O texto em
// inglês de cada um é o da política, sem alteração além de preencher o
// colchete do título. Eles aparecem em /licencas e no rodapé de toda página
// do sistema correspondente. Não mexer nos textos em inglês.

import Link from "next/link";

/**
 * Chaosium — Fan Material Policy, item 1.1 dos requisitos (revisão de
 * 13/10/2023): https://www.chaosium.com/fan-material-policy
 */
const CHAOSIUM_EN =
  "This website uses trademarks and/or copyrights owned by Chaosium Inc/Moon Design Publications LLC, " +
  "which are used under Chaosium Inc’s Fan Material Policy. We are expressly prohibited from charging you " +
  "to use or access this content. This website is not published, endorsed, or specifically approved by " +
  "Chaosium Inc. For more information about Chaosium Inc’s products, please visit www.chaosium.com.";

/**
 * R. Talsorian Games — Homebrew Content Policy, regra 2 (atualizada em
 * 22/03/2021): https://rtalsoriangames.com/homebrew-content-policy/
 */
const RTG_EN =
  "The Cyberpunk RED area of RPG Lab is unofficial content provided under the Homebrew Content Policy of " +
  "R. Talsorian Games and is not approved or endorsed by RTG. This content references materials that are " +
  "the property of R. Talsorian Games and its licensees.";

/** Aviso completo da Chaosium, com tradução. Usado em /licencas. */
export function ChaosiumFanNotice({ className }: { className?: string }) {
  return (
    <>
      <blockquote lang="en" className={className}>{CHAOSIUM_EN}</blockquote>
      <p>
        Tradução: este site usa marcas e/ou direitos autorais da Chaosium Inc/Moon Design Publications LLC,
        sob a Política de Material de Fã da Chaosium Inc. Somos expressamente proibidos de cobrar pelo uso ou
        acesso a este conteúdo. Este site não é publicado, endossado nem especificamente aprovado pela
        Chaosium Inc. Para conhecer os produtos da Chaosium Inc, visite{" "}
        <a href="https://www.chaosium.com">www.chaosium.com</a>.
      </p>
    </>
  );
}

/** Aviso completo da R. Talsorian, com tradução. Usado em /licencas. */
export function RtgHomebrewNotice({ className }: { className?: string }) {
  return (
    <>
      <blockquote lang="en" className={className}>{RTG_EN}</blockquote>
      <p>
        Tradução: a área de Cyberpunk RED do RPG Lab é conteúdo não oficial, oferecido sob a Política de
        Conteúdo Homebrew da R. Talsorian Games, e não é aprovada nem endossada pela RTG. Este conteúdo faz
        referência a materiais que pertencem à R. Talsorian Games e aos seus licenciados.
      </p>
    </>
  );
}

function FanFooter({ notice, anchor, compact }: { notice: string; anchor: string; compact?: boolean }) {
  return (
    <footer
      lang="en"
      style={{
        position: "relative", zIndex: 1,
        maxWidth: 960, margin: compact ? "0 auto" : "32px auto 0", padding: compact ? "6px 16px" : "16px 24px 32px",
        fontSize: compact ? "0.66rem" : "0.74rem", lineHeight: 1.5, color: "var(--text-muted)", textAlign: "center",
      }}
    >
      <p>{notice}</p>
      <p lang="pt-BR" style={{ marginTop: compact ? 2 : 6 }}>
        Conteúdo de fã, gratuito e não oficial. <Link href={`/licencas#${anchor}`}>Licenças</Link>
      </p>
    </footer>
  );
}

/** Rodapé das páginas de Call of Cthulhu. */
export function ChaosiumFanFooter({ compact }: { compact?: boolean }) {
  return <FanFooter notice={CHAOSIUM_EN} anchor="call-of-cthulhu" compact={compact} />;
}

/** Rodapé das páginas de Cyberpunk RED. */
export function RtgHomebrewFooter({ compact }: { compact?: boolean }) {
  return <FanFooter notice={RTG_EN} anchor="cyberpunk-red" compact={compact} />;
}

/**
 * Rodapé de fã das páginas comuns a todos os sistemas (Mapa, Mestre IA,
 * /system): só aparece quando o sistema mostrado é Cthulhu ou Cyberpunk.
 */
export function FanFooterFor({ system, compact }: { system: string | null | undefined; compact?: boolean }) {
  if (system === "cthulhu") return <ChaosiumFanFooter compact={compact} />;
  if (system === "cyberpunk") return <RtgHomebrewFooter compact={compact} />;
  return null;
}
