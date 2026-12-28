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
    title: t({ pt: "Licenças · Ficha Forge", en: "Licences · Ficha Forge" }),
    description: t({
      pt: "Atribuição do conteúdo de regras, das fontes e das bibliotecas de código aberto usadas no Ficha Forge.",
      en: "Credits for the rules content, fonts and open-source libraries used in Ficha Forge.",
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
    title: t({ pt: "5ª Edição (SRD 5.1)", en: "5th Edition (SRD 5.1)" }),
    body: (
      <>
        <SrdAttribution />
        {t({
          pt: <p>O conteúdo de regras da 5ª Edição foi traduzido e adaptado do original em inglês pelo Ficha Forge.</p>,
          en: <p>The 5th Edition rules content was translated into Portuguese and adapted from the English original by Ficha Forge.</p>,
        })}
        <p>{t({ pt: "Compatível com a 5ª edição.", en: "Compatible with 5th edition." })}</p>
      </>
    ),
  },
  {
    id: "call-of-cthulhu",
    title: t({ pt: "Call of Cthulhu (conteúdo de fã)", en: "Call of Cthulhu (fan content)" }),
    body: (
      <>
        <ChaosiumFanNotice className="lic-quote" />
        <p>{t({
          pt: "A área de Call of Cthulhu é um projeto de fã, gratuito para todos e fora de qualquer plano pago. Ela traz só o necessário para a ficha e a mesa — atributos, perícias, Sanidade, Sorte e afins —, com textos escritos pelo Ficha Forge. Para jogar, use os livros da Chaosium.",
          en: "The Call of Cthulhu area is a fan project, free for everyone and outside any paid plan. It includes only what the character sheet and the table need — characteristics, skills, Sanity, Luck and the like — with text written by Ficha Forge. To play, use Chaosium's books.",
        })}</p>
        <p>{t({ pt: "Call of Cthulhu e Chaosium são marcas da Chaosium Inc.", en: "Call of Cthulhu and Chaosium are trademarks of Chaosium Inc." })}</p>
      </>
    ),
  },
  {
    id: "cyberpunk-red",
    title: t({ pt: "Cyberpunk RED (conteúdo de fã)", en: "Cyberpunk RED (fan content)" }),
    body: (
      <>
        <RtgHomebrewNotice className="lic-quote" />
        <p>{t({
          pt: "A área de Cyberpunk RED é conteúdo de fã, gratuita para todos e fora de qualquer plano pago, feita sob a Homebrew Content Policy da R. Talsorian Games. Ela preenche a ficha com os valores de armas, armaduras, ciberware e equipamento e traz só resumos curtos das regras, escritos pelo Ficha Forge. Os modelos de ameaça do Mestre são criações nossas; as fichas oficiais de NPCs e de Black ICE ficam no livro básico.",
          en: "The Cyberpunk RED area is fan content, free for everyone and outside any paid plan, made under R. Talsorian Games' Homebrew Content Policy. It fills in the character sheet with the values for weapons, armour, cyberware and gear and includes only short summaries of the rules, written by Ficha Forge. The Game Master's threat templates are our own creations; the official NPC and Black ICE stat blocks are in the core rulebook.",
        })}</p>
        <p>{t({
          pt: "Cyberpunk RED é marca da R. Talsorian Games; Cyberpunk é marca registrada da CD PROJEKT S.A.",
          en: "Cyberpunk RED is a trademark of R. Talsorian Games; Cyberpunk is a registered trademark of CD PROJEKT S.A.",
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
        })}</p>
        <p>{t({
          pt: "O Oráculo, quando usado com este sistema, gera texto por inteligência artificial com a chave do próprio usuário. Esse texto não é conteúdo do jogo e não é vendido.",
          en: "When used with this system, the Oracle generates text by artificial intelligence using the user's own key. That text is not game content and is not sold.",
        })}</p>
      </>
    ),
  },
  {
    id: "fantasia-epica",
    title: t({ pt: "Fantasia Épica (Open Game License)", en: "Epic Fantasy (Open Game License)" }),
    body: (
      <>
        <p>{t({
          pt: "As regras desta área são Conteúdo Open Game, usadas sob a Open Game License v1.0a. Os nomes das divindades, a Ruína e os demais textos de cenário são criação do Ficha Forge.",
          en: "The rules in this area are Open Game Content, used under the Open Game License v1.0a. The names of the deities, the Ruin and the other setting text are Ficha Forge's own creations.",
        })}</p>
        <p><Link href="/licencas/ogl">{t({ pt: "Ler a licença completa e os avisos de copyright", en: "Read the full licence and copyright notices" })}</Link></p>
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
  { href: "#srd-5e", label: t({ pt: "5ª Edição", en: "5th Edition" }) },
  { href: "#call-of-cthulhu", label: "Call of Cthulhu" },
  { href: "#cyberpunk-red", label: "Cyberpunk RED" },
  { href: "#ordem-paranormal", label: "Ordem Paranormal" },
  { href: "#fantasia-epica", label: t({ pt: "Fantasia Épica", en: "Epic Fantasy" }) },
  { href: "#lic-fontes", label: t({ pt: "Fontes", en: "Fonts" }) },
  { href: "#lic-bibliotecas", label: t({ pt: "Bibliotecas", en: "Libraries" }) },
  { href: "#lic-remocao", label: t({ pt: "Pedir remoção", en: "Request removal" }) },
];

export default async function LicencasPage() {
  const session = await auth();
  const isAuthed = !!session?.user;
  const t = await getT();
  // Sem e-mail configurado, o contato é a página do GitHub, com rótulo em português.
  const contactLabel = CONTACT.href.startsWith("mailto:") ? CONTACT.label : t({ pt: CONTACT.label, en: "the project's contact page on GitHub" });

  return (
    <>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>
      <main id="conteudo">
        <Page width="narrow">
          <PageHead
            eyebrow={t({ pt: "Licenças", en: "Licences" })}
            title={t({ pt: "De onde vem cada regra", en: "Where each rule comes from" })}
            lead={t({
              pt: "Aqui estão as atribuições do conteúdo de regras do Ficha Forge, das fontes e das bibliotecas de código aberto que usamos.",
              en: "Here are the credits for Ficha Forge's rules content, and for the fonts and open-source libraries we use.",
            })}
          />
          <nav className="lic-nav" aria-label={t({ pt: "Nesta página", en: "On this page" })}>
            {atalhos(t).map((a) => <a key={a.href} href={a.href} className="lic-nav__a">{a.label}</a>)}
          </nav>

          <section className="lic-sec" aria-labelledby="lic-conteudo">
            <h2 id="lic-conteudo" className="k-h2">{t({ pt: "Conteúdo de regras", en: "Rules content" })}</h2>
            {conteudo(t).map((c) => (
              <Panel key={c.id} className="lic-card">
                <h3 id={c.id} className="k-h3 lic-card__title">{c.title}</h3>
                {c.body}
              </Panel>
            ))}
          </section>

          <section className="lic-sec" aria-labelledby="lic-fontes">
            <h2 id="lic-fontes" className="k-h2">{t({ pt: "Fontes", en: "Fonts" })}</h2>
            <Panel className="lic-card">
              <LicenseList items={FONTES} />
              <p>
                {t({ pt: "Texto completo da licença:", en: "Full licence text:" })} <a href={OFL_URL}>SIL Open Font License 1.1</a>.
              </p>
            </Panel>
          </section>

          <section className="lic-sec" aria-labelledby="lic-bibliotecas">
            <h2 id="lic-bibliotecas" className="k-h2">{t({ pt: "Bibliotecas de código aberto", en: "Open-source libraries" })}</h2>
            <Panel className="lic-card">
              <LicenseList items={BIBLIOTECAS} />
              <p>{t({ pt: "Cada biblioteca pertence aos seus autores e segue a licença indicada.", en: "Each library belongs to its authors and is used under the licence shown." })}</p>
            </Panel>
          </section>

          <section className="lic-sec" aria-labelledby="lic-remocao">
            <h2 id="lic-remocao" className="k-h2">{t({ pt: "Pedir remoção", en: "Request removal" })}</h2>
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
              })}
            </Panel>
          </section>
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} current="/licencas" />
    </>
  );
}
