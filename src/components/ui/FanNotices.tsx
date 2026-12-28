// Avisos exigidos pelas políticas de conteúdo de fã das editoras. O texto em
// inglês de cada um é o da política, sem alteração além de preencher o
// colchete do título. Eles aparecem em /licencas e no rodapé de toda página
// do sistema correspondente. Não mexer nos textos em inglês.
// Componente de cliente porque também aparece dentro de telas de cliente (Oráculo);
// na versão inglesa do site, a tradução em português dos avisos some; na espanhola e na chinesa, vira tradução no idioma.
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
        alt={t({ pt: "Selo da Licença da Comunidade de Ordem Paranormal: não oficial, não canônico", en: "Ordem Paranormal Community Licence seal: unofficial, non-canonical", es: "Sello de la Licencia de la Comunidad de Ordem Paranormal: no oficial, no canónico", zh: "Ordem Paranormal 社区许可标志：非官方、非正史" })}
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
      {t.lang === "es" && <p lang="es">
        Traducción: este sitio usa marcas y/o derechos de autor de Chaosium Inc/Moon Design Publications LLC,
        bajo la Política de Material de Fans de Chaosium Inc. Tenemos expresamente prohibido cobrarte por usar o
        acceder a este contenido. Este sitio no está publicado, respaldado ni específicamente aprobado por
        Chaosium Inc. Para conocer los productos de Chaosium Inc, visita{" "}
        <a href="https://www.chaosium.com">www.chaosium.com</a>.
      </p>}
      {t.lang === "zh" && <p lang="zh-CN">
        译文：本网站使用 Chaosium Inc/Moon Design Publications LLC 拥有的商标和/或版权，依据 Chaosium Inc 的同人素材政策（Fan Material Policy）使用。我们被明确禁止向你收取使用或访问本内容的费用。本网站并非由 Chaosium Inc 出版，也未获其背书或特别批准。如需了解 Chaosium Inc 的产品，请访问{" "}
        <a href="https://www.chaosium.com">www.chaosium.com</a>。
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
      {t.lang === "es" && <p lang="es">
        Traducción: el área de Cyberpunk RED de Ficha Forge es contenido no oficial, ofrecido bajo la Política de
        Contenido Homebrew de R. Talsorian Games, y no está aprobada ni respaldada por RTG. Este contenido hace
        referencia a materiales que pertenecen a R. Talsorian Games y a sus licenciatarios.
      </p>}
      {t.lang === "zh" && <p lang="zh-CN">
        译文：Ficha Forge 的赛博朋克 RED 专区是依据 R. Talsorian Games 自制内容政策（Homebrew Content Policy）提供的非官方内容，未经 RTG 批准或背书。本内容引用了属于 R. Talsorian Games 及其被许可方的素材。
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
      <p lang={t({ pt: "pt-BR", en: "en", es: "es", zh: "zh-CN" })} style={{ marginTop: compact ? 2 : 6 }}>
        {t({ pt: "Conteúdo de fã, gratuito e não oficial.", en: "Free, unofficial fan content.", es: "Contenido de fans, gratuito y no oficial.", zh: "免费、非官方的同人内容。" })} <Link href={`/licencas#${anchor}`} style={TOQUE}>{t({ pt: "Licenças", en: "Licences", es: "Licencias", zh: "许可" })}</Link>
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
        <span lang="pt-BR">{ORDEM_PT}</span> <a href={ORDEM_URL} style={TOQUE}>{t({ pt: "Ver a licença", en: "View the licence", es: "Ver la licencia", zh: "查看许可" })}</a> · <Link href="/licencas#ordem-paranormal" style={TOQUE}>{t({ pt: "Licenças", en: "Licences", es: "Licencias", zh: "许可" })}</Link>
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
        {t({ pt: "As regras desta área são Conteúdo Open Game, usadas sob a Open Game License v1.0a.", en: "The rules in this area are Open Game Content, used under the Open Game License v1.0a.", es: "Las reglas de esta área son Contenido Open Game, usado bajo la Open Game License v1.0a.", zh: "本专区的规则属于开放游戏内容（Open Game Content），依据 Open Game License v1.0a 使用。" })}{" "}
        <Link href="/licencas/ogl" style={TOQUE}>{t({ pt: "Ler a licença completa", en: "Read the full licence", es: "Leer la licencia completa", zh: "阅读完整许可" })}</Link>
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
