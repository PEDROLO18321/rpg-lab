import Link from "next/link";
import { LegalPage } from "@/components/ui/LegalPage";
import { CONTACT } from "@/lib/contact";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t({ pt: "Política de Privacidade · Ficha Forge", en: "Privacy Policy · Ficha Forge" }),
    description: t({
      pt: "Quais dados o Ficha Forge guarda, para quê, com quem passam e como pedir a exclusão.",
      en: "What data Ficha Forge keeps, what for, who it is shared with and how to ask for it to be deleted.",
    }),
  };
}

// Ao mudar o que o site coleta ou um fornecedor, atualize aqui e a data.
export default async function PrivacyPage() {
  const t = await getT();
  // Sem e-mail configurado, o contato é a página do GitHub, com rótulo em português.
  const contactLabel = CONTACT.href.startsWith("mailto:") ? CONTACT.label : t({ pt: CONTACT.label, en: "the project's contact page on GitHub" });
  return (
    <LegalPage
      path="/privacidade"
      title={t({ pt: "Política de Privacidade", en: "Privacy Policy" })}
      lead={t({ pt: "O que guardamos sobre você, por que guardamos e como apagar.", en: "What we keep about you, why we keep it and how to delete it." })}
      updated={t({ pt: "23 de dezembro de 2026", en: "23 December 2026" })}
      sections={[
        {
          title: t({ pt: "O que guardamos", en: "What we keep" }),
          body: t({
            pt: (
              <ul className="lic-bullets">
                <li><b>Conta:</b> nome ou apelido, e-mail e senha. A senha fica embaralhada (hash): ninguém consegue lê-la, nem nós.</li>
                <li><b>O que você cria:</b> personagens, campanhas, anotações, mapas e as imagens que você põe neles.</li>
                <li><b>Compartilhamento:</b> os links que você gera e quem entrou por eles.</li>
                <li><b>No seu navegador:</b> preferências, histórico de dados rolados e, se você quiser, a chave do Oráculo. Isso não vai para o nosso banco.</li>
              </ul>
            ),
            en: (
              <ul className="lic-bullets">
                <li><b>Account:</b> name or nickname, email address and password. The password is scrambled (hashed): nobody can read it, not even us.</li>
                <li><b>What you create:</b> characters, campaigns, notes, maps and the images you add to them.</li>
                <li><b>Sharing:</b> the links you generate and who has joined through them.</li>
                <li><b>In your browser:</b> preferences, dice roll history and, if you choose, your Oracle key. This does not go to our database.</li>
              </ul>
            ),
          }),
        },
        {
          title: t({ pt: "Para que usamos", en: "What we use it for" }),
          body: (
            <>
              <p>{t({
                pt: "Para entrar na conta, guardar o que você cria, mostrar a ficha a quem você autorizou e enviar o código que confirma o seu e-mail. A base legal é a execução do serviço que você pediu ao criar a conta.",
                en: "To sign you in, store what you create, show your character sheet to the people you have authorised and send the code that confirms your email address. The legal basis is the performance of the service you requested when you created your account.",
              })}</p>
              <p>{t({
                pt: "Não vendemos, não alugamos e não cedemos os seus dados. Não usamos anúncios nem rastreadores de terceiros.",
                en: "We do not sell, rent or hand over your data. We do not use adverts or third-party trackers.",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Quem processa os dados por nós", en: "Who processes data on our behalf" }),
          body: (
            <>
              {t({
                pt: (
                  <ul className="lic-bullets">
                    <li><b>Vercel:</b> hospeda o site e registra acessos técnicos, como o endereço IP.</li>
                    <li><b>Neon:</b> hospeda o banco de dados.</li>
                    <li><b>Google (Gmail):</b> entrega o e-mail com o código de confirmação.</li>
                    <li><b>Google (entrar com o Google):</b> se você escolher entrar assim, o Google nos envia o seu nome, e-mail e foto de perfil. Não recebemos a sua senha do Google.</li>
                  </ul>
                ),
                en: (
                  <ul className="lic-bullets">
                    <li><b>Vercel:</b> hosts the site and records technical access logs, such as your IP address.</li>
                    <li><b>Neon:</b> hosts the database.</li>
                    <li><b>Google (Gmail):</b> delivers the email with the confirmation code.</li>
                    <li><b>Google (sign in with Google):</b> if you choose to sign in this way, Google sends us your name, email address and profile picture. We do not receive your Google password.</li>
                  </ul>
                ),
              })}
              <p>{t({
                pt: "Esses serviços podem guardar dados fora do Brasil. Eles só os usam para prestar o serviço.",
                en: "These services may store data outside Brazil. They only use it to provide the service.",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Oráculo e a sua chave de IA", en: "The Oracle and your AI key" }),
          body: (
            <>
              <p>{t({
                pt: "O Oráculo usa a sua própria chave de um provedor de IA: Anthropic, OpenAI ou Google. O pedido sai do seu navegador direto para o provedor que você escolheu. A chave e a conversa não passam pelo nosso servidor e não ficam no nosso banco.",
                en: "The Oracle uses your own key from an AI provider: Anthropic, OpenAI or Google. The request goes from your browser straight to the provider you chose. The key and the conversation do not pass through our server and are not stored in our database.",
              })}</p>
              <p>{t({
                pt: "O que você escreve ali é tratado pela política do provedor. Evite colocar dados pessoais, seus ou de outras pessoas.",
                en: "What you write there is handled under the provider's policy. Avoid entering personal data, whether yours or other people's.",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Cookies", en: "Cookies" }),
          body: <p>{t({
            pt: "Usamos só os cookies necessários para manter você conectado e proteger o login.",
            en: "We only use the cookies needed to keep you signed in and to protect the sign-in process.",
          })}</p>,
        },
        {
          title: t({ pt: "Por quanto tempo", en: "How long we keep it" }),
          body: <p>{t({
            pt: "Guardamos os dados enquanto a conta existir. Quando ela é excluída, apagamos a conta, os personagens, as campanhas e os mapas. Cópias de segurança do banco somem sozinhas no prazo do fornecedor.",
            en: "We keep the data for as long as the account exists. When it is deleted, we erase the account, characters, campaigns and maps. Database backups expire on their own within the provider's retention period.",
          })}</p>,
        },
        {
          title: t({ pt: "Os seus direitos", en: "Your rights" }),
          body: (
            <>
              <p>{t({
                pt: "A Lei Geral de Proteção de Dados garante que você possa ver, corrigir, levar embora e apagar os seus dados. Cada ficha já pode ser exportada pelo próprio site.",
                en: "Brazil's General Data Protection Law (LGPD) guarantees that you can see, correct, take away and delete your data. Each character sheet can already be exported from the site itself.",
              })}</p>
              {t({
                pt: <p>Você mesmo pode trocar o nome, o e-mail e a senha, e excluir a conta, na página Minha conta (clique no seu nome no topo). Para qualquer outro pedido, fale com a gente: <a href={CONTACT.href}>{contactLabel}</a>. Respondemos em até 15 dias. Você também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).</p>,
                en: <p>You can change your name, email address and password yourself, and delete your account, on the My account page (click your name at the top). For any other request, get in touch: <a href={CONTACT.href}>{contactLabel}</a>. We reply within 15 days. You can also contact Brazil&apos;s National Data Protection Authority (ANPD).</p>,
              })}
            </>
          ),
        },
        {
          title: t({ pt: "Menores de idade", en: "Minors" }),
          body: <p>{t({
            pt: "Quem tem menos de 18 anos deve usar o Ficha Forge com a autorização de um responsável. Crianças com menos de 12 anos só podem ter conta criada pelo responsável.",
            en: "Anyone under 18 must use Ficha Forge with permission from a parent or guardian. Children under 12 may only have an account created by their parent or guardian.",
          })}</p>,
        },
        {
          title: t({ pt: "Mudanças", en: "Changes" }),
          body: t({
            pt: <p>Se esta política mudar, a data no topo muda junto. Mudanças importantes serão avisadas no site. Veja também os <Link href="/termos">Termos de Uso</Link>.</p>,
            en: <p>If this policy changes, the date at the top changes with it. Important changes will be announced on the site. See also the <Link href="/termos">Terms of Use</Link>.</p>,
          }),
        },
      ]}
    />
  );
}
