# Ficha Forge

Laboratório digital de fichas de RPG de mesa. Reúne, numa única plataforma, fichas de personagem interativas e áreas de mestre completas para múltiplos sistemas de RPG.

Sistemas suportados atualmente:

- **5ª Edição (SRD)** — compatível com a 5ª edição, com as regras do SRD 5.1
- **Fantasia Épica** — regras abertas sob a Open Game License, com cenário próprio
- **Ordem Paranormal**
- **Call of Cthulhu** (7ª Edição)
- **Cyberpunk RED** (livro básico e *Black Chrome*)
- **Star Wars: Além da Fronteira** — sistema autoral, criado para este projeto
  (18 classes, nível máximo 2000; fechado por padrão, só para contas liberadas)

Cada sistema tem duas áreas principais:

- **Jogador** — criação e gerenciamento de fichas de personagem, com cálculos automáticos (atributos, perícias, magias, combate).
- **Mestre** — workspace de campanha: NPCs, bestiário, pistas, relógios de tensão, itens, geradores de conteúdo, agenda de sessões, entre outras ferramentas por sistema.

Há também o **Mestre IA**: a pessoa cola a chave da IA que já usa (Claude,
ChatGPT ou Gemini) e recebe ideias de campanha, histórias de personagem ou
joga uma aventura rápida, sempre presa ao sistema escolhido. A chave vai do
navegador direto ao provedor, sem passar pelo servidor.

A criação de ficha oferece três caminhos: **assistente passo a passo**, **geração
automática** (personagem completo e já progredido até o nível escolhido) e
**importação** de uma ficha exportada em JSON.

## Conteúdo dos sistemas e base legal

As regras implementadas foram transcritas como dados tipados em `src/lib/<sistema>/`.
O que está versionado é **conteúdo mecânico** — valores, fórmulas, tabelas e a
descrição funcional de um efeito. Prosa literária dos livros (texto ambiental,
citações de personagem, narrativa de sabor) **não é distribuída**.

- **5ª Edição (SRD 5.1)** — compatível com a 5ª edição. Conteúdo derivado do
  *System Reference Document 5.1*, sob licença
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Atribuição exigida:

  > This work includes material taken from the System Reference Document 5.1
  > ("SRD 5.1") by Wizards of the Coast LLC and available at
  > https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is
  > licensed under the Creative Commons Attribution 4.0 International License
  > available at https://creativecommons.org/licenses/by/4.0/legalcode.

  O conteúdo de regras da 5ª Edição foi traduzido e adaptado do original em
  inglês pelo Ficha Forge. A mesma atribuição aparece no app, em `/licencas`.
- **Fantasia Épica** (`src/lib/tormenta/`) — só as regras declaradas Conteúdo Open
  Game, sob a Open Game License v1.0a. Marca, deuses, lugares e personagens do
  cenário original são Identidade do Produto e não entram: os nossos são próprios.
  O texto da licença e os avisos de copyright aparecem no app, em `/licencas/ogl`.
- **Ordem Paranormal** — regras sob a Licença da Comunidade de Ordem Paranormal, com
  textos próprios e sem cânone.
- **Call of Cthulhu** e **Cyberpunk RED** — conteúdo de fã, gratuito e fora de
  qualquer plano pago, dentro da política de cada editora. Só o necessário para
  preencher a ficha, com textos próprios.
- **Star Wars: Além da Fronteira** — sistema autoral; as regras completas estão em
  `StarWars-Teste/` e são de autoria própria.

Os livros de regras usados como referência durante o desenvolvimento **não são
versionados** (ver `.gitignore`).

A atribuição completa, sistema por sistema, está em
**[ATTRIBUTION.md](ATTRIBUTION.md)**. O código é licenciado sob MIT
(**[LICENSE](LICENSE)**), que não cobre regras, nomes, textos nem marcas de terceiros.

## Documentação

- **[docs/ARQUITETURA.md](docs/ARQUITETURA.md)** — decisões de projeto, modelo de
  dados, fluxo de criação de ficha e a adaptação das regras de cada sistema
  (incluindo o que foi simplificado e por quê).
