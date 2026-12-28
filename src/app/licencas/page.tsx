import type { ReactNode } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { Page, PageHead, Panel } from "@/components/kit";
import { PublicActions } from "@/components/ui/PublicActions";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { CONTACT } from "@/lib/contact";
import { ChaosiumFanNotice, OrdemLicenseNotice, RtgHomebrewNotice } from "@/components/ui/FanNotices";
import { getT } from "@/lib/i18n/server";
import "./licencas.css";

type T = Awaited<ReturnType<typeof getT>>;

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t({ pt: "Licenças · Ficha Forge", en: "Licences · Ficha Forge", es: "Licencias · Ficha Forge", zh: "许可 · Ficha Forge" }),
    description: t({
      pt: "Atribuição do conteúdo de regras, das fontes e das bibliotecas de código aberto usadas no Ficha Forge.",
      en: "Credits for the rules content, fonts and open-source libraries used in Ficha Forge.",
      es: "Créditos del contenido de reglas, las fuentes y las bibliotecas de código abierto que usa Ficha Forge.",
      zh: "Ficha Forge 所用规则内容、字体和开源库的署名。",
    }),
  };
}

const SRD_URL = "https://dnd.wizards.com/resources/systems-reference-document";
const CC_BY_URL = "https://creativecommons.org/licenses/by/4.0/legalcode";
const OFL_URL = "https://openfontlicense.org/open-font-license-official-text/";

/** Texto de atribuição exigido pelo SRD 5.1, sem nenhuma alteração. */
function SrdAttribution() {
  return (
    <blockquote lang="en" className="lic-quote">
      This work includes material taken from the System Reference Document 5.1 (&quot;SRD 5.1&quot;) by Wizards of
      the Coast LLC and available at <a href={SRD_URL}>{SRD_URL}</a>. The SRD 5.1 is licensed under the Creative
      Commons Attribution 4.0 International License available at <a href={CC_BY_URL}>{CC_BY_URL}</a>.
    </blockquote>
  );
}

