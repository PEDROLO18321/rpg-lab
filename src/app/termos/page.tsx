import Link from "next/link";
import { LegalPage } from "@/components/ui/LegalPage";
import { CONTACT } from "@/lib/contact";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t({ pt: "Termos de Uso · Ficha Forge", en: "Terms of Use · Ficha Forge", es: "Términos de uso · Ficha Forge", zh: "使用条款 · Ficha Forge" }),
    description: t({
      pt: "As regras para usar o Ficha Forge: conta, conteúdo, planos e limites.",
      en: "The rules for using Ficha Forge: your account, content, plans and limits.",
      es: "Las reglas para usar Ficha Forge: cuenta, contenido, planes y límites.",
      zh: "使用 Ficha Forge 的规则：账号、内容、套餐与限制。",
    }),
  };
}

export default async function TermsPage() {
  const t = await getT();
  // Sem e-mail configurado, o contato é a página do GitHub, com rótulo em português.
  const contactLabel = CONTACT.href.startsWith("mailto:") ? CONTACT.label : t({ pt: CONTACT.label, en: "the project's contact page on GitHub", es: "la página de contacto del proyecto en GitHub", zh: "本项目在 GitHub 上的联系页面" });
  return (
    <LegalPage
      path="/termos"
      title={t({ pt: "Termos de Uso", en: "Terms of Use", es: "Términos de uso", zh: "使用条款" })}
      lead={t({
        pt: "As regras da casa, em linguagem direta. Ao criar uma conta, você concorda com elas.",
        en: "The house rules, in plain language. By creating an account, you agree to them.",
        es: "Las reglas de la casa, en lenguaje directo. Al crear una cuenta, aceptas estas reglas.",
        zh: "本站规则，用直白的语言写成。创建账号即表示你同意这些规则。",
      })}
      updated={t({ pt: "28 de dezembro de 2026", en: "28 December 2026", es: "28 de diciembre de 2026", zh: "2026年12月28日" })}
      sections={[
        {
          title: t({ pt: "O que é o Ficha Forge", en: "What Ficha Forge is", es: "Qué es Ficha Forge", zh: "Ficha Forge 是什么" }),
          body: <p>{t({
            pt: "Um site para criar fichas de personagem e conduzir mesas de RPG. Ele ajuda nas contas e na organização, mas não substitui os livros dos jogos.",
            en: "A website for creating character sheets and running tabletop RPG games. It helps with the maths and the organisation, but it does not replace the games' rulebooks.",
            es: "Un sitio para crear fichas de personaje y dirigir partidas de rol. Ayuda con las cuentas y la organización, pero no reemplaza los libros de los juegos.",
            zh: "一个用来创建角色卡和主持桌面角色扮演游戏的网站。它帮你计算和整理，但不能取代各游戏的规则书。",
          })}</p>,
        },
        {
          title: t({ pt: "A sua conta", en: "Your account", es: "Tu cuenta", zh: "你的账号" }),
          body: <p>{t({
            pt: "Use um e-mail seu, guarde bem a senha e avise se notar algum acesso estranho. Menores de 18 anos precisam da autorização de um responsável.",
            en: "Use an email address of your own, keep your password safe and let us know if you notice any suspicious access. Anyone under 18 needs permission from a parent or guardian.",
            es: "Usa un correo electrónico propio, guarda bien tu contraseña y avísanos si notas algún acceso extraño. Los menores de 18 años necesitan la autorización de un padre, madre o tutor.",
            zh: "请使用你本人的电子邮箱，妥善保管密码；如发现可疑登录，请告诉我们。未满18岁者须获得父母或监护人的许可。",
          })}</p>,
        },
        {
          title: t({ pt: "O que você cria é seu", en: "What you create is yours", es: "Lo que creas es tuyo", zh: "你创作的内容归你所有" }),
          body: (
            <>
              <p>{t({
                pt: "Personagens, histórias, mapas e imagens continuam sendo seus. Você só nos autoriza a guardá-los e a mostrá-los para você e para quem receber um link seu.",
                en: "Characters, stories, maps and images remain yours. You only authorise us to store them and to show them to you and to anyone who receives a link from you.",
                es: "Los personajes, historias, mapas e imágenes siguen siendo tuyos. Solo nos autorizas a guardarlos y a mostrarlos a ti y a quien reciba un enlace tuyo.",
                zh: "角色、故事、地图和图片仍然归你所有。你只是授权我们保存它们，并向你本人以及收到你所分享链接的人展示。",
              })}</p>
              <p>{t({
                pt: "Não publique conteúdo ilegal, que ofenda ou exponha pessoas, ou que copie obra de terceiros sem permissão. Podemos remover esse conteúdo e, se repetir, encerrar a conta.",
                en: "Do not publish content that is illegal, that offends or exposes people, or that copies someone else's work without permission. We may remove such content and, if it happens again, close the account.",
                es: "No publiques contenido ilegal, que ofenda o exponga a personas, o que copie obras de terceros sin permiso. Podemos eliminar ese contenido y, si se repite, cerrar la cuenta.",
                zh: "请勿发布违法、冒犯或暴露他人的内容，或未经许可复制他人作品的内容。我们可能会删除此类内容；如再次发生，可能会关闭账号。",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Conteúdo dos sistemas de jogo", en: "Game system content", es: "Contenido de los sistemas de juego", zh: "游戏系统的内容" }),
          body: (
            <>
              {t({
                pt: <p>Cada sistema segue uma licença própria, explicada em <Link href="/licencas">Licenças e atribuições</Link>. Não copie o conteúdo do site para vender nem para montar outro catálogo fora do que cada licença permite.</p>,
                en: <p>Each system follows its own licence, explained in <Link href="/licencas">Licences and credits</Link>. Do not copy the site&apos;s content to sell it or to build another catalogue beyond what each licence allows.</p>,
                es: <p>Cada sistema sigue su propia licencia, explicada en <Link href="/licencas">Licencias y créditos</Link>. No copies el contenido del sitio para venderlo ni para armar otro catálogo más allá de lo que cada licencia permite.</p>,
                zh: <p>每个系统都遵循各自的许可，详见<Link href="/licencas">许可与致谢</Link>。请勿复制本站内容用于出售，也不得超出各许可允许的范围另建目录。</p>,
              })}
              <p>{t({
                pt: "As áreas de Call of Cthulhu e Cyberpunk RED são conteúdo de fã. Elas são gratuitas para todos, e nenhum plano pago vende acesso a elas.",
                en: "The Call of Cthulhu and Cyberpunk RED areas are fan content. They are free for everyone, and no paid plan sells access to them.",
                es: "Las áreas de Call of Cthulhu y Cyberpunk RED son contenido de fans. Son gratuitas para todos, y ningún plan de pago vende acceso a ellas.",
                zh: "克苏鲁的呼唤（Call of Cthulhu）和赛博朋克 RED（Cyberpunk RED）专区属于同人内容。它们对所有人免费，任何付费套餐都不出售其访问权。",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Oráculo", en: "Oracle", es: "Oráculo", zh: "神谕" }),
          body: <p>{t({
            pt: "As respostas do Oráculo são geradas por inteligência artificial, com a sua chave e por sua conta. Elas podem trazer erros. Revise antes de usar na mesa e siga as regras do provedor da chave.",
            en: "The Oracle's answers are generated by artificial intelligence, using your own key and at your own expense. They may contain mistakes. Check them before using them at the table and follow the rules of the key's provider.",
            es: "Las respuestas del Oráculo las genera la inteligencia artificial, con tu propia clave y por tu cuenta. Pueden contener errores. Revísalas antes de usarlas en la mesa y sigue las reglas del proveedor de la clave.",
            zh: "神谕的回答由人工智能生成，使用你自己的密钥，费用由你自行承担。回答可能有错误。在游戏桌上使用前请先核对，并遵守密钥提供商的规定。",
          })}</p>,
        },
        {
          title: t({ pt: "Planos", en: "Plans", es: "Planes", zh: "套餐" }),
          body: (
            <>
              <p>{t({
                pt: "Cada conta tem um personagem grátis em cada sistema. Os pacotes pagos vendem espaços extras para personagens, não o conteúdo dos jogos, e valem em 5ª Edição (SRD), Fantasia Épica e Ordem Paranormal. Call of Cthulhu e Cyberpunk RED ficam sempre grátis, com um personagem por conta. O pagamento é único e o espaço não expira. Você pode desistir em até 7 dias da compra e recebe o valor inteiro de volta. A compra ainda não abriu.",
                en: "Every account has one free character in each system. Paid packs sell extra character slots, not the games' content, and apply to 5th Edition (SRD), Epic Fantasy and Ordem Paranormal. Call of Cthulhu and Cyberpunk RED always stay free, with one character per account. Payment is one-off and slots do not expire. You may withdraw within 7 days of purchase and get the full amount back. Purchases are not open yet.",
                es: "Cada cuenta tiene un personaje gratis en cada sistema. Los paquetes de pago venden espacios extra para personajes, no el contenido de los juegos, y valen en 5.ª Edición (SRD), Fantasía Épica y Ordem Paranormal. Call of Cthulhu y Cyberpunk RED siempre son gratis, con un personaje por cuenta. El pago es único y el espacio no vence. Puedes desistir hasta 7 días después de la compra y recibes el importe completo. La compra todavía no está abierta.",
                zh: "每个账户在每个系统中可免费拥有一个角色。付费套餐出售的是额外的角色位，而不是游戏内容，适用于第五版（SRD）、史诗奇幻和 Ordem Paranormal。克苏鲁的呼唤和赛博朋克 RED 始终免费，每个账户一个角色。一次性付款，角色位不会过期。购买后 7 天内可撤销并获得全额退款。购买功能尚未开放。",
              })}</p>
              <p>{t({
                pt: "Se um limite mudar, nada do que você já criou será apagado.",
                en: "If a limit changes, nothing you have already created will be deleted.",
                es: "Si un límite cambia, no se borrará nada de lo que ya hayas creado.",
                zh: "如果上限发生变化，你已创建的任何内容都不会被删除。",
              })}</p>
            </>
          ),
        },
        {
          title: t({ pt: "Disponibilidade", en: "Availability", es: "Disponibilidad", zh: "可用性" }),
          body: <p>{t({
            pt: "Trabalhamos para o site ficar no ar e para os dados não se perderem, mas falhas acontecem. Exporte as fichas importantes de vez em quando. Nada aqui afasta os direitos que a lei garante ao consumidor.",
            en: "We work to keep the site online and to make sure data is not lost, but failures happen. Export your important character sheets from time to time. Nothing here removes the rights that the law guarantees to consumers.",
            es: "Trabajamos para que el sitio siga en línea y para que los datos no se pierdan, pero las fallas ocurren. Exporta las fichas importantes de vez en cuando. Nada de lo que se dice aquí elimina los derechos que la ley garantiza al consumidor.",
            zh: "我们努力保持网站在线、确保数据不丢失，但故障在所难免。请不时导出重要的角色卡。本条款的任何内容都不排除法律赋予消费者的权利。",
          })}</p>,
        },
        {
          title: t({ pt: "Pedido de remoção", en: "Takedown requests", es: "Solicitud de retiro", zh: "删除请求" }),
          body: t({
            pt: <p>Você é titular de um direito e encontrou aqui algo que não deveria estar? Escreva para <a href={CONTACT.href}>{contactLabel}</a> dizendo qual é a obra e em que página ela aparece. Tiramos do ar enquanto avaliamos.</p>,
            en: <p>Do you hold a right and have found something here that should not be? Write to <a href={CONTACT.href}>{contactLabel}</a> stating which work it is and on which page it appears. We take it down while we assess the request.</p>,
            es: <p>¿Eres titular de un derecho y encontraste aquí algo que no debería estar? Escribe a <a href={CONTACT.href}>{contactLabel}</a> indicando cuál es la obra y en qué página aparece. Lo retiramos mientras evaluamos la solicitud.</p>,
            zh: <p>你是某项权利的权利人，并在这里发现了不应出现的内容？请写信至 <a href={CONTACT.href}>{contactLabel}</a>，说明是哪部作品、出现在哪个页面。我们会在评估期间先将其下架。</p>,
          }),
        },
        {
          title: t({ pt: "Encerramento, mudanças e lei", en: "Closure, changes and governing law", es: "Cierre, cambios y ley aplicable", zh: "关闭账号、条款变更与适用法律" }),
          body: <p>{t({
            pt: "Você pode pedir o encerramento da conta quando quiser. Se os termos mudarem, avisaremos no site antes de a mudança valer. Estes termos seguem as leis do Brasil.",
            en: "You can ask for your account to be closed at any time. If these terms change, we will give notice on the site before the change takes effect. These terms are governed by the laws of Brazil.",
            es: "Puedes pedir el cierre de tu cuenta cuando quieras. Si estos términos cambian, lo avisaremos en el sitio antes de que el cambio entre en vigor. Estos términos se rigen por las leyes de Brasil.",
            zh: "你可以随时申请关闭账号。如本条款发生变更，我们会在变更生效前在网站上通知。本条款受巴西法律管辖。",
          })}</p>,
        },
      ]}
    />
  );
}
