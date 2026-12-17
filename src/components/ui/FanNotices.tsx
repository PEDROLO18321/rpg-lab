// Avisos exigidos pelas políticas de conteúdo de fã das editoras. O texto em
// inglês de cada um é o da política, sem alteração além de preencher o
// colchete do título. Eles aparecem em /licencas e no rodapé de toda página
// do sistema correspondente. Não mexer nos textos em inglês.

import Image from "next/image";
import Link from "next/link";
import selo from "@/assets/systems/selo-licenca-ordem.webp";

/** Alvo de toque mínimo (WCAG 2.5.8) para os links miúdos do rodapé. */
const TOQUE = { display: "inline-block", lineHeight: "24px" } as const;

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

/**
 * Licença da Comunidade de Ordem Paranormal, v1.0 (28/06/2026), parte 4:
 * https://ordemparanormal.com.br/licenca. Conteúdo só de texto usa esta frase
 * logo após o título; as telas com capa levam também o OrdemSeal.
 */
const ORDEM_PT = "Este é um conteúdo não oficial, publicado sob a Licença da Comunidade de Ordem Paranormal.";
const ORDEM_URL = "https://ordemparanormal.com.br/licenca";

/**
 * Selo oficial da licença (ordemparanormal.com.br/selo-licenca-ordem), na capa do
 * sistema e do guia. A licença pede ao menos 10% da largura da capa e opacidade
 * total: por isso a largura é em porcentagem e nada aqui pode clarear a imagem.
 */
export function OrdemSeal() {
  return (
    <>
    {/* A capa é uma imagem branca: este escurecido segura o contraste do título. */}
    <span aria-hidden style={{ position: "absolute", inset: 0, zIndex: -1, background: "linear-gradient(180deg, transparent 5%, rgba(5, 7, 12, 0.86) 34%)" }} />
    <a
      href={ORDEM_URL}
      style={{ position: "absolute", top: 16, right: 16, width: "14%", minWidth: 104, padding: 6, borderRadius: "50%", background: "#fff" }}
    >
      <Image
        src={selo}
        alt="Selo da Licença da Comunidade de Ordem Paranormal: não oficial, não canônico"
        sizes="180px"
        style={{ display: "block", width: "100%", height: "auto" }}
      />
    </a>
    </>
  );
}

/** Aviso da licença de Ordem Paranormal. Usado em /licencas. */
export function OrdemLicenseNotice({ className }: { className?: string }) {
  return (
    <blockquote className={className}>
      {ORDEM_PT} <a href={ORDEM_URL}>ordemparanormal.com.br/licenca</a>
    </blockquote>
  );
}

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
        Conteúdo de fã, gratuito e não oficial. <Link href={`/licencas#${anchor}`} style={TOQUE}>Licenças</Link>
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

/** Rodapé das páginas de Ordem Paranormal. */
export function OrdemLicenseFooter({ compact }: { compact?: boolean }) {
  return (
    <footer
      style={{
        position: "relative", zIndex: 1,
        maxWidth: 960, margin: compact ? "0 auto" : "32px auto 0", padding: compact ? "6px 16px" : "16px 24px 32px",
        fontSize: compact ? "0.66rem" : "0.74rem", lineHeight: 1.5, color: "var(--text-muted)", textAlign: "center",
      }}
    >
      <p>
        {ORDEM_PT} <a href={ORDEM_URL} style={TOQUE}>Ver a licença</a> · <Link href="/licencas#ordem-paranormal" style={TOQUE}>Licenças</Link>
      </p>
    </footer>
  );
}

/** Rodapé das páginas de Fantasia Épica: regras abertas sob a Open Game License. */
export function OglFooter({ compact }: { compact?: boolean }) {
  return (
    <footer
      style={{
        position: "relative", zIndex: 1,
        maxWidth: 960, margin: compact ? "0 auto" : "32px auto 0", padding: compact ? "6px 16px" : "16px 24px 32px",
        fontSize: compact ? "0.66rem" : "0.74rem", lineHeight: 1.5, color: "var(--text-muted)", textAlign: "center",
      }}
    >
      <p>
        As regras desta área são Conteúdo Open Game, usadas sob a Open Game License v1.0a.{" "}
        <Link href="/licencas/ogl" style={TOQUE}>Ler a licença completa</Link>
      </p>
    </footer>
  );
}

/**
 * Rodapé de licença das páginas comuns a todos os sistemas (Mapa, Mestre IA,
 * /system): só aparece quando o sistema mostrado exige um aviso próprio.
 */
export function FanFooterFor({ system, compact }: { system: string | null | undefined; compact?: boolean }) {
  if (system === "cthulhu") return <ChaosiumFanFooter compact={compact} />;
  if (system === "cyberpunk") return <RtgHomebrewFooter compact={compact} />;
  if (system === "ordem") return <OrdemLicenseFooter compact={compact} />;
  if (system === "tormenta") return <OglFooter compact={compact} />;
  return null;
}
