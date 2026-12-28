import Link from "next/link";
import { LegalPage } from "@/components/ui/LegalPage";
import { CONTACT } from "@/lib/contact";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t({ pt: "Política de Privacidade · Ficha Forge", en: "Privacy Policy · Ficha Forge", es: "Política de privacidad · Ficha Forge", zh: "隐私政策 · Ficha Forge" }),
    description: t({
      pt: "Quais dados o Ficha Forge guarda, para quê, com quem passam e como pedir a exclusão.",
      en: "What data Ficha Forge keeps, what for, who it is shared with and how to ask for it to be deleted.",
      es: "Qué datos guarda Ficha Forge, para qué, con quién se comparten y cómo pedir su eliminación.",
      zh: "Ficha Forge 保存哪些数据、用于什么目的、与谁共享，以及如何申请删除。",
    }),
  };
}

// Ao mudar o que o site coleta ou um fornecedor, atualize aqui e a data.
export default async function PrivacyPage() {
  const t = await getT();
  // Sem e-mail configurado, o contato é a página do GitHub, com rótulo em português.
  const contactLabel = CONTACT.href.startsWith("mailto:") ? CONTACT.label : t({ pt: CONTACT.label, en: "the project's contact page on GitHub", es: "la página de contacto del proyecto en GitHub", zh: "本项目在 GitHub 上的联系页面" });
  return (
    <LegalPage
      path="/privacidade"
      title={t({ pt: "Política de Privacidade", en: "Privacy Policy", es: "Política de privacidad", zh: "隐私政策" })}
      lead={t({ pt: "O que guardamos sobre você, por que guardamos e como apagar.", en: "What we keep about you, why we keep it and how to delete it.", es: "Qué guardamos sobre ti, por qué lo guardamos y cómo borrarlo.", zh: "我们保存了你的哪些信息、为什么保存，以及如何删除。" })}
      updated={t({ pt: "23 de dezembro de 2026", en: "23 December 2026", es: "23 de diciembre de 2026", zh: "2026年12月23日" })}
      sections={[
        {
          title: t({ pt: "O que guardamos", en: "What we keep", es: "Qué guardamos", zh: "我们保存什么" }),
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
            es: (
              <ul className="lic-bullets">
                <li><b>Cuenta:</b> nombre o apodo, correo electrónico y contraseña. La contraseña queda cifrada (hash): nadie puede leerla, ni siquiera nosotros.</li>
                <li><b>Lo que creas:</b> personajes, campañas, notas, mapas y las imágenes que les agregas.</li>
                <li><b>Compartir:</b> los enlaces que generas y quién entró a través de ellos.</li>
                <li><b>En tu navegador:</b> preferencias, historial de tiradas de dados y, si quieres, la clave del Oráculo. Esto no va a nuestra base de datos.</li>
              </ul>
            ),
            zh: (
              <ul className="lic-bullets">
                <li><b>账号：</b>姓名或昵称、电子邮箱和密码。密码经过加密处理（哈希）：任何人都无法读取，包括我们。</li>
                <li><b>你创作的内容：</b>角色、战役、笔记、地图以及你放入其中的图片。</li>
                <li><b>分享：</b>你生成的链接，以及通过这些链接加入的人。</li>
                <li><b>在你的浏览器中：</b>偏好设置、掷骰记录，以及（如果你愿意）神谕的密钥。这些不会进入我们的数据库。</li>
              </ul>
            ),
          }),
        },
        {
          title: t({ pt: "Para que usamos", en: "What we use it for", es: "Para qué lo usamos", zh: "我们用来做什么" }),
          body: (
            <>
              <p>{t({
                pt: "Para entrar na conta, guardar o que você cria, mostrar a ficha a quem você autorizou e enviar o código que confirma o seu e-mail. A base legal é a execução do serviço que você pediu ao criar a conta.",
                en: "To sign you in, store what you create, show your character sheet to the people you have authorised and send the code that confirms your email address. The legal basis is the performance of the service you requested when you created your account.",
                es: "Para iniciar sesión en tu cuenta, guardar lo que creas, mostrar tu ficha a quien autorizaste y enviar el código que confirma tu correo electrónico. La base legal es la ejecución del servicio que pediste al crear la cuenta.",
                zh: "用于登录账号、保存你创作的内容、向你授权的人展示你的角色卡，以及发送确认你电子邮箱的验证码。法律依据是履行你在创建账号时所请求的服务。",
              })}</p>
              <p>{t({
                pt: "Não vendemos, não alugamos e não cedemos os seus dados. Não usamos anúncios nem rastreadores de terceiros.",
                en: "We do not sell, rent or hand over your data. We do not use adverts or third-party trackers.",
                es: "No vendemos, no alquilamos ni cedemos tus datos. No usamos anuncios ni rastreadores de terceros.",
                zh: "我们不出售、不出租、也不转让你的数据。我们不使用广告，也不使用第三方追踪器。",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Quem processa os dados por nós", en: "Who processes data on our behalf", es: "Quién procesa los datos por nosotros", zh: "谁代表我们处理数据" }),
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
                es: (
                  <ul className="lic-bullets">
                    <li><b>Vercel:</b> aloja el sitio y registra accesos técnicos, como la dirección IP.</li>
                    <li><b>Neon:</b> aloja la base de datos.</li>
                    <li><b>Google (Gmail):</b> entrega el correo con el código de confirmación.</li>
                    <li><b>Google (iniciar sesión con Google):</b> si eliges iniciar sesión así, Google nos envía tu nombre, correo electrónico y foto de perfil. No recibimos tu contraseña de Google.</li>
                  </ul>
                ),
                zh: (
                  <ul className="lic-bullets">
                    <li><b>Vercel：</b>托管网站，并记录技术访问日志，例如 IP 地址。</li>
                    <li><b>Neon：</b>托管数据库。</li>
                    <li><b>Google（Gmail）：</b>发送含有验证码的电子邮件。</li>
                    <li><b>Google（使用 Google 登录）：</b>如果你选择以这种方式登录，Google 会向我们发送你的姓名、电子邮箱和头像。我们不会收到你的 Google 密码。</li>
                  </ul>
                ),
              })}
              <p>{t({
                pt: "Esses serviços podem guardar dados fora do Brasil. Eles só os usam para prestar o serviço.",
                en: "These services may store data outside Brazil. They only use it to provide the service.",
                es: "Estos servicios pueden guardar datos fuera de Brasil. Solo los usan para prestar el servicio.",
                zh: "这些服务可能在巴西境外保存数据。它们仅将数据用于提供服务。",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Oráculo e a sua chave de IA", en: "The Oracle and your AI key", es: "El Oráculo y tu clave de IA", zh: "神谕与你的 AI 密钥" }),
          body: (
            <>
              <p>{t({
                pt: "O Oráculo usa a sua própria chave de um provedor de IA: Anthropic, OpenAI ou Google. O pedido sai do seu navegador direto para o provedor que você escolheu. A chave e a conversa não passam pelo nosso servidor e não ficam no nosso banco.",
                en: "The Oracle uses your own key from an AI provider: Anthropic, OpenAI or Google. The request goes from your browser straight to the provider you chose. The key and the conversation do not pass through our server and are not stored in our database.",
                es: "El Oráculo usa tu propia clave de un proveedor de IA: Anthropic, OpenAI o Google. La solicitud sale de tu navegador directo al proveedor que elegiste. La clave y la conversación no pasan por nuestro servidor ni se quedan en nuestra base de datos.",
                zh: "神谕使用你自己在 AI 提供商（Anthropic、OpenAI 或 Google）处获得的密钥。请求从你的浏览器直接发送到你选择的提供商。密钥和对话不经过我们的服务器，也不会保存在我们的数据库中。",
              })}</p>
              <p>{t({
                pt: "O que você escreve ali é tratado pela política do provedor. Evite colocar dados pessoais, seus ou de outras pessoas.",
                en: "What you write there is handled under the provider's policy. Avoid entering personal data, whether yours or other people's.",
                es: "Lo que escribes ahí se trata según la política del proveedor. Evita poner datos personales, tuyos o de otras personas.",
                zh: "你在那里输入的内容按提供商的政策处理。请避免输入个人数据，无论是你自己的还是他人的。",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Cookies", en: "Cookies", es: "Cookies", zh: "Cookie" }),
          body: <p>{t({
            pt: "Usamos só os cookies necessários para manter você conectado e proteger o login.",
            en: "We only use the cookies needed to keep you signed in and to protect the sign-in process.",
            es: "Solo usamos las cookies necesarias para mantener tu sesión iniciada y proteger el inicio de sesión.",
            zh: "我们只使用保持你登录状态和保护登录过程所必需的 Cookie。",
          })}</p>,
        },
        {
          title: t({ pt: "Por quanto tempo", en: "How long we keep it", es: "Por cuánto tiempo", zh: "保存多久" }),
          body: <p>{t({
            pt: "Guardamos os dados enquanto a conta existir. Quando ela é excluída, apagamos a conta, os personagens, as campanhas e os mapas. Cópias de segurança do banco somem sozinhas no prazo do fornecedor.",
            en: "We keep the data for as long as the account exists. When it is deleted, we erase the account, characters, campaigns and maps. Database backups expire on their own within the provider's retention period.",
            es: "Guardamos los datos mientras exista la cuenta. Cuando se elimina, borramos la cuenta, los personajes, las campañas y los mapas. Las copias de seguridad de la base de datos desaparecen solas en el plazo del proveedor.",
            zh: "只要账号存在，我们就会保存数据。账号被删除时，我们会删除账号、角色、战役和地图。数据库的备份会在提供商规定的期限内自动清除。",
          })}</p>,
        },
        {
          title: t({ pt: "Os seus direitos", en: "Your rights", es: "Tus derechos", zh: "你的权利" }),
          body: (
            <>
              <p>{t({
                pt: "A Lei Geral de Proteção de Dados garante que você possa ver, corrigir, levar embora e apagar os seus dados. Cada ficha já pode ser exportada pelo próprio site.",
                en: "Brazil's General Data Protection Law (LGPD) guarantees that you can see, correct, take away and delete your data. Each character sheet can already be exported from the site itself.",
                es: "La ley brasileña de protección de datos (LGPD) garantiza que puedas ver, corregir, llevarte y borrar tus datos. Cada ficha ya se puede exportar desde el propio sitio.",
                zh: "巴西《通用数据保护法》（LGPD）保障你可以查看、更正、带走和删除你的数据。每张角色卡都已经可以直接在本站导出。",
              })}</p>
              {t({
                pt: <p>Você mesmo pode trocar o nome, o e-mail e a senha, e excluir a conta, na página Minha conta (clique no seu nome no topo). Para qualquer outro pedido, fale com a gente: <a href={CONTACT.href}>{contactLabel}</a>. Respondemos em até 15 dias. Você também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).</p>,
                en: <p>You can change your name, email address and password yourself, and delete your account, on the My account page (click your name at the top). For any other request, get in touch: <a href={CONTACT.href}>{contactLabel}</a>. We reply within 15 days. You can also contact Brazil&apos;s National Data Protection Authority (ANPD).</p>,
                es: <p>Tú mismo puedes cambiar el nombre, el correo electrónico y la contraseña, y eliminar la cuenta, en la página Mi cuenta (haz clic en tu nombre arriba). Para cualquier otra solicitud, escríbenos: <a href={CONTACT.href}>{contactLabel}</a>. Respondemos en un plazo de 15 días. También puedes acudir a la Autoridad Nacional de Protección de Datos de Brasil (ANPD).</p>,
                zh: <p>你可以在“我的账号”页面（点击顶部你的名字）自行修改姓名、电子邮箱和密码，也可以删除账号。如有其他请求，请联系我们：<a href={CONTACT.href}>{contactLabel}</a>。我们会在15天内答复。你也可以向巴西国家数据保护局（ANPD）求助。</p>,
              })}
            </>
          ),
        },
        {
          title: t({ pt: "Menores de idade", en: "Minors", es: "Menores de edad", zh: "未成年人" }),
          body: <p>{t({
            pt: "Quem tem menos de 18 anos deve usar o Ficha Forge com a autorização de um responsável. Crianças com menos de 12 anos só podem ter conta criada pelo responsável.",
            en: "Anyone under 18 must use Ficha Forge with permission from a parent or guardian. Children under 12 may only have an account created by their parent or guardian.",
            es: "Quien tenga menos de 18 años debe usar Ficha Forge con la autorización de un padre, madre o tutor. Los niños menores de 12 años solo pueden tener una cuenta creada por su padre, madre o tutor.",
            zh: "未满18岁者应在父母或监护人的许可下使用 Ficha Forge。未满12岁的儿童只能由其父母或监护人为其创建账号。",
          })}</p>,
        },
        {
          title: t({ pt: "Mudanças", en: "Changes", es: "Cambios", zh: "变更" }),
          body: t({
            pt: <p>Se esta política mudar, a data no topo muda junto. Mudanças importantes serão avisadas no site. Veja também os <Link href="/termos">Termos de Uso</Link>.</p>,
            en: <p>If this policy changes, the date at the top changes with it. Important changes will be announced on the site. See also the <Link href="/termos">Terms of Use</Link>.</p>,
            es: <p>Si esta política cambia, la fecha de arriba cambia también. Los cambios importantes se avisarán en el sitio. Consulta también los <Link href="/termos">Términos de uso</Link>.</p>,
            zh: <p>如果本政策发生变更，顶部的日期也会随之更新。重要变更会在网站上通知。另请参阅<Link href="/termos">使用条款</Link>。</p>,
          }),
        },
      ]}
    />
  );
}
