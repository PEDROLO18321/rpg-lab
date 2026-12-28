import Link from "next/link";
import { LegalPage } from "@/components/ui/LegalPage";
import { CONTACT } from "@/lib/contact";

export const metadata = {
  title: "Termos de Uso · Ficha Forge",
  description: "As regras para usar o Ficha Forge: conta, conteúdo, planos e limites.",
};

export default function TermsPage() {
  return (
    <LegalPage
      path="/termos"
      title="Termos de Uso"
      lead="As regras da casa, em linguagem direta. Ao criar uma conta, você concorda com elas."
      updated="17 de dezembro de 2026"
      sections={[
        {
          title: "O que é o Ficha Forge",
          body: <p>Um site para criar fichas de personagem e conduzir mesas de RPG. Ele ajuda nas contas e na organização, mas não substitui os livros dos jogos.</p>,
        },
        {
          title: "A sua conta",
          body: <p>Use um e-mail seu, guarde bem a senha e avise se notar algum acesso estranho. Menores de 18 anos precisam da autorização de um responsável.</p>,
        },
        {
          title: "O que você cria é seu",
          body: (
            <>
              <p>Personagens, histórias, mapas e imagens continuam sendo seus. Você só nos autoriza a guardá-los e a mostrá-los para você e para quem receber um link seu.</p>
              <p>Não publique conteúdo ilegal, que ofenda ou exponha pessoas, ou que copie obra de terceiros sem permissão. Podemos remover esse conteúdo e, se repetir, encerrar a conta.</p>
            </>
          ),
        },
        {
          title: "Conteúdo dos sistemas de jogo",
          body: (
            <>
              <p>Cada sistema segue uma licença própria, explicada em <Link href="/licencas">Licenças e atribuições</Link>. Não copie o conteúdo do site para vender nem para montar outro catálogo fora do que cada licença permite.</p>
              <p>As áreas de Call of Cthulhu e Cyberpunk RED são conteúdo de fã. Elas são gratuitas para todos, e nenhum plano pago vende acesso a elas.</p>
            </>
          ),
        },
        {
          title: "Oráculo",
          body: <p>As respostas do Oráculo são geradas por inteligência artificial, com a sua chave e por sua conta. Elas podem trazer erros. Revise antes de usar na mesa e siga as regras do provedor da chave.</p>,
        },
        {
          title: "Planos",
          body: (
            <>
              <p>O plano gratuito dá um personagem em cada sistema. Os planos pagos vendem espaços extras para personagens, não o conteúdo dos jogos. As assinaturas ainda não abriram. Quando abrirem, preço, renovação, cancelamento e direito de arrependimento de 7 dias aparecerão antes da compra.</p>
              <p>Se você deixar de assinar, nada do que criou será apagado.</p>
            </>
          ),
        },
        {
          title: "Disponibilidade",
          body: <p>Trabalhamos para o site ficar no ar e para os dados não se perderem, mas falhas acontecem. Exporte as fichas importantes de vez em quando. Nada aqui afasta os direitos que a lei garante ao consumidor.</p>,
        },
        {
          title: "Pedido de remoção",
          body: <p>Você é titular de um direito e encontrou aqui algo que não deveria estar? Escreva para <a href={CONTACT.href}>{CONTACT.label}</a> dizendo qual é a obra e em que página ela aparece. Tiramos do ar enquanto avaliamos.</p>,
        },
        {
          title: "Encerramento, mudanças e lei",
          body: <p>Você pode pedir o encerramento da conta quando quiser. Se os termos mudarem, avisaremos no site antes de a mudança valer. Estes termos seguem as leis do Brasil.</p>,
        },
      ]}
    />
  );
}
