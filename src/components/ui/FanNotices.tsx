// Avisos exigidos pelas políticas de conteúdo de fã das editoras. O texto em
// inglês de cada um é o da política, sem alteração além de preencher o
// colchete do título. Eles aparecem em /licencas e no rodapé de toda página
// do sistema correspondente. Não mexer nos textos em inglês.
// Componente de cliente porque também aparece dentro de telas de cliente (Oráculo);
// na versão inglesa do site, a tradução em português dos avisos some.
"use client";

import Image from "next/image";
import Link from "next/link";
import selo from "@/assets/systems/selo-licenca-ordem.webp";
import { useT } from "@/lib/i18n/client";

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
  "The Cyberpunk RED area of Ficha Forge is unofficial content provided under the Homebrew Content Policy of " +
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
  const t = useT();
  return (
    <a
      href={ORDEM_URL}
      className="ordem-seal"
      style={{ position: "absolute", top: 16, right: 16, width: "10%", minWidth: 72, padding: 4, borderRadius: "50%", background: "#fff" }}
    >
      <Image
        src={selo}
        alt={t({ pt: "Selo da Licença da Comunidade de Ordem Paranormal: não oficial, não canônico", en: "Ordem Paranormal Community Licence seal: unofficial, non-canonical" })}
        sizes="128px"
        style={{ display: "block", width: "100%", height: "auto" }}
      />
    </a>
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
  const t = useT();
  return (
    <>
      <blockquote lang="en" className={className}>{CHAOSIUM_EN}</blockquote>
      {t.lang === "pt" && <p>
        Tradução: este site usa marcas e/ou direitos autorais da Chaosium Inc/Moon Design Publications LLC,
        sob a Política de Material de Fã da Chaosium Inc. Somos expressamente proibidos de cobrar pelo uso ou
        acesso a este conteúdo. Este site não é publicado, endossado nem especificamente aprovado pela
        Chaosium Inc. Para conhecer os produtos da Chaosium Inc, visite{" "}
        <a href="https://www.chaosium.com">www.chaosium.com</a>.
      </p>}
    </>
  );
}

/** Aviso completo da R. Talsorian, com tradução. Usado em /licencas. */
export function RtgHomebrewNotice({ className }: { className?: string }) {
  const t = useT();
  return (
    <>
      <blockquote lang="en" className={className}>{RTG_EN}</blockquote>
      {t.lang === "pt" && <p>
        Tradução: a área de Cyberpunk RED do Ficha Forge é conteúdo não oficial, oferecido sob a Política de
        Conteúdo Homebrew da R. Talsorian Games, e não é aprovada nem endossada pela RTG. Este conteúdo faz
        referência a materiais que pertencem à R. Talsorian Games e aos seus licenciados.
      </p>}
    </>
  );
}

function FanFooter({ notice, anchor, compact }: { notice: string; anchor: string; compact?: boolean }) {
  const t = useT();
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
      <p lang={t({ pt: "pt-BR", en: "en" })} style={{ marginTop: compact ? 2 : 6 }}>
        {t({ pt: "Conteúdo de fã, gratuito e não oficial.", en: "Free, unofficial fan content." })} <Link href={`/licencas#${anchor}`} style={TOQUE}>{t({ pt: "Licenças", en: "Licences" })}</Link>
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
  const t = useT();
  return (
    <footer
      style={{
        position: "relative", zIndex: 1,
        maxWidth: 960, margin: compact ? "0 auto" : "32px auto 0", padding: compact ? "6px 16px" : "16px 24px 32px",
        fontSize: compact ? "0.66rem" : "0.74rem", lineHeight: 1.5, color: "var(--text-muted)", textAlign: "center",
      }}
    >
      <p>
        <span lang="pt-BR">{ORDEM_PT}</span> <a href={ORDEM_URL} style={TOQUE}>{t({ pt: "Ver a licença", en: "View the licence" })}</a> · <Link href="/licencas#ordem-paranormal" style={TOQUE}>{t({ pt: "Licenças", en: "Licences" })}</Link>
      </p>
    </footer>
  );
}

/** Rodapé das páginas de Fantasia Épica: regras abertas sob a Open Game License. */
export function OglFooter({ compact }: { compact?: boolean }) {
  const t = useT();
  return (
    <footer
      style={{
        position: "relative", zIndex: 1,
        maxWidth: 960, margin: compact ? "0 auto" : "32px auto 0", padding: compact ? "6px 16px" : "16px 24px 32px",
        fontSize: compact ? "0.66rem" : "0.74rem", lineHeight: 1.5, color: "var(--text-muted)", textAlign: "center",
      }}
    >
      <p>
        {t({ pt: "As regras desta área são Conteúdo Open Game, usadas sob a Open Game License v1.0a.", en: "The rules in this area are Open Game Content, used under the Open Game License v1.0a." })}{" "}
        <Link href="/licencas/ogl" style={TOQUE}>{t({ pt: "Ler a licença completa", en: "Read the full licence" })}</Link>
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