// Conteúdo de regras, um item por sistema.
const conteudo = (t: T): { id: string; title: string; body: ReactNode }[] => [
  {
    id: "srd-5e",
    title: t({ pt: "5ª Edição (SRD 5.1)", en: "5th Edition (SRD 5.1)", es: "5.ª Edición (SRD 5.1)", zh: "第五版（SRD 5.1）" }),
    body: (
      <>
        <SrdAttribution />
        {t.lang === "es" && <p>
          Traducción: esta obra incluye material tomado del System Reference Document 5.1 (&quot;SRD 5.1&quot;) de
          Wizards of the Coast LLC, disponible en <a href={SRD_URL}>{SRD_URL}</a>. El SRD 5.1 está bajo la licencia
          Creative Commons Atribución 4.0 Internacional, disponible en <a href={CC_BY_URL}>{CC_BY_URL}</a>.
        </p>}
        {t.lang === "zh" && <p>
          译文：本作品包含取自 Wizards of the Coast LLC 的《系统参考文档 5.1》（System Reference Document 5.1，&quot;SRD 5.1&quot;）的内容，
          可在 <a href={SRD_URL}>{SRD_URL}</a> 获取。SRD 5.1 依据知识共享署名 4.0 国际许可协议（Creative Commons Attribution 4.0
          International License）授权，协议见 <a href={CC_BY_URL}>{CC_BY_URL}</a>。
        </p>}
        {t({
          pt: <p>O conteúdo de regras da 5ª Edição foi traduzido e adaptado do original em inglês pelo Ficha Forge.</p>,
          en: <p>The 5th Edition rules content was translated into Portuguese and adapted from the English original by Ficha Forge.</p>,
          es: <p>Ficha Forge tradujo y adaptó el contenido de reglas de la 5.ª Edición a partir del original en inglés.</p>,
          zh: <p>第五版的规则内容由 Ficha Forge 根据英文原版翻译并改编。</p>,
        })}
        <p>{t({ pt: "Compatível com a 5ª edição.", en: "Compatible with 5th edition.", es: "Compatible con la 5.ª edición.", zh: "兼容第五版。" })}</p>
      </>
    ),
  },
  {
    id: "call-of-cthulhu",
    title: t({ pt: "Call of Cthulhu (conteúdo de fã)", en: "Call of Cthulhu (fan content)", es: "Call of Cthulhu (contenido de fans)", zh: "克苏鲁的呼唤 Call of Cthulhu（同人内容）" }),
    body: (
      <>
        <ChaosiumFanNotice className="lic-quote" />
        <p>{t({
          pt: "A área de Call of Cthulhu é um projeto de fã, gratuito para todos e fora de qualquer plano pago. Ela traz só o necessário para a ficha e a mesa — atributos, perícias, Sanidade, Sorte e afins —, com textos escritos pelo Ficha Forge. Para jogar, use os livros da Chaosium.",
          en: "The Call of Cthulhu area is a fan project, free for everyone and outside any paid plan. It includes only what the character sheet and the table need — characteristics, skills, Sanity, Luck and the like — with text written by Ficha Forge. To play, use Chaosium's books.",
          es: "El área de Call of Cthulhu es un proyecto de fans, gratuito para todos y fuera de cualquier plan de pago. Incluye solo lo necesario para la ficha y la mesa —características, habilidades, Cordura, Suerte y similares—, con textos escritos por Ficha Forge. Para jugar, usa los libros de Chaosium.",
          zh: "克苏鲁的呼唤专区是一个同人项目，对所有人免费，不属于任何付费套餐。它只包含角色卡和游戏桌所需的内容——属性、技能、理智值（SAN）、幸运等——文字均由 Ficha Forge 撰写。实际游玩请使用 Chaosium 的规则书。",
        })}</p>
        <p>{t({ pt: "Call of Cthulhu e Chaosium são marcas da Chaosium Inc.", en: "Call of Cthulhu and Chaosium are trademarks of Chaosium Inc.", es: "Call of Cthulhu y Chaosium son marcas de Chaosium Inc.", zh: "Call of Cthulhu 和 Chaosium 是 Chaosium Inc. 的商标。" })}</p>
      </>
    ),
  },
  {
    id: "cyberpunk-red",
    title: t({ pt: "Cyberpunk RED (conteúdo de fã)", en: "Cyberpunk RED (fan content)", es: "Cyberpunk RED (contenido de fans)", zh: "赛博朋克 RED Cyberpunk RED（同人内容）" }),
    body: (
      <>
        <RtgHomebrewNotice className="lic-quote" />
        <p>{t({
          pt: "A área de Cyberpunk RED é conteúdo de fã, gratuita para todos e fora de qualquer plano pago, feita sob a Homebrew Content Policy da R. Talsorian Games. Ela preenche a ficha com os valores de armas, armaduras, ciberware e equipamento e traz só resumos curtos das regras, escritos pelo Ficha Forge. Os modelos de ameaça do Mestre são criações nossas; as fichas oficiais de NPCs e de Black ICE ficam no livro básico.",
          en: "The Cyberpunk RED area is fan content, free for everyone and outside any paid plan, made under R. Talsorian Games' Homebrew Content Policy. It fills in the character sheet with the values for weapons, armour, cyberware and gear and includes only short summaries of the rules, written by Ficha Forge. The Game Master's threat templates are our own creations; the official NPC and Black ICE stat blocks are in the core rulebook.",
          es: "El área de Cyberpunk RED es contenido de fans, gratuita para todos y fuera de cualquier plan de pago, hecha bajo la Homebrew Content Policy de R. Talsorian Games. Completa la ficha con los valores de armas, armaduras, ciberequipo y equipo e incluye solo resúmenes breves de las reglas, escritos por Ficha Forge. Las plantillas de amenazas del Director de juego son creaciones nuestras; las fichas oficiales de PNJ y de Black ICE están en el libro básico.",
          zh: "赛博朋克 RED 专区属于同人内容，对所有人免费，不属于任何付费套餐，依据 R. Talsorian Games 的 Homebrew Content Policy（自制内容政策）制作。它用武器、护甲、赛博义体和装备的数值填写角色卡，只包含由 Ficha Forge 撰写的简短规则摘要。主持人（GM）使用的威胁模板是我们自己的创作；官方的 NPC 和 Black ICE 数据卡请见核心规则书。",
        })}</p>
        <p>{t({
          pt: "Cyberpunk RED é marca da R. Talsorian Games; Cyberpunk é marca registrada da CD PROJEKT S.A.",
          en: "Cyberpunk RED is a trademark of R. Talsorian Games; Cyberpunk is a registered trademark of CD PROJEKT S.A.",
          es: "Cyberpunk RED es una marca de R. Talsorian Games; Cyberpunk es una marca registrada de CD PROJEKT S.A.",
          zh: "Cyberpunk RED 是 R. Talsorian Games 的商标；Cyberpunk 是 CD PROJEKT S.A. 的注册商标。",
        })}</p>
      </>
    ),
  },
  {
    id: "ordem-paranormal",
    title: "Ordem Paranormal",
    body: (
      <>
        <OrdemLicenseNotice className="lic-quote" />
        <p>{t({
          pt: "A área de Ordem Paranormal usa as regras do jogo sob a Licença da Comunidade de Ordem Paranormal, sem reproduzir textos nem imagens dos livros e sem personagens, lugares ou eventos do cânone. Não é um produto oficial nem tem parceria, aprovação ou endosso do licenciante.",
          en: "The Ordem Paranormal area uses the game's rules under the Ordem Paranormal Community Licence, without reproducing text or images from the books and without canon characters, places or events. It is not an official product and has no partnership, approval or endorsement from the licensor.",
          es: "El área de Ordem Paranormal usa las reglas del juego bajo la Licencia de la Comunidad de Ordem Paranormal, sin reproducir textos ni imágenes de los libros y sin personajes, lugares ni eventos del canon. No es un producto oficial ni tiene asociación, aprobación o respaldo del licenciante.",
          zh: "Ordem Paranormal 专区依据《Ordem Paranormal 社区许可》（Licença da Comunidade de Ordem Paranormal）使用该游戏的规则，不复制书中的文字或图片，也不包含正史中的角色、地点或事件。本专区不是官方产品，与许可方没有合作关系，也未获得其批准或背书。",
        })}</p>
        <p>{t({
          pt: "O Oráculo, quando usado com este sistema, gera texto por inteligência artificial com a chave do próprio usuário. Esse texto não é conteúdo do jogo e não é vendido.",
          en: "When used with this system, the Oracle generates text by artificial intelligence using the user's own key. That text is not game content and is not sold.",
          es: "El Oráculo, cuando se usa con este sistema, genera texto mediante inteligencia artificial con la clave del propio usuario. Ese texto no es contenido del juego y no se vende.",
          zh: "在本系统中使用神谕时，它会用用户自己的密钥通过人工智能生成文字。这些文字不属于游戏内容，也不出售。",
        })}</p>
      </>
    ),
  },
  {
    id: "fantasia-epica",
    title: t({ pt: "Fantasia Épica (Open Game License)", en: "Epic Fantasy (Open Game License)", es: "Fantasía Épica (Open Game License)", zh: "史诗奇幻（Open Game License）" }),
    body: (
      <>
        <p>{t({
          pt: "As regras desta área são Conteúdo Open Game, usadas sob a Open Game License v1.0a. Os nomes das divindades, a Ruína e os demais textos de cenário são criação do Ficha Forge.",
          en: "The rules in this area are Open Game Content, used under the Open Game License v1.0a. The names of the deities, the Ruin and the other setting text are Ficha Forge's own creations.",
          es: "Las reglas de esta área son Contenido Open Game, usado bajo la Open Game License v1.0a. Los nombres de las deidades, la Ruina y los demás textos de ambientación son creación de Ficha Forge.",
          zh: "本专区的规则属于开放游戏内容（Open Game Content），依据 Open Game License v1.0a 使用。诸神的名字、“毁灭”（Ruína）以及其他背景设定文字均由 Ficha Forge 创作。",
        })}</p>
        <p><Link href="/licencas/ogl">{t({ pt: "Ler a licença completa e os avisos de copyright", en: "Read the full licence and copyright notices", es: "Leer la licencia completa y los avisos de copyright", zh: "阅读完整许可及版权声明" })}</Link></p>
      </>
    ),
  },
];

