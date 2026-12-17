// Canal para pedidos de privacidade e de remoção de conteúdo. Sem o e-mail
// configurado (NEXT_PUBLIC_CONTACT_EMAIL), sobra a página de issues do projeto.
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export const CONTACT = email
  ? { href: `mailto:${email}`, label: email }
  : { href: "https://github.com/PEDROLO18321/rpg-lab/issues", label: "página de contato do projeto no GitHub" };
