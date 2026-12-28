import Link from "next/link";
import { LegalPage } from "@/components/ui/LegalPage";
import { CONTACT } from "@/lib/contact";

export const metadata = {
  title: "Política de Privacidade · Ficha Forge",
  description: "Quais dados o Ficha Forge guarda, para quê, com quem passam e como pedir a exclusão.",
};

// Ao mudar o que o site coleta ou um fornecedor, atualize aqui e a data.
export default function PrivacyPage() {
  return (
    <LegalPage
      path="/privacidade"
      title="Política de Privacidade"
      lead="O que guardamos sobre você, por que guardamos e como apagar."
      updated="23 de dezembro de 2026"
      sections={[
        {
          title: "O que guardamos",
          body: (
            <ul className="lic-bullets">
              <li><b>Conta:</b> nome ou apelido, e-mail e senha. A senha fica embaralhada (hash): ninguém consegue lê-la, nem nós.</li>
              <li><b>O que você cria:</b> personagens, campanhas, anotações, mapas e as imagens que você põe neles.</li>
              <li><b>Compartilhamento:</b> os links que você gera e quem entrou por eles.</li>
              <li><b>No seu navegador:</b> preferências, histórico de dados rolados e, se você quiser, a chave do Oráculo. Isso não vai para o nosso banco.</li>
            </ul>
          ),
        },
        {
          title: "Para que usamos",
          body: (
            <>
              <p>Para entrar na conta, guardar o que você cria, mostrar a ficha a quem você autorizou e enviar o código que confirma o seu e-mail. A base legal é a execução do serviço que você pediu ao criar a conta.</p>
              <p>Não vendemos, não alugamos e não cedemos os seus dados. Não usamos anúncios nem rastreadores de terceiros.</p>
            </>
          ),
        },
        {
          title: "Quem processa os dados por nós",
          body: (
            <>
              <ul className="lic-bullets">
                <li><b>Vercel:</b> hospeda o site e registra acessos técnicos, como o endereço IP.</li>
                <li><b>Neon:</b> hospeda o banco de dados.</li>
                <li><b>Google (Gmail):</b> entrega o e-mail com o código de confirmação.</li>
                <li><b>Google (entrar com o Google):</b> se você escolher entrar assim, o Google nos envia o seu nome, e-mail e foto de perfil. Não recebemos a sua senha do Google.</li>
              </ul>
              <p>Esses serviços podem guardar dados fora do Brasil. Eles só os usam para prestar o serviço.</p>
            </>
          ),
        },
        {
          title: "Oráculo e a sua chave de IA",
          body: (
            <>
              <p>O Oráculo usa a sua própria chave de um provedor de IA: Anthropic, OpenAI ou Google. O pedido sai do seu navegador direto para o provedor que você escolheu. A chave e a conversa não passam pelo nosso servidor e não ficam no nosso banco.</p>
              <p>O que você escreve ali é tratado pela política do provedor. Evite colocar dados pessoais, seus ou de outras pessoas.</p>
            </>
          ),
        },
        {
          title: "Cookies",
          body: <p>Usamos só os cookies necessários para manter você conectado e proteger o login.</p>,
        },
        {
          title: "Por quanto tempo",
          body: <p>Guardamos os dados enquanto a conta existir. Quando ela é excluída, apagamos a conta, os personagens, as campanhas e os mapas. Cópias de segurança do banco somem sozinhas no prazo do fornecedor.</p>,
        },
        {
          title: "Os seus direitos",
          body: (
            <>
              <p>A Lei Geral de Proteção de Dados garante que você possa ver, corrigir, levar embora e apagar os seus dados. Cada ficha já pode ser exportada pelo próprio site.</p>
              <p>Você mesmo pode trocar o nome, o e-mail e a senha, e excluir a conta, na página Minha conta (clique no seu nome no topo). Para qualquer outro pedido, fale com a gente: <a href={CONTACT.href}>{CONTACT.label}</a>. Respondemos em até 15 dias. Você também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).</p>
            </>
          ),
        },
        {
          title: "Menores de idade",
          body: <p>Quem tem menos de 18 anos deve usar o Ficha Forge com a autorização de um responsável. Crianças com menos de 12 anos só podem ter conta criada pelo responsável.</p>,
        },
        {
          title: "Mudanças",
          body: <p>Se esta política mudar, a data no topo muda junto. Mudanças importantes serão avisadas no site. Veja também os <Link href="/termos">Termos de Uso</Link>.</p>,
        },
      ]}
    />
  );
}