const FONTES: { name: string; license: string }[] = [
  { name: "Manrope", license: "SIL Open Font License 1.1" },
  { name: "Unbounded", license: "SIL Open Font License 1.1" },
];

const BIBLIOTECAS: { name: string; license: string }[] = [
  { name: "Next.js", license: "MIT" },
  { name: "React", license: "MIT" },
  { name: "Prisma", license: "Apache 2.0" },
  { name: "Auth.js (NextAuth)", license: "ISC" },
  { name: "node-postgres (pg)", license: "MIT" },
  { name: "Three.js", license: "MIT" },
  { name: "React Three Fiber & Drei", license: "MIT" },
  { name: "Lucide", license: "ISC" },
  { name: "Tailwind CSS", license: "MIT" },
  { name: "bcrypt.js", license: "BSD 3-Clause" },
  { name: "Nodemailer", license: "MIT-0" },
  { name: "Anthropic SDK", license: "Apache 2.0" },
];

function LicenseList({ items }: { items: { name: string; license: string }[] }) {
  return (
    <ul className="lic-list">
      {items.map((it) => (
        <li key={it.name}>
          <span className="lic-list__name">{it.name}</span>
          <span className="lic-list__lic">{it.license}</span>
        </li>
      ))}
    </ul>
  );
}

