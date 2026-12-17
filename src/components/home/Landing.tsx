import { ButtonLink } from "@/components/kit";
import { Plans } from "@/components/plans/Plans";
import { LiveDemo } from "./LiveDemo";
import { SystemShelf } from "./SystemShelf";
import "./home.css";

// Landing em cinco partes: apresentação com a estante dos sistemas, recursos,
// demonstração, como começar e planos. Só para quem não entrou: com sessão, "/"
// mostra MemberHome. Server Component: estante e demonstração são ilhas de cliente. Separação por linhas e espaço, sem caixas nem ícones soltos.

const FEATURES = [
  {
    who: "Para quem joga",
    items: [
      { title: "Criação guiada", text: "Monte o personagem passo a passo ou receba uma ficha pronta no nível que escolher." },
      { title: "Ficha que calcula", text: "Mude um valor e modificadores, bônus e totais se ajustam sozinhos." },
      { title: "Rolagem na ficha", text: "Toque numa perícia e o dado rola com o bônus certo já somado." },
      { title: "Evolução pelas regras", text: "Suba de nível com as escolhas que o seu sistema prevê." },
    ],
  },
  {
    who: "Para quem mestra",
    items: [
      { title: "Campanhas", text: "NPCs, bestiário, iniciativa, pistas e anotações de sessão no mesmo lugar." },
      { title: "Fichas do grupo", text: "Veja os personagens dos jogadores ligados à sua mesa." },
      { title: "Mapa tático", text: "Monte a cena de combate num tabuleiro, direto no navegador." },
      { title: "Oráculo", text: "Gere ideias de campanha e aventuras com a sua própria chave de IA." },
    ],
  },
];

const STEPS = [
  { title: "Crie a conta", text: "É grátis e não pede cartão. Você confirma o e-mail com um código." },
  { title: "Escolha o sistema", text: "Cada um tem os seus personagens e as suas mesas, separados dos outros." },
  { title: "Monte a ficha e jogue", text: "Abra a ficha na sessão, role os dados e envie o link para o mestre." },
];

export function Landing() {
  return (
    <main id="conteudo" className="lp">
      <section className="lp-wrap lp-intro">
        <h1 className="lp-h1">Suas fichas e mesas de RPG, em um só lugar</h1>
        <div className="lp-intro__side">
          <p className="lp-lead">
            Crie personagens, role os dados e conduza campanhas em vários sistemas. O RPG Lab faz os cálculos e deixa tudo salvo.
          </p>
          <div className="k-row">
            <ButtonLink href="/register" variant="primary" size="lg">Criar conta grátis</ButtonLink>
            <ButtonLink href="#demo" variant="secondary" size="lg">Testar sem conta</ButtonLink>
          </div>
        </div>
      </section>

      <SystemShelf />

      <section id="recursos" className="lp-wrap lp-sec">
        <h2 className="lp-h2">O que você encontra aqui</h2>
        <div className="lp-feats">
          {FEATURES.map((g) => (
            <div key={g.who}>
              <h3 className="lp-feats__who">{g.who}</h3>
              <dl>
                {g.items.map((f) => (
                  <div key={f.title} className="lp-feat"><dt>{f.title}</dt><dd>{f.text}</dd></div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      <section id="demo" className="lp-wrap lp-sec">
        <header className="lp-sec__head">
          <h2 className="lp-h2">Experimente uma rolagem</h2>
          <p className="lp-lead">Escolha um personagem e toque numa perícia. Na sessão funciona do mesmo jeito.</p>
        </header>
        <LiveDemo />
      </section>

      <section id="como" className="lp-wrap lp-sec">
        <h2 className="lp-h2">Como começar</h2>
        <ol className="lp-steps">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <span className="lp-steps__n" aria-hidden>{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="planos" className="lp-wrap lp-sec">
        <header className="lp-sec__head">
          <h2 className="lp-h2">Planos</h2>
          <p className="lp-lead">É grátis ter um personagem em cada sistema, com todos os recursos. Quem quer mais leva espaços extras.</p>
        </header>
        <Plans isAuthed={false} />
      </section>

      <section className="lp-wrap lp-end">
        <h2 className="lp-h2">Leve a ficha pronta para a próxima sessão</h2>
        <ButtonLink href="/register" variant="primary" size="lg">Criar conta grátis</ButtonLink>
      </section>
    </main>
  );
}
