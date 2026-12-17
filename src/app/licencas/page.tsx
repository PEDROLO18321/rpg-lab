import type { ReactNode } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { ButtonLink, Page, PageHead, Panel } from "@/components/kit";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { CONTACT } from "@/lib/contact";
import { ChaosiumFanNotice, OrdemLicenseNotice, RtgHomebrewNotice } from "@/components/ui/FanNotices";
import "./licencas.css";

export const metadata = {
  title: "Licenças · RPG Lab",
  description: "Atribuição do conteúdo de regras, das fontes e das bibliotecas de código aberto usadas no RPG Lab.",
};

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
const CONTEUDO: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "srd-5e",
    title: "5ª Edição (SRD 5.1)",
    body: (
      <>
        <SrdAttribution />
        <p>O conteúdo de regras da 5ª Edição foi traduzido e adaptado do original em inglês pelo RPG Lab.</p>
        <p>Compatível com a 5ª edição.</p>
      </>
    ),
  },
  {
    id: "call-of-cthulhu",
    title: "Call of Cthulhu (conteúdo de fã)",
    body: (
      <>
        <ChaosiumFanNotice className="lic-quote" />
        <p>
          A área de Call of Cthulhu é um projeto de fã, gratuito para todos e fora de qualquer plano pago. Ela
          traz só o necessário para a ficha e a mesa — atributos, perícias, Sanidade, Sorte e afins —, com
          textos escritos pelo RPG Lab. Para jogar, use os livros da Chaosium.
        </p>
        <p>Call of Cthulhu e Chaosium são marcas da Chaosium Inc.</p>
      </>
    ),
  },
  {
    id: "cyberpunk-red",
    title: "Cyberpunk RED (conteúdo de fã)",
    body: (
      <>
        <RtgHomebrewNotice className="lic-quote" />
        <p>
          A área de Cyberpunk RED é conteúdo de fã, gratuita para todos e fora de qualquer plano pago, feita sob a
          Homebrew Content Policy da R. Talsorian Games. Ela preenche a ficha com os valores de armas, armaduras,
          ciberware e equipamento e traz só resumos curtos das regras, escritos pelo RPG Lab. Os modelos de
          ameaça do Mestre são criações nossas; as fichas oficiais de NPCs e de Black ICE ficam no livro básico.
        </p>
        <p>Cyberpunk RED é marca da R. Talsorian Games; Cyberpunk é marca registrada da CD PROJEKT S.A.</p>
      </>
    ),
  },
  {
    id: "ordem-paranormal",
    title: "Ordem Paranormal",
    body: (
      <>
        <OrdemLicenseNotice className="lic-quote" />
        <p>
          A área de Ordem Paranormal usa as regras do jogo sob a Licença da Comunidade de Ordem Paranormal, sem
          reproduzir textos nem imagens dos livros e sem personagens, lugares ou eventos do cânone. Não é um
          produto oficial nem tem parceria, aprovação ou endosso do licenciante.
        </p>
        <p>
          O Oráculo, quando usado com este sistema, gera texto por inteligência artificial com a chave do próprio
          usuário. Esse texto não é conteúdo do jogo e não é vendido.
        </p>
      </>
    ),
  },
  {
    id: "fantasia-epica",
    title: "Fantasia Épica (Open Game License)",
    body: (
      <>
        <p>
          As regras desta área são Conteúdo Open Game, usadas sob a Open Game License v1.0a. Os nomes das
          divindades, a Ruína e os demais textos de cenário são criação do RPG Lab.
        </p>
        <p><Link href="/licencas/ogl">Ler a licença completa e os avisos de copyright</Link></p>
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
  { name: "React Three Fiber e Drei", license: "MIT" },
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

const ATALHOS = [
  { href: "#srd-5e", label: "5ª Edição" },
  { href: "#call-of-cthulhu", label: "Call of Cthulhu" },
  { href: "#cyberpunk-red", label: "Cyberpunk RED" },
  { href: "#ordem-paranormal", label: "Ordem Paranormal" },
  { href: "#fantasia-epica", label: "Fantasia Épica" },
  { href: "#lic-fontes", label: "Fontes" },
  { href: "#lic-bibliotecas", label: "Bibliotecas" },
  { href: "#lic-remocao", label: "Pedir remoção" },
];

export default async function LicencasPage() {
  const session = await auth();
  const isAuthed = !!session?.user;

  return (
    <>
      <PublicBar>
        <ButtonLink href={isAuthed ? "/dashboard" : "/login"} variant="secondary" size="sm">{isAuthed ? "Abrir o Salão" : "Entrar"}</ButtonLink>
      </PublicBar>
      <main id="conteudo">
        <Page width="narrow">
          <PageHead
            eyebrow="Licenças"
            title="De onde vem cada regra"
            lead="Aqui estão as atribuições do conteúdo de regras do RPG Lab, das fontes e das bibliotecas de código aberto que usamos."
          />
          <nav className="lic-nav" aria-label="Nesta página">
            {ATALHOS.map((a) => <a key={a.href} href={a.href} className="lic-nav__a">{a.label}</a>)}
          </nav>

          <section className="lic-sec" aria-labelledby="lic-conteudo">
            <h2 id="lic-conteudo" className="k-h2">Conteúdo de regras</h2>
            {CONTEUDO.map((c) => (
              <Panel key={c.id} className="lic-card">
                <h3 id={c.id} className="k-h3 lic-card__title">{c.title}</h3>
                {c.body}
              </Panel>
            ))}
          </section>

          <section className="lic-sec" aria-labelledby="lic-fontes">
            <h2 id="lic-fontes" className="k-h2">Fontes</h2>
            <Panel className="lic-card">
              <LicenseList items={FONTES} />
              <p>
                Texto completo da licença: <a href={OFL_URL}>SIL Open Font License 1.1</a>.
              </p>
            </Panel>
          </section>

          <section className="lic-sec" aria-labelledby="lic-bibliotecas">
            <h2 id="lic-bibliotecas" className="k-h2">Bibliotecas de código aberto</h2>
            <Panel className="lic-card">
              <LicenseList items={BIBLIOTECAS} />
              <p>Cada biblioteca pertence aos seus autores e segue a licença indicada.</p>
            </Panel>
          </section>

          <section className="lic-sec" aria-labelledby="lic-remocao">
            <h2 id="lic-remocao" className="k-h2">Pedir remoção</h2>
            <Panel className="lic-card">
              <p>
                Você é titular de direitos e encontrou algo que não deveria estar aqui? Fale com a gente:{" "}
                <a href={CONTACT.href}>{CONTACT.label}</a>. Diga qual é a obra e em que página ela aparece; o
                conteúdo sai do ar enquanto avaliamos.
              </p>
            </Panel>
          </section>
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} />
    </>
  );
}