const atalhos = (t: T) => [
  { href: "#srd-5e", label: t({ pt: "5ª Edição", en: "5th Edition", es: "5.ª Edición", zh: "第五版" }) },
  { href: "#call-of-cthulhu", label: "Call of Cthulhu" },
  { href: "#cyberpunk-red", label: "Cyberpunk RED" },
  { href: "#ordem-paranormal", label: "Ordem Paranormal" },
  { href: "#fantasia-epica", label: t({ pt: "Fantasia Épica", en: "Epic Fantasy", es: "Fantasía Épica", zh: "史诗奇幻" }) },
  { href: "#lic-fontes", label: t({ pt: "Fontes", en: "Fonts", es: "Fuentes", zh: "字体" }) },
  { href: "#lic-bibliotecas", label: t({ pt: "Bibliotecas", en: "Libraries", es: "Bibliotecas", zh: "开源库" }) },
  { href: "#lic-remocao", label: t({ pt: "Pedir remoção", en: "Request removal", es: "Pedir el retiro", zh: "申请删除" }) },
];

export default async function LicencasPage() {
  const session = await auth();
  const isAuthed = !!session?.user;
  const t = await getT();
  // Sem e-mail configurado, o contato é a página do GitHub, com rótulo em português.
  const contactLabel = CONTACT.href.startsWith("mailto:") ? CONTACT.label : t({ pt: CONTACT.label, en: "the project's contact page on GitHub", es: "la página de contacto del proyecto en GitHub", zh: "本项目在 GitHub 上的联系页面" });

  return (
    <>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>
      <main id="conteudo">
        <Page width="narrow">
          <PageHead
            eyebrow={t({ pt: "Licenças", en: "Licences", es: "Licencias", zh: "许可" })}
            title={t({ pt: "De onde vem cada regra", en: "Where each rule comes from", es: "De dónde viene cada regla", zh: "每条规则的出处" })}
            lead={t({
              pt: "Aqui estão as atribuições do conteúdo de regras do Ficha Forge, das fontes e das bibliotecas de código aberto que usamos.",
              en: "Here are the credits for Ficha Forge's rules content, and for the fonts and open-source libraries we use.",
              es: "Aquí están los créditos del contenido de reglas de Ficha Forge, de las fuentes y de las bibliotecas de código abierto que usamos.",
              zh: "这里列出 Ficha Forge 规则内容的署名，以及我们所用字体和开源库的署名。",
            })}
          />
          <nav className="lic-nav" aria-label={t({ pt: "Nesta página", en: "On this page", es: "En esta página", zh: "本页内容" })}>
            {atalhos(t).map((a) => <a key={a.href} href={a.href} className="lic-nav__a">{a.label}</a>)}
          </nav>

          <section className="lic-sec" aria-labelledby="lic-conteudo">
            <h2 id="lic-conteudo" className="k-h2">{t({ pt: "Conteúdo de regras", en: "Rules content", es: "Contenido de reglas", zh: "规则内容" })}</h2>
            {conteudo(t).map((c) => (
              <Panel key={c.id} className="lic-card">
                <h3 id={c.id} className="k-h3 lic-card__title">{c.title}</h3>
                {c.body}
              </Panel>
            ))}
          </section>

          <section className="lic-sec" aria-labelledby="lic-fontes">
            <h2 id="lic-fontes" className="k-h2">{t({ pt: "Fontes", en: "Fonts", es: "Fuentes", zh: "字体" })}</h2>
            <Panel className="lic-card">
              <LicenseList items={FONTES} />
              <p>
                {t({ pt: "Texto completo da licença:", en: "Full licence text:", es: "Texto completo de la licencia:", zh: "许可全文：" })} <a href={OFL_URL}>SIL Open Font License 1.1</a>.
              </p>
            </Panel>
          </section>

          <section className="lic-sec" aria-labelledby="lic-bibliotecas">
            <h2 id="lic-bibliotecas" className="k-h2">{t({ pt: "Bibliotecas de código aberto", en: "Open-source libraries", es: "Bibliotecas de código abierto", zh: "开源库" })}</h2>
            <Panel className="lic-card">
              <LicenseList items={BIBLIOTECAS} />
              <p>{t({ pt: "Cada biblioteca pertence aos seus autores e segue a licença indicada.", en: "Each library belongs to its authors and is used under the licence shown.", es: "Cada biblioteca pertenece a sus autores y se usa bajo la licencia indicada.", zh: "每个库都归其作者所有，并按所示许可使用。" })}</p>
            </Panel>
          </section>

          <section className="lic-sec" aria-labelledby="lic-remocao">
            <h2 id="lic-remocao" className="k-h2">{t({ pt: "Pedir remoção", en: "Request removal", es: "Pedir el retiro", zh: "申请删除" })}</h2>
            <Panel className="lic-card">
              {t({
                pt: (
                  <p>
                    Você é titular de direitos e encontrou algo que não deveria estar aqui? Fale com a gente:{" "}
                    <a href={CONTACT.href}>{contactLabel}</a>. Diga qual é a obra e em que página ela aparece; o
                    conteúdo sai do ar enquanto avaliamos.
                  </p>
                ),
                en: (
                  <p>
                    Do you hold rights and have found something that should not be here? Get in touch:{" "}
                    <a href={CONTACT.href}>{contactLabel}</a>. Tell us which work it is and on which page it appears; the
                    content is taken down while we assess the request.
                  </p>
                ),
                es: (
                  <p>
                    ¿Eres titular de derechos y encontraste algo que no debería estar aquí? Escríbenos:{" "}
                    <a href={CONTACT.href}>{contactLabel}</a>. Indica cuál es la obra y en qué página aparece; el
                    contenido se retira mientras evaluamos la solicitud.
                  </p>
                ),
                zh: (
                  <p>
                    你是权利人，并发现了不应出现在这里的内容？请联系我们：{" "}
                    <a href={CONTACT.href}>{contactLabel}</a>。请说明是哪部作品、出现在哪个页面；在我们评估期间，相关内容会先下架。
                  </p>
                ),
              })}
            </Panel>
          </section>
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} current="/licencas" />
    </>
  );
}