- **[docs/PENDENCIAS-LICENCAS.md](docs/PENDENCIAS-LICENCAS.md)** — situação de cada
  sistema com a respectiva editora e o que falta.
- **[explicacao.md](explicacao.md)** — documento histórico, da época em que o projeto
  era um TCC (novembro de 2026).

## Em números

6 sistemas · ~94 mil linhas de TypeScript · 65 modelos no banco · 30 migrations ·
684 testes de regra · 93 testes ponta a ponta · 154 medições de layout em 5
larguras de tela.

## Stack

- [Next.js 16](https://nextjs.org) (App Router + Turbopack)
- [Prisma ORM](https://www.prisma.io) + PostgreSQL
- [NextAuth v5](https://authjs.dev) (login por e-mail e senha, hash bcrypt)
- [Three.js](https://threejs.org) / React Three Fiber (dados 3D e fundo imersivo)
- [Vitest](https://vitest.dev) (regras e ponta a ponta) e
  [Playwright](https://playwright.dev) (layout em navegador real)
- Produção: Vercel + Neon. A mudança para AWS (EC2 + RDS) está preparada, mas não
  aplicada ([guia](docs/DEPLOY-AWS.md)).

## Rodando localmente

### 1. Pré-requisitos

- Node.js 20+
- Um banco PostgreSQL (local ou serviço gerenciado, ex. [Neon](https://neon.tech))

### 2. Instalar dependências

```bash
npm install
```

### 3. Variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

```bash
cp .env.example .env
```

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Connection string do PostgreSQL |
| `AUTH_SECRET` | Segredo do NextAuth — gerar com `openssl rand -base64 32` |
| `AUTH_TRUST_HOST` | `true` — necessário para rodar o build de produção fora da Vercel |
| `EMAIL_USER` | Opcional. Gmail que envia o código de confirmação do cadastro |
| `EMAIL_PASSWORD` | Opcional. [Senha de app](https://myaccount.google.com/apppasswords) desse Gmail. Sem as duas, o cadastro não pede confirmação |
| `NEXT_PUBLIC_CONTACT_EMAIL` | E-mail público para pedidos de privacidade e de remoção. Sem ele, o site aponta para as issues do GitHub |

### 4. Banco de dados

```bash
npx prisma migrate dev   # cria as tabelas
npm run seed              # cadastra os sistemas e a conta principal no banco
```

O seed cria a conta principal **Publicus**, com a senha de `PUBLICUS_PASSWORD` no
`.env`. Ela entra digitando `Publicus` no lugar do e-mail, tem acesso a tudo e é a
única que abre **Permissões**, onde se liga ou desliga cada sistema e ferramenta por
usuário. O padrão (tudo liberado, menos D&D 5 e Star Wars) está em
`src/lib/access/features.ts`.

### 5. Rodar o servidor de desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera o cliente Prisma, **aplica as migrations no banco de `DATABASE_URL`** e cria o build de produção |
| `npm run start` | Roda o build de produção |
| `npm run lint` | ESLint |
| `npm run seed` | Cadastra os sistemas e a conta Publicus no banco (o catálogo de regras vive em `src/lib/`, não no banco). Só faz *upsert*: rodar de novo é seguro |
| `npm run migrate:deploy` | Aplica as migrations pendentes, sem compilar (o `build` também faz isso; ver `docs/ARQUITETURA.md` §12) |
| `npx prisma generate` | Regera o cliente do Prisma — necessário sempre que `prisma/schema.prisma` mudar |
| `npm test` | 684 testes de regra (Vitest), sem banco nem servidor |
| `npm run test:watch` | Testes em modo observador |
| `npm run test:e2e` | 93 testes ponta a ponta — exigem o servidor no ar (abaixo) |
| `npm run test:responsivo` | 154 medições de layout com Playwright em 320, 375, 768, 1024 e 1440 px — exigem o servidor no ar |

Para os dois últimos:

```bash
npx next build
AUTH_TRUST_HOST=true npx next start -p 3100
```
