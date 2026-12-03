# RPG Lab

Laboratório digital de fichas de RPG de mesa — TCC que reúne, numa única plataforma, fichas de personagem interativas e áreas de mestre completas para múltiplos sistemas de RPG.

Sistemas suportados atualmente:

- **Dungeons & Dragons** (5ª Edição, revisão de 2014)
- **Tormenta 20**
- **Ordem Paranormal**
- **Call of Cthulhu** (7ª Edição)
- **Cyberpunk RED** (livro básico e *Black Chrome*)
- **Star Wars: Além da Fronteira** — sistema autoral, criado para este trabalho
  (18 classes, nível máximo 2000)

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
citações de personagem, narrativa de sabor) **não é distribuída**: os campos de
sabor do bestiário de Tormenta 20 foram removidos justamente por isso.

- **D&D 5e** — conteúdo derivado do *System Reference Document 5.1*, publicado pela
  Wizards of the Coast sob licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Tormenta 20** — conteúdo aberto publicado pela Jambô Editora. O bestiário
  (`src/lib/tormenta/officialBestiary.json`) traz o bloco de estatísticas das
  criaturas — ND, atributos, CA, PV, ataques, habilidades especiais — sem o
  texto descritivo que acompanha cada verbete no livro.
- **Ordem Paranormal**, **Call of Cthulhu** e **Cyberpunk RED** — apenas os
  elementos mecânicos necessários ao preenchimento da ficha, em contexto
  acadêmico e sem fins lucrativos. As descrições são paráfrases curtas próprias.
- **Star Wars: Além da Fronteira** — sistema autoral; as regras completas estão em
  `StarWars-Teste/` e são de autoria própria.

Os livros de regras usados como referência durante o desenvolvimento **não são
versionados** (ver `.gitignore`).

A atribuição completa, sistema por sistema, está em
**[ATTRIBUTION.md](ATTRIBUTION.md)**. O código é licenciado sob MIT
(**[LICENSE](LICENSE)**).

## Documentação

- **[docs/ARQUITETURA.md](docs/ARQUITETURA.md)** — decisões de projeto, modelo de
  dados, fluxo de criação de ficha e a adaptação das regras de cada sistema
  (incluindo o que foi simplificado e por quê).
- **[explicacao.md](explicacao.md)** — visão geral completa do projeto em
  linguagem de estudo: o que faz, como foi feito, números, limitações e
  perguntas prováveis da banca.

## Em números

6 sistemas · ~83 mil linhas de TypeScript · 64 modelos no banco · 23 migrations ·
406 testes de regra · 87 testes ponta a ponta · 134 medições de layout em 5
larguras de tela.

## Stack

- [Next.js 16](https://nextjs.org) (App Router + Turbopack)
- [Prisma ORM](https://www.prisma.io) + PostgreSQL
- [NextAuth v5](https://authjs.dev) (login por e-mail e senha, hash bcrypt)
- [Three.js](https://threejs.org) / React Three Fiber (dados 3D e fundo imersivo)
- [Vitest](https://vitest.dev) (regras e ponta a ponta) e
  [Playwright](https://playwright.dev) (layout em navegador real)
- Produção: [Vercel](https://vercel.com) + [Neon](https://neon.tech) (Postgres serverless)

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

### 4. Banco de dados

```bash
npx prisma migrate dev   # cria as tabelas
npm run seed              # cadastra os seis sistemas no banco
```

### 5. Rodar o servidor de desenvolvimento

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Gera o cliente Prisma e cria o build de produção |
| `npm run start` | Roda o build de produção |
| `npm run lint` | ESLint |
| `npm run seed` | Cadastra os seis sistemas no banco (o catálogo de regras vive em `src/lib/`, não no banco). Só faz *upsert*: rodar de novo é seguro |
| `npm run migrate:deploy` | Aplica as migrations pendentes — passo separado do build (ver `docs/ARQUITETURA.md` §12) |
| `npx prisma generate` | Regera o cliente do Prisma — necessário sempre que `prisma/schema.prisma` mudar |
| `npm test` | 406 testes de regra (Vitest), sem banco nem servidor |
| `npm run test:watch` | Testes em modo observador |
| `npm run test:e2e` | 87 testes ponta a ponta — exigem o servidor no ar (abaixo) |
| `npm run test:responsivo` | 134 medições de layout com Playwright em 320, 375, 768, 1024 e 1440 px — exigem o servidor no ar |

Para os dois últimos:

```bash
npx next build
AUTH_TRUST_HOST=true npx next start -p 3100
```
