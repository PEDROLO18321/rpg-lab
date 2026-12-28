# Ficha Forge: explicação completa do projeto

> **Documento histórico.** Retrata o projeto em 16/11/2026, quando ainda era um TCC, e
> não é mais atualizado. Desde então o Ficha Forge virou produto comercial, o visual foi
> refeito, Tormenta virou "Fantasia Épica" (sem marca nem cenário), a 5ª Edição pública
> passou a ter só o SRD, e D&D completo e Star Wars ficaram fechados por
> padrão. Para o estado atual: [README](README.md) e
> [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

> Documento de estudo do TCC. Explica o que o projeto é, por que existe, como
> foi construído, cada sistema de RPG, a segurança, os testes, o deploy, as
> decisões tomadas e as limitações. Serve para revisar antes da defesa e para
> responder às perguntas da banca.
>
> Números conferidos no repositório em 16/11/2026, último commit `58c9f89`.

---

## Sumário

1. [O que é o Ficha Forge, em uma frase](#1-o-que-é-o-ficha-forge-em-uma-frase)
2. [O problema e a motivação](#2-o-problema-e-a-motivação)
3. [O projeto em números](#3-o-projeto-em-números)
4. [O que o usuário consegue fazer](#4-o-que-o-usuário-consegue-fazer)
5. [Tecnologias usadas e por quê](#5-tecnologias-usadas-e-por-quê)
6. [Arquitetura: como o código está organizado](#6-arquitetura-como-o-código-está-organizado)
7. [Banco de dados](#7-banco-de-dados)
8. [Fluxo de criação de personagem](#8-fluxo-de-criação-de-personagem)
9. [Os seis sistemas de RPG, um por um](#9-os-seis-sistemas-de-rpg-um-por-um)
10. [Área do Jogador: ficha, modo Jogar e modo Editar](#10-área-do-jogador-ficha-modo-jogar-e-modo-editar)
11. [Área do Mestre](#11-área-do-mestre)
12. [Vínculo Mestre ↔ Jogador por link](#12-vínculo-mestre--jogador-por-link)
13. [Segurança](#13-segurança)
14. [Acessibilidade](#14-acessibilidade)
15. [Responsividade e imagens](#15-responsividade-e-imagens)
16. [Visual e design](#16-visual-e-design)
17. [Desempenho](#17-desempenho)
18. [Testes: quatro camadas](#18-testes-quatro-camadas)
19. [Deploy e produção](#19-deploy-e-produção)
20. [Direitos autorais e base legal](#20-direitos-autorais-e-base-legal)
21. [Decisões importantes e seus trade-offs](#21-decisões-importantes-e-seus-trade-offs)
22. [Limitações conhecidas](#22-limitações-conhecidas)
23. [Pendências abertas](#23-pendências-abertas)
24. [Perguntas prováveis da banca, com resposta](#24-perguntas-prováveis-da-banca-com-resposta)
25. [Glossário](#25-glossário)
26. [Mapa de arquivos importantes](#26-mapa-de-arquivos-importantes)
27. [Como rodar o projeto](#27-como-rodar-o-projeto)

---

## 1. O que é o Ficha Forge, em uma frase

**O Ficha Forge é um laboratório digital de fichas de RPG de mesa:** num único
site, o jogador cria e usa fichas de personagem interativas, e o mestre
organiza a campanha, para **seis sistemas de RPG diferentes**, com as regras de
cada um calculadas automaticamente.

Os seis sistemas:

| Sistema | Tipo | Cor no site |
|---|---|---|
| Dungeons & Dragons 5ª Edição | Oficial (SRD 5.1, revisão 2014) | Dourado |
| Call of Cthulhu 7ª Edição | Oficial | Verde |
| Ordem Paranormal | Oficial (versão 1.3) | Branco/neutro |
| Tormenta 20 | Oficial (edição 2020) | Vermelho |
| Cyberpunk RED | Oficial | Roxo |
| Star Wars: Além da Fronteira | **Autoral, criado para este TCC** | Azul |

---

## 2. O problema e a motivação

### O problema

Criar um personagem de RPG de mesa exige **ler dezenas, às vezes centenas, de
páginas de regras antes da primeira decisão**. Quem está começando não sabe:

- quais atributos importam para a classe que escolheu;
- como se calcula vida, defesa, bônus de perícia;
- se a ficha que montou é válida.

E como cada sistema tem regras completamente diferentes, quem joga mais de um
sistema precisa de uma ferramenta diferente para cada.

### A proposta

**Tirar do usuário a obrigação de conhecer as regras.** O usuário deve
conseguir montar uma ficha **válida e jogável** sem ter lido o livro.

Disso saem as duas exigências que guiaram toda a arquitetura:

1. **As regras precisam viver no código, não na cabeça do usuário.** Cada
   escolha do assistente de criação traz a explicação da regra no ponto da
   decisão.
2. **O sistema precisa impedir fichas inválidas.** Se o usuário não conhece as
   regras, não tem como perceber que errou, então a validação é obrigação do
   software.

### Por que vários sistemas num lugar só

Os sites existentes costumam atender um sistema só. O Ficha Forge mostra que dá para
ter **uma moldura comum** (login, lista de personagens, ficha, área de jogo,
área do mestre) e **plugar regras diferentes** dentro dela. Esse é o argumento
técnico central do trabalho: separar o que é comum do que é específico.

---

## 3. O projeto em números

| Item | Quantidade |
|---|---|
| Sistemas de RPG | **6** |
| Linhas de TypeScript em `src/` | **~82.800** (sem o client gerado do Prisma) |
| Linhas totais em `src/` (TS + TSX + CSS) | ~112.000 |
| Modelos no banco (Prisma) | **64** |
| Migrations | **23** |
| Páginas (rotas de tela) | **42** |
| Rotas de API | **48** |
| Testes de regra (Vitest) | **406** em 15 arquivos |
| Testes ponta a ponta (HTTP + banco) | **87** em 2 arquivos |
| Testes de responsividade (Playwright) | **129** medições em 5 larguras de tela |
| Commits | 50 |

Tamanho do código por sistema (linhas de TS, TSX e CSS cujo caminho contém o
nome do sistema):

| Sistema | Linhas |
|---|---|
| D&D 5e | ~17.400 |
| Star Wars | ~15.100 |
| Tormenta 20 | ~12.400 |
| Ordem Paranormal | ~12.200 |
| Cyberpunk RED | ~8.000 |
| Call of Cthulhu | ~7.100 |

O D&D é o maior porque foi o primeiro e é o único com modelo relacional
completo (ver seção 7). O Cyberpunk é dos menores porque foi o último e já
nasceu usando os componentes compartilhados.

---

## 4. O que o usuário consegue fazer

### Visitante (sem login)

- Ver a **landing page**, com uma ficha de demonstração interativa: clica numa
  perícia e o dado rola, sem precisar de cadastro.
- Ler a **página de cada sistema** (`/system/<id>`), uma espécie de wiki curta
  sobre o jogo.
- Criar conta e entrar.

### Jogador

1. Escolhe o sistema no **laboratório** (`/dashboard`).
2. Escolhe o papel: **Jogador** ou **Mestre**.
3. Vê a **lista dos seus personagens** daquele sistema.
4. Cria um personagem por um de três caminhos:
   - **Deixe-me Criar**: assistente passo a passo, com a regra explicada em
     cada escolha;
   - **Crie Para Mim**: geração automática de um personagem completo e válido,
     inclusive já evoluído até o nível escolhido;
   - **Importar JSON**: carregar uma ficha exportada antes.
5. Usa a ficha em três modos:
   - **Ficha**: leitura organizada;
   - **Jogar**: mesa interativa, com dados 3D, vida, condições e recursos;
   - **Editar**: alteração livre dos campos.
6. Sobe de nível, quando o sistema tem nível.
7. Exporta a ficha em JSON, duplica ou exclui.
8. Compartilha a ficha por **link** com o mestre.

### Mestre

- Cria campanhas por sistema.
- Usa ferramentas de campanha: história, NPCs, bestiário oficial, iniciativa,
  sessões, itens, pistas, relógios de tensão, geradores, guia de regras e,
  conforme o sistema, sanidade, insanidade ou membrana.
- Anexa as fichas dos jogadores, pelo link, à aba **Grupo** da campanha.

---

## 5. Tecnologias usadas e por quê

| Camada | Tecnologia | Versão | Por que essa |
|---|---|---|---|
| Linguagem | **TypeScript** | 5 | Regras viram tipos. Uma raça malformada não compila. |
| Framework | **Next.js** (App Router, Turbopack) | 16.2.4 | Front e back no mesmo projeto. Páginas renderizadas no servidor e rotas de API juntas. |
| UI | **React** | 19.2.4 | Base do Next. |
| Banco | **PostgreSQL** | — | Relacional, com tipo JSONB nativo para as fichas em bloco. |
| ORM | **Prisma** | 7.8 | Schema declarativo, migrations versionadas e client tipado. |
| Autenticação | **NextAuth (Auth.js) v5** | beta | Login por e-mail e senha, sessão em JWT. |
| Hash de senha | **bcryptjs** | 3 | Custo 12. |
| 3D | **Three.js + React Three Fiber + drei** | — | Dados 3D no modo Jogar e fundo de partículas. |
| Ícones | **lucide-react** | 1.11 | Um conjunto único de ícones SVG, no lugar de emoji. |
| Testes de regra | **Vitest** | 4 | Rápido, roda sem banco. |
| Testes de layout | **Playwright** | 1.64 | Abre um navegador de verdade e mede a tela. |
| Lint | **ESLint 9 + jsx-a11y** | — | Inclui o conjunto recomendado de acessibilidade. |
| Hospedagem | **Vercel** | — | Deploy automático a cada push no GitHub. |
| Banco em produção | **Neon** (Postgres serverless, região `sa-east-1`, São Paulo) | — | Plano gratuito, perto do usuário brasileiro. |

**Uma nota sobre o Next.js 16:** essa versão tem mudanças grandes em relação às
anteriores. O arquivo `AGENTS.md` do projeto avisa para consultar a
documentação instalada em `node_modules/next/dist/docs/` antes de escrever
código que use APIs do framework.

---

## 6. Arquitetura: como o código está organizado

### Camadas

```
src/app/dashboard/<sistema>/    TELA: assistente, ficha, área do Mestre
src/app/api/                    HTTP: autenticação, validação, persistência
src/components/play/            TELA: moldura comum dos modos Jogar
src/components/sheet/           TELA: moldura comum das Fichas
src/components/ui/              TELA: peças visuais (botão, cartão, ícone…)
src/lib/<sistema>/              REGRAS: dados e funções puras, sem I/O
src/lib/campaign/               Infra compartilhada da área do Mestre
src/lib/party/                  Vínculo ficha → campanha
prisma/schema.prisma            BANCO
```

### A regra de ouro: regras não fazem I/O

Tudo que descreve **a regra** de um sistema (raças, classes, magias, perícias,
progressão, tabelas, fórmulas) mora em `src/lib/<sistema>/` como **função pura
sobre dados tipados**:

- não importa o Prisma;
- não faz `fetch`;
- não lê `window`.

**Consequência:** os 406 testes de regra rodam em segundos, sem banco e sem
servidor. É isso que torna viável testar a fundo.

### Regras são dados, não código imperativo

Uma raça de D&D é um objeto. Adicionar conteúdo é adicionar um item num array:

```ts
// src/lib/dnd/races.ts
{
  id: "anao",
  name: "Anão",
  baseBonus: { con: 2 },
  speed: 7.5,
  traits: ["Visão no Escuro", "Resiliência Anã", …],
  subraces: [{ id: "anao-colina", bonus: { wis: 1 }, … }],
}
```

### Cálculo separado de persistência

Exemplo do subir de nível: uma **função pura** monta o *plano* do que muda, e a
**rota** só aplica esse plano no banco, numa transação.

```ts
// lib: puro e testável
const plan = buildLevelUpPlan(cls.id, sheet.path, sheet.level);

// rota: aplica o plano de forma atômica
await prisma.$transaction([ … ]);
```

### Moldura comum, conteúdo específico

Os seis sistemas compartilham:

- **`components/sheet/`**: `SheetHeader` (cabeçalho com identidade, abas e o
  menu "Mais ações"), `SheetShell` (faixa de vitais em largura cheia mais duas
  colunas `1.4fr / 1fr`), `SheetSection`, `SheetStat`, `SheetChip` e
  `SheetSaveBar`.
- **`components/play/`**: `PlayShell`, `PlayCard`, `VitalBar`, `StatChip`,
  `RollHistory`, `DicePanel` e `ConditionPicker`.

A divisão do modo Jogar é sempre a mesma: **à esquerda, o que o personagem
faz** (atributos, perícias, ações, inventário); **à direita, a mesa** (dados,
histórico, condições, descanso, dinheiro).

**Ficha e Jogar usam a mesma grade de propósito**, para que trocar de aba não
reposicione nada na tela.

O que **não** virou componente comum (inventário, magias, listas de perícia)
ficou separado porque os formatos de dados dos sistemas são de fato
diferentes. Compartilhar a moldura já dá a padronização visual.

### Cor por sistema

Cada sistema tem sua cor de destaque, definida em
`src/components/play/theme.ts` (`PLAY_THEME`). A cor chega às telas por
**variáveis CSS** (`--accent`, `--accent-light`…), então qualquer estilo lê a
cor certa sem precisar passar propriedade.

Exceção: o **dado 3D** do Three.js não entende variável CSS
(`new THREE.Color("var(--accent)")` não funciona). Por isso o `PLAY_THEME`
existe em TypeScript como **fonte única da verdade**, e é de lá que o dado lê a
cor literal.

---

## 7. Banco de dados

### Núcleo comum + uma ficha por sistema

`Character` guarda o que todo personagem tem: dono, nome, retrato e sistema.
Cada sistema tem a **sua própria tabela de ficha**, ligada por **chave primária
compartilhada**: `DndSheet.id` é o próprio `Character.id`.

```prisma
model Character {
  id       String @id @default(cuid())
  userId   String
  systemId String
  name     String

  dndSheet       DndSheet?
  tormentaSheet  TormentaSheet?
  cthulhuSheet   CthulhuSheet?
  ordemSheet     OrdemSheet?
  starWarsSheet  StarWarsSheet?
  cyberpunkSheet CyberpunkSheet?
}
```

**Por que não uma tabela única com todos os campos?** Os sistemas não
compartilham atributos. D&D tem Força e Destreza, o Cthulhu tem percentuais, a
Ordem tem cinco atributos numa escala curta e o Cyberpunk tem dez STATs. Uma
tabela única viraria um monte de colunas vazias.

**Por que não JSON puro para tudo?** Perderia tipagem e integridade
referencial.

A chave compartilhada dá o melhor dos dois: um núcleo comum que dá para
consultar e uma ficha bem tipada por sistema.

### Trade-off assumido: relacional no D&D, JSON nos demais

É a inconsistência mais visível do schema, e é **deliberada**:

| Sistema | Estratégia | Motivo |
|---|---|---|
| D&D 5e | **Relacional**: `DndClass`, `DndSkill`, `DndSpell`, `DndEquipment`, `DndFeature` | Primeiro sistema. A multiclasse exige consultar classes individualmente, e o grimório cresce e é filtrado. |
| Os outros cinco | Colunas **`Json`** (JSONB) | Sempre lidos e gravados como bloco inteiro junto com a ficha. Nenhuma consulta filtra por perícia ou item. |

- **Custo:** não dá para perguntar ao banco "quantos personagens têm a perícia
  Furtividade?".
- **Benefício:** adicionar um sistema novo custa **uma tabela** de ficha, não
  seis. Foi isso que viabilizou chegar a seis sistemas.

### JSON nativo, não texto

As colunas de bloco usam o tipo `Json` do Prisma (JSONB no Postgres), não texto
com JSON dentro. O acesso passa por dois helpers em `characterTransfer.ts`:

- `parseJsonField`: leitura tolerante a dado corrompido;
- `toJsonFieldOrNull`: escrita com teto de tamanho.

> **Armadilha registrada:** para mudar 48 colunas de texto para JSONB, o
> `prisma migrate` gerava `DROP COLUMN` + `ADD COLUMN`, o que **apagaria todos
> os dados**. A migration foi escrita à mão, com conversão `USING ::jsonb`.

### Índices

A migration `20260924170000_add_character_indexes` criou seis índices: a
listagem de personagens do usuário ordenada por data, a chave estrangeira de
sistema e as tabelas filhas do D&D.

**Honestidade sobre o ganho:** com o volume atual, o Postgres continua
preferindo varredura sequencial. Os índices entraram por **escalabilidade**. A
lentidão que motivou a investigação tinha outra causa (seção 17).

### Campanhas: configuração como dado

A área do Mestre tem a mesma mecânica nos seis sistemas: listar, criar, editar
e gerenciar sub-recursos. O que muda é só a configuração, que mora num
registro, `src/lib/campaign/registry.ts`:

```ts
cyberpunk: {
  slug: "cyberpunk",
  storyRelation: "cyberpunkStory",
  resources: {
    npcs: { delegate: "cyberpunkNpc", relation: "cyberpunkNpcs", fields: [...] },
    …
  },
},
```

Resultado: **4 rotas genéricas** em `/api/campaigns/[system]/…` atendem todos
os sistemas, no lugar de dezenas de rotas duplicadas.

O campo `fields` é uma **lista de permissão**: só o que está listado pode ser
gravado. A resposta da API é normalizada, e a tela recebe `npcs`, nunca
`dndNpcs`.

**Dívida reconhecida:** o banco ainda tem um conjunto de tabelas de campanha
por sistema (`DndNpc`, `TormentaNpc`, `CyberpunkNpc`…). É por isso que são 64
modelos. A camada de aplicação já está unificada, a do banco não.

---

## 8. Fluxo de criação de personagem

```
                       ┌─ Deixe-me Criar ──→ assistente passo a passo
/dashboard/<s>/new ────┼─ Crie Para Mim ──→ geração automática
                       └─ Importar JSON ──→ ficha exportada antes
```

### 8.1 Assistente passo a passo

| Sistema | Etapas |
|---|---|
| D&D 5e | Raça → Classe → Antecedente → Atributos → Descrição → Equipamento → Magias → Revisão |
| Tormenta 20 | Raça → Classe → Origem → Atributos → Magias → Equipamento → Descrição → Revisão |
| Ordem Paranormal | Atributos → Origem → Classe → *(Rituais)* → Perícias → Equipamento → Conceito → Revisão |
| Call of Cthulhu | Atributos → Perícias → Antecedentes → Equipamento → Revisão |
| Star Wars | Espécie → Planeta → Classe → Atributos → Perícias → Caminho → Descrição → Revisão |
| Cyberpunk RED | Papel → Atributos → Perícias → Caminho de Vida → Equipamento e Ciberware → Revisão |

**A ordem segue a dependência das regras de cada sistema.** No D&D a raça dá
bônus de atributo, então vem antes. Na Ordem os atributos são comprados
livremente e vêm primeiro. A etapa *Rituais* da Ordem é **condicional**: só
aparece se a classe for Ocultista.

O estado do assistente vive num único objeto. Cada etapa recebe uma parte e
devolve só o que mudou. **O avanço é bloqueado por `canAdvance`**, que confere
as exigências da etapa: é aqui que o software impede a ficha inválida.

O conteúdo didático fica no ponto da decisão: descrição de cada atributo,
perícias e atributos governantes, custo da compra por pontos e progressão de
cada classe.

### 8.2 Geração automática

`generateLevel1Build()` sorteia todas as escolhas respeitando as restrições, e
`buildAutoLevelPlan()` aplica a progressão até o nível pedido.

**A garantia de que o resultado é sempre válido é testada, não afirmada:**
`tests/auto-generate.test.ts` roda a geração 60 vezes por verificação e confere
raça, classe, atributos, perícias da lista certa e sem repetição.

### 8.3 Importação

A ficha exportada tem formato `rpglab.<sistema>.v1`. Como o arquivo vem do
usuário, é validado em camadas: sessão → tamanho do corpo → formato →
**faixa de cada campo**.

```ts
level: intIn(s.level, 1, MAX_LEVEL, 1),   // recusa 99999
str:   intIn(s.str, 1, 30, 10),           // recusa 999999
```

Valor fora da faixa é **recusado com erro 400 e mensagem explicativa**, não
cortado em silêncio. O usuário precisa saber que o arquivo tem problema.

---

## 9. Os seis sistemas de RPG, um por um

**Critério geral de adaptação:** implementar por inteiro o que afeta a
**criação e a evolução da ficha**; representar de forma assistida o que afeta o
**jogo na mesa** (rolagens, condições); deixar de fora o que é **narrativa do
mestre** e não tem lugar na ficha.

### 9.1 Dungeons & Dragons 5ª Edição

- **Base:** SRD 5.1 (licença CC BY 4.0), **revisão de 2014**, não a de 2024.
  Nessa versão os bônus de atributo vêm da raça, não do antecedente.
- **Conteúdo:** 9 raças (com sub-raças), 12 classes (41 subclasses), 13
  antecedentes, 206 magias e 217 monstros no bestiário do mestre.

**Implementado fielmente:**

- Bônus de proficiência pela tabela (+2 a +6)
- PV por nível pelo valor fixo (média do dado de vida arredondada para cima)
- Compra por pontos e array padrão `[15, 14, 13, 12, 10, 8]`
- Defesa sem Armadura do Bárbaro (10 + DES + CON) e do Monge (10 + DES + SAB)
- Tenacidade Anã (+1 PV por nível para o Anão da Colina)
- Aumento de atributo com teto 20, incluindo os níveis extras do Guerreiro e
  do Ladino
- Espaços de magia por círculo, inclusive a tabela de multiclasse
- Constituição não governa nenhuma perícia, como manda o livro

**Simplificações assumidas:**

| Item | Decisão | Motivo |
|---|---|---|
| Talentos (Feats) | Não implementados | Regra opcional. Cada talento é um caso especial. |
| Multiclasse | Só ao subir de nível, não na criação | O assistente atende iniciantes, e multiclasse no 1º nível não existe na regra. |
| Magias | 206, não o SRD inteiro | Priorizadas as de círculo baixo, as mais usadas. |
| Componentes de magia | Exibidos como texto | Pertencem à mesa, não à ficha. |

### 9.2 Tormenta 20

- **Conteúdo:** 17 raças, 14 classes, 35 origens, 227 magias, 20 deuses e
  bestiário oficial com 183 criaturas.
- **Implementado:** PV/PM por classe e nível, atributo-chave de magia por
  caminho do Arcanista, Paladino com Carisma, perícias de classe e origem,
  poderes por nível, Defesa com armadura e escudo.
- **Modo Jogar:** ataque, dano (com Força no corpo a corpo e no arremesso, mas
  não no disparo), crítico por margem e multiplicador, custo de magia em PM, as
  33 condições do apêndice, descanso, e sangramento a 0 PV com limiar de morte.

> **Divergência consciente do livro: a escala de atributos.**
> O Tormenta 20 oficial usa o atributo **já como modificador** (−1 a +4). Aqui
> adotamos a **escala 3–20 com modificador derivado** (`(valor − 10) / 2`),
> como no D&D.
>
> **Por quê:** o D&D veio primeiro e definiu o vocabulário da interface.
> Reaproveitar a convenção manteve um único modelo mental de atributos no site.
>
> **Consequência:** tudo é coerente internamente, mas os valores **não são
> transcritíveis direto** para uma ficha oficial sem conversão. A divergência
> está registrada em teste (`tests/tormenta-ordem-rules.test.ts`).

### 9.3 Call of Cthulhu 7ª Edição

- **Conteúdo:** 52 perícias, 20 ocupações, eras 1920, moderna e livre.
- **Fidelidade alta.** É o sistema mais autocontido:
  - atributos percentuais com `3d6×5` e `(2d6+6)×5`;
  - perícias com valor cheio, metade e um quinto;
  - PV = (CON + TAM) / 10 e PM = POD / 5;
  - bônus de dano e Corpo pela tabela FOR + TAM;
  - MOV comparando FOR e DES com TAM, com penalidade de idade a partir dos 40;
  - níveis de sucesso (normal, bom, extremo), crítico e desastre;
  - sanidade, com registro de fobias e manias na área do Guardião.
- **Dados de bônus e penalidade** representados num número só, de −2 a +2.
- **Fase de Desenvolvimento:** perícia usada com sucesso fica marcada, e no fim
  da sessão a melhoria é rolada.
- **Simplificação:** combate tático não é simulado. A ficha oferece as
  rolagens, e a resolução fica com o Guardião.

### 9.4 Ordem Paranormal

- **Conteúdo:** 82 rituais, 26 origens, 3 classes com trilhas.
- **Progressão por NEX** (5% a 99%) com os marcos oficiais:
  - aumento de atributo em 20/50/80/95;
  - poder de classe em 15/30/45/60/75/90;
  - grau de treinamento em 35 (veterano) e 70 (expert);
  - trilha em 10, com poderes automáticos em 40/65/99;
  - Versatilidade em 50;
  - círculos de ritual em 25/55/85 para o Ocultista.
- Também: PV, PE e Sanidade por classe e NEX, Defesa, patente, prestígio, e a
  **Membrana** na área do mestre, com cinco estados.
- **Simplificação:** rituais e itens catalogados, sem automação de efeito.

**Resumo dos recursos da Ordem:**

| Sigla | Nome | Para quê |
|---|---|---|
| **PV** | Pontos de Vida | Dano físico. Em 0, morrendo. |
| **PE** | Pontos de Esforço | Gastos para usar habilidades e rituais. |
| **SAN** | Sanidade | Dano mental pelo paranormal. Em 0, enlouquece. |
| **PP** | Pontos de Prestígio | Reputação na Ordem, que libera patente e equipamento. |

### 9.5 Star Wars: Além da Fronteira (autoral)

Sistema **de autoria própria**, criado para este trabalho, numa linha do tempo
alternativa focada na exploração das Regiões Desconhecidas. As regras completas
estão em `StarWars-Teste/`: 18 documentos numerados mais uma ficha por classe.

- **Conteúdo implementado:** 35 espécies, **18 classes**, 28 planetas, 26
  perícias, 50 poderes gerais e 129 criaturas no bestiário.
- **Mecânicas próprias:**
  - **pool de dados por atributo**: atributo ≥ 2 rola N dados e fica com o
    maior; atributo ≤ 0 rola com desvantagem e fica com o menor;
  - **três recursos**: PV (vida), PE (Energia da Força) e PP (Pontos de Poder);
  - **graus de perícia** em seis níveis, de inexperiente a mestre;
  - **Habilidade Natal** por planeta de origem;
  - **multiclasse real**, com teto por classe;
  - **Caminho da Força** (luz, neutro, sombrio) e formas de sabre de luz;
  - **classes de Profecia** desbloqueadas por senha, como conteúdo secreto que o
    mestre libera.
- **Teto de nível:** `MAX_LEVEL` é **2000** e cada classe satura em **40**
  (`src/lib/starwars/leveling.ts`). Depois disso a progressão continua por
  **níveis bônus**, que contam para o total mas não dão PV, PE nem habilidade
  de classe. Isso permite campanhas muito longas sem inflar o poder.
- **Fidelidade:** como é autoral, **a implementação é a especificação**. O risco
  é o oposto dos sistemas oficiais: não existe fonte externa para conferir o
  balanceamento. O material de processo antigo foi separado em
  `StarWars-Teste/rascunho/`, com aviso de que não é especificação.

> **Números oficiais: 18 classes e nível máximo 2000.** As 18 são 13 comuns
> (3 delas ligadas à Força na base: Padawan Jedi, Acólito Sith e Andarilho da
> Força), 3 de Caminho (O Lado da Luz, O Lado Negro e O Equilíbrio) e 2 de
> Profecia. Todos os textos do site foram alinhados a isso.

### 9.6 Cyberpunk RED

O sistema mais recente. As regras foram **extraídas dos livros em PDF**
(livro básico e Black Chrome) e transformadas em funções puras com teste.

- **Conteúdo:**

  | Item | Quantidade |
  |---|---|
  | Papéis (classes) | 10: Roqueiro, Solo, Netrunner, Tech, Medtech, Mídia, Executivo, Policial, Fixer, Nômade |
  | Atributos (STATs) | 10: INT, REF, DES, TEC, AUT, VON, SOR, MOV, COR, EMP |
  | Perícias | 66 (13 básicas, várias com custo dobrado) |
  | Armas | 54 (corpo a corpo, à distância, exóticas e Black Chrome) |
  | Armaduras | 22 |
  | Ciberware | 94 itens |
  | Equipamento geral | 71 (munição, granadas, drogas, moradia, estilo de vida, terapia) |
  | Programas de NET | 15, e 12 Black ICE |
  | Ferimentos críticos | 11 de corpo e 11 de cabeça |
  | Bestiário do mestre | 10 fichas de NPC do livro |

- **Regras implementadas e testadas:**
  - **PV** = 10 + 5 × ⌈(COR + VON) / 2⌉; ferimento grave abaixo da metade;
  - **Teste de Morte**: passa só se a rolagem for **estritamente menor** que
    COR; 10 sempre falha; penalidade cumulativa;
  - **Humanidade** = EMP × 10; o EMP atual é **calculado** a partir da
    Humanidade, que cai com o ciberware (perda de Humanidade);
  - **armadura**: ataque corpo a corpo ignora metade do SP (arredonda para
    cima), e cada acerto que penetra desgasta 1 de SP (ablação);
  - **crítico** quando a rolagem de dano tem dois ou mais 6, com +5 de dano
    bônus;
  - **d10 que explode e implode**: 10 natural soma outro d10, 1 natural
    subtrai;
  - **DV de tiro** por tipo de arma e distância, e rajada automática;
  - **custos de Pontos de Melhoria (PM/IP)**.
- **Três métodos de criação**, como no livro:
  - **Streetrat**: valores das tabelas do papel;
  - **Edgerunner**: rola 1d10 **uma vez** por atributo (livro p. 77), e os
    valores travam;
  - **Pacote Completo**: 62 pontos de atributo (cada um entre 2 e 8) e 86 de
    perícia.
- **Caminho de Vida:** cada característica pode ser rolada, escolhida da
  tabela ou escrita à mão. O livro permite (p. 43 e 44: "feel free to choose an
  option instead"). A origem cultural fica só entre rolar e escolher, porque
  define o idioma inicial de nível 4.
- **Equipamento como carrinho de compras:** o kit do papel vem de graça, e os
  extras saem de um orçamento. Streetrat e Edgerunner têm 500 eb (p. 98), e o
  Pacote Completo tem 2.550 eb (p. 104). Item caro demais fica bloqueado com
  "Saldo insuficiente", e o carrinho mostra a perda de Humanidade e o EMP
  resultante.
- **Ficha com abas:** Ficha, Perícias, Combate, Ciberware, Netrunning (só para
  o papel Netrunner), Equipamento, Lifepath, Notas e **Editar**.
- **Conferências de transcrição:** o pacote de perícias de cada papel soma
  exatamente 86 pontos, e a perda de Humanidade do ciberware inicial de cada
  papel bate com o total impresso no livro. As duas coisas são testadas.

**Como funciona a evolução no Cyberpunk:** não existe nível de personagem. O
mestre dá **Pontos de Melhoria** ao fim de cada sessão, e o jogador gasta peça
por peça:

| O que sobe | Custo |
|---|---|
| Perícia comum | 20 × novo nível |
| Perícia difícil (×2) | 40 × novo nível |
| Grau do Papel | 60 × novo grau |

Atributos não sobem com pontos. O poder no Cyberpunk vem muito mais de
equipamento e implantes, comprados com dinheiro.

**O que ficou de fora do Cyberpunk:** lifepath específico de cada papel, golpes
de artes marciais, arquitetura de NET, itens duvidosos do Black Chrome (preferiu-se
deixar de fora a chutar números) e os suplementos Danger Gal e Interface RED.

---

## 10. Área do Jogador: ficha, modo Jogar e modo Editar

### Lista de personagens

Uma grade responsiva com um cartão por personagem: nome completo, raça ou papel
e classe já traduzidos, nível e vida. Também traz um cartão "Criar personagem"
e um **estado vazio com atalho** quando ainda não há fichas. Os seis sistemas
usam o mesmo componente de lista (`PlayerListPage`) e o mesmo cartão
(`CharacterCardShell`).

O cartão é um **link de verdade** (âncora esticada sobre o cartão), não um
`div` com clique. Isso dá pré-carregamento, "abrir em nova aba" e navegação por
teclado de graça.

### Ficha

- **Cabeçalho único nos seis sistemas:** retrato, nome, subtítulo, status de
  salvamento, botão de progressão (Subir de Nível, Subir NEX, Desenvolvimento)
  e menu **"Mais ações"** (exportar JSON, duplicar etc.).
- **Abas roláveis na horizontal:** no celular, as abas do Cyberpunk rolam em
  vez de quebrar em três linhas.
- **Faixa de vitais** padronizada (vida, defesa, recursos) e cartões de seção
  com o mesmo título.

### Modo Jogar

A mesa interativa: dados 3D (Three.js) na cor do sistema, histórico de
rolagens, vida com botões de ±, condições, descanso, dinheiro e recursos do
sistema. Tudo que se altera aqui é **salvo no banco**. Isso é testado: o teste
recarrega a ficha e confere que o valor sobreviveu.

### Modo Editar

Alteração livre dos campos. No Cyberpunk, a aba Editar usa o **Stepper**
(`src/components/ui/Stepper.tsx`), um componente genérico:

- botões de −10/−5/−1/+1/+5/+10, só os que fazem sentido para o campo
  (atributo de 1 a 10 mostra só ±1; dinheiro mostra ±10, ±100 e ±1000);
- **segurar o botão acelera**: começa devagar e, depois de 1,5 segundo, passa a
  pular de 5 em 5. Clicar rápido também acelera;
- respeita mínimo e máximo do campo;
- **um único salvamento** quando você solta, não um por clique. Medido: segurar
  "+100" por 3 segundos levou o dinheiro de 1.200 para 20.400 e mandou **uma**
  requisição.

---

## 11. Área do Mestre

O mestre cria campanhas por sistema. Cada campanha tem abas de ferramentas:

| Ferramenta | O que faz |
|---|---|
| História | Objetivo, propósito, história geral, arco atual e vilão principal |
| NPCs | Criador de NPC com atributos e ataques |
| Bestiário | Criaturas oficiais do sistema |
| Iniciativa | Ordem de combate, vida e condições de cada combatente |
| Sessões | Agenda, objetivos e resumo de cada sessão |
| Itens | Tesouros e itens da campanha |
| Pistas | Pistas descobertas ou não, ligadas à sessão |
| Relógios | "Relógios de tensão" em segmentos, para ameaças que avançam |
| Geradores | Nomes, encontros e outros conteúdos sorteados |
| Guia | Resumo das regras do sistema para consulta rápida |
| Grupo | Fichas dos jogadores vinculadas pelo link, só leitura |
| Específicas | Sanidade e Membrana (Ordem), insanidade (Cthulhu), condições, recompensas |

Todas as ferramentas usam as **4 rotas genéricas** de campanha (seção 7).

### 11.1 Mestre IA

Entrada própria no laboratório (`/dashboard/ia`). A pessoa cola a chave de API
da IA que já usa (**Claude, ChatGPT ou Gemini**), escolhe o sistema e um de três
modos:

| Modo | O que entrega |
|---|---|
| **Ideia de campanha** | Premissa, tom, vilão, três locais, cinco NPCs, ganchos, arco em três atos e a primeira sessão. Aceita o resumo de uma campanha que já existe, para as ideias encaixarem nela. |
| **História de personagem** | Origem, o momento que mudou tudo, motivação e medo, personalidade, aliados e inimigos, dois segredos, sugestão de construção no sistema e ganchos para o Mestre. |
| **Aventura rápida** | A IA mestra uma sessão curta (6 a 10 cenas). Termina cada cena com "O que você faz?", pede testes na mecânica do sistema e espera o jogador rolar com os dados da própria tela (`[d20: 14]`). |

Depois da primeira resposta, a conversa continua: dá para pedir ajustes ou
seguir jogando.

**Como é "pré-programada para RPG":** o arquivo `src/lib/ia/prompts.ts` monta a
instrução de sistema com um resumo das regras do sistema escolhido (por
exemplo, d100 contra perícia no Cthulhu, d10 + STAT + perícia no Cyberpunk, 18
classes e nível 2000 no Star Wars), a tarefa do modo e regras de conduta:
responder em português, falar só de RPG e não copiar texto dos livros. São
funções puras, testadas sem chave e sem internet.

**Segurança da chave:** a chamada sai do navegador direto para o provedor. A
chave não passa pelo servidor do Ficha Forge, não vai para log nem para o banco, e
fica no `sessionStorage` (some ao fechar a aba), a menos que a pessoa marque
"lembrar neste navegador". O uso é cobrado na conta dela.

---

## 12. Vínculo Mestre ↔ Jogador por link

Antes, o mestre precisava redigitar as fichas dos jogadores. O vínculo resolve
isso **pelo link**, sem convite e sem cadastro de membro.

1. O jogador **liga o compartilhamento** na própria ficha e recebe um link
   `/s/<token>`. Pode regerar o token (o link antigo para de funcionar) ou
   desligar.
2. Quem abre o link **logado** escolhe uma campanha **sua, do mesmo sistema**, e
   anexa a ficha.
3. A ficha aparece na aba **Grupo**, em **somente leitura**.

**Uma tela para seis sistemas:** `src/lib/party/summary.ts` reduz cada ficha a
uma forma comum (vitais, atributos, estatísticas, perícias), e a interface é
uma só.

**Garantias, todas no servidor:**

| Risco | Proteção |
|---|---|
| Adivinhar o link | Token UUID v4 aleatório (122 bits). Ficha não pública devolve 404. |
| Descobrir quais fichas existem | Token inválido e ficha fechada devolvem **a mesma** resposta. |
| Anexar em campanha de outra pessoa | Dono da campanha diferente → 404. |
| Anexar em sistema errado | Sistema diferente → 409, checado no servidor. |
| Mestre editar a ficha do jogador | A rota do grupo é **só leitura**. Desvincular apaga o vínculo, nunca a ficha. |

---

## 13. Segurança

### Três invariantes

**1. A identidade nunca vem do cliente.** O `userId` sai da sessão, e o sistema
é resolvido no servidor (`src/lib/apiAuth.ts`). O corpo da requisição não é
fonte de identidade.

**2. Escrita sempre por lista de permissão, com teto.** Só os campos listados
entram, e cada campo tem faixa e tamanho máximos (`src/lib/sheetPatch.ts` e,
no Cyberpunk, `src/lib/cyberpunk/sheetInput.ts`). As faixas saem da regra do
próprio sistema: NEX de 5 a 99 na Ordem, percentuais até 99 no Cthulhu, nível
máximo de cada `leveling.ts`. **Fora da faixa, recusa com 400**, em vez de
cortar em silêncio.

> Por um tempo essa guarda existia só na importação. O `PATCH` (edição normal)
> aceitava `level: 999999` e retrato de qualquer tamanho. Corrigido, e há teste
> provando que o valor abusivo é recusado e **não chega ao banco**.

**3. Toda leitura confere o dono, sem revelar o que existe.** **404 antes de
403:** responder 403 a um id inexistente contaria ao visitante que aquele
personagem existe. A ficha de outra pessoa devolve **exatamente a mesma
resposta** que um id que não existe.

### Outras proteções

| Proteção | Detalhe |
|---|---|
| Senhas | bcrypt com custo 12 |
| E-mail | Normalizado para minúsculas no cadastro e no login |
| Cookies de sessão | `HttpOnly` e `SameSite=Lax` |
| SQL | Nenhum SQL cru no código da aplicação, só o Prisma |
| **Limite de tentativas de login** | 10 tentativas a cada 15 minutos, **por e-mail**, não por IP. Um ataque distribuído troca de endereço, mas continua mirando a mesma conta. Zera quando o login dá certo. |
| **Limite de cadastros** | 20 por hora por IP. Não é 5 porque limitar por IP pune rede compartilhada: numa sala de aula, todos saem pelo mesmo endereço. |
| **Cabeçalhos de segurança** | `X-Frame-Options: DENY` (contra clickjacking), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` (o caminho da ficha tem o id do personagem e vazava no `Referer`), `Permissions-Policy` (câmera, microfone e localização negados) e HSTS de 2 anos |
| **Token de compartilhamento** | Trocado de `cuid()` para **UUID v4**. O cuid tinha só uns 41 bits aleatórios, e timestamp, contador e impressão da máquina eram iguais entre fichas do mesmo servidor. O UUID tem 122. |
| Variáveis de ambiente | `.env` nunca foi versionado. O `.gitignore` cobre `.env*`, e o `.env.example` tem os valores vazios. Não há credencial em nenhum ponto do histórico do git. |

### Limitação declarada do limite de tentativas

A contagem vive **na memória do processo**. Na Vercel, cada instância tem a sua
e começa zerada. Então isso **atrasa** um ataque, mas não **impede**. O correto
seria um armazenamento compartilhado (Redis/Upstash). Isso está escrito no
próprio `src/lib/rateLimit.ts`, para ninguém confundir com proteção completa.

---

## 14. Acessibilidade

**Meta: WCAG 2.1 nível AA**, com o máximo possível verificado por máquina.

- **Markup:** ESLint com o conjunto **recomendado inteiro** do `jsx-a11y` (o
  padrão do Next liga só algumas regras). Uma regra foi desligada com
  justificativa escrita: `no-autofocus`, porque os autofocos acontecem depois de
  um clique explícito, num diálogo, que é o que a WCAG 2.4.3 pede.
- **Contraste de cor:** `tests/contraste.test.ts` lê as cores do próprio
  `globals.css` e recusa combinações abaixo de **4,5:1** (texto normal) ou
  **3:1** (texto grande e componentes).
- **Foco visível:** o botão de opções do cartão aparecia só com o mouse em cima.
  Quem chegava pelo Tab o encontrava focado e **invisível**. Corrigido.
- **Toque:** em tela de toque (`pointer: coarse`), o botão de opções fica sempre
  visível e com 40×40 px.
- **Alvos de toque:** o teste do Playwright exige todo alvo com pelo menos
  **24×24 px** (WCAG 2.5.8).
- **Teclado:** controles clicáveis são `<button>`. Onde não dá, há
  `role="button"`, `tabIndex` e Enter/Espaço tratados.
- **Carregando:** o estado de carregamento tem `role="status"` e
  `aria-live`, e respeita `prefers-reduced-motion`.

**Não coberto:** navegação com leitor de tela real e a experiência das cenas
3D, que não foram auditadas manualmente.

---

## 15. Responsividade e imagens

### Responsividade medida, não afirmada

`tests-responsivo/responsivo.spec.ts` abre cada tela em **5 larguras** e mede:

| Largura | Representa |
|---|---|
| 320 px | Menor celular ainda em uso |
| 375 px | iPhone padrão |
| 768 px | iPad em retrato |
| 1024 px | iPad em paisagem ou notebook pequeno |
| 1440 px | Desktop |

O que ele mede:

1. **Rolagem horizontal**, o sintoma de que algo não coube;
2. **qual elemento vazou**, para o conserto ser direcionado (ignora o que um
   pai recorta com `overflow: hidden`);
3. **alvos de toque menores que 24×24**.

Resultado atual: **134 medições, todas passando.**

**Exemplo real do que o teste pegou:** em 768 px, as 8 abas da ficha do
Cyberpunk iam até 999 px. A causa era `flexShrink: 0` sem largura máxima, então
o `flexWrap` nunca agia. A correção foi `maxWidth: "100%"`, no cabeçalho comum,
o que protegeu todos os sistemas.

**Exemplo de armadilha no próprio teste:** uma rodada deu 113/113, mas era
falsa. O id da ficha de teste do Cyberpunk não tinha sido criado, e o teste mediu
uma página de erro. Refeito com a ficha real, apareceu o defeito acima.

### Imagens

As artes dos sistemas são **quadradas** (1080×1080 e 1254×1254) e ficam em
`src/assets/systems/`, em WebP. O Cyberpunk tem também o PNG original de
2,8 MB, mas o site usa o WebP de 311 KB.

O componente `src/components/ui/Figura.tsx` existe por causa de um defeito
medido: o atributo `sizes` da imagem estava em pixel fixo (`128px`) enquanto o
CSS esticava a moldura no celular. O navegador escolhe o arquivo pelo valor
**declarado**, não pelo real, e servia uma imagem de 128 px para desenhar 320 px,
o que deixava a arte borrada. Corrigido declarando a largura certa em cada
faixa de tela.

Detalhe técnico registrado: quando o `sizes` usa a unidade `vw`, o Next descarta
do `srcset` as versões menores que 256 px. Numa miniatura de 60 px isso
baixaria um arquivo 4 vezes maior que o necessário. Por isso miniaturas de
tamanho fixo usam `<Image>` direto, com `sizes` em pixel.

---

## 16. Visual e design

O visual passou por um **upgrade "escuro premium"** em três fases, focado nas
telas que a banca vê: landing, login, cadastro, laboratório, escolha de papel,
listas e fichas.

### Base visual (design system enxuto)

- **Tokens** em `src/app/globals.css`:
  - escala de tipografia (`--fs-12` a `--fs-64`);
  - espaçamento em múltiplos de 4 px (`--sp-*`);
  - raios de borda (6, 10, 16 e 24 px);
  - três níveis de sombra;
  - durações de animação que respeitam `prefers-reduced-motion`.
- **Componentes em `src/components/ui/`:** `Button`, `Card`, `Badge`,
  `TextField`, `EmptyState`, `PageHeader`, `Icon`, `BrandMark` (logo de d20
  desenhado), `PublicBar`, `SiteFooter`, `Carregando`, `Stepper` e `Figura`.
- **Ícones:** um conjunto único (lucide) no lugar de emoji.
- **Tipografia:** Cinzel nos títulos, para o clima de RPG, e Inter no texto.
- **Mantido de propósito:** fundo escuro com **partículas que mudam de cor
  conforme o sistema** e a cor de identidade de cada jogo.

### Telas

- **Landing:** o hero tem a ficha de verdade ao lado do título, a demonstração
  interativa logo abaixo, os seis sistemas com arte grande, recursos em grade e
  rodapé completo.
- **Login e cadastro:** duas colunas no desktop, com mostrar senha e mensagens
  de erro acessíveis.
- **Laboratório:** grade 3×2 com a arte de cada sistema, menu do usuário e os
  links "Entrar" e "Guia".
- **Fichas:** cabeçalho, vitais, chips e títulos iguais nos seis sistemas, e
  estado vazio onde antes havia caixa vazia.

### Problemas de visual corrigidos

- Star Wars não aparecia na landing, e `/system/starwars` dava 404.
- O selo "Disponível" cobria a arte no laboratório.
- A barra "Salvar alterações" cobria os campos de atributo.
- O botão "Excluir personagem" flutuava sobre a ficha no celular.
- O número de PV verde-escuro tinha contraste baixo, e a barra de vida mudava de
  cor entre Ficha e Jogar.
- A lista do D&D mostrava o código interno ("anao · guerreiro") em vez de
  "Anão (Colina) · Guerreiro".

---

## 17. Desempenho

**O diagnóstico foi medido antes de qualquer otimização, e contrariou a
primeira hipótese.**

- **Queixa:** abrir a lista e a ficha demorava, e o clique não dava sinal
  nenhum.
- **Hipótese inicial:** consulta lenta no banco. **Errada.**
- **Causa real:** não havia nenhuma fronteira de Suspense, e os cartões não eram
  links (`<div role="link">` com `router.push`). Sem âncora, o Next não
  pré-carrega a página, e todo o trabalho começava no clique.
- **O que não funcionou, e fica registrado:** um `loading.tsx` no topo de
  `/dashboard`. A tela inteira caía para um esqueleto que não batia com a tela
  real. Foi removido.
- **O que resolveu:** cartões viraram âncora esticada. O pré-carregamento
  passou a acontecer sozinho, e o sinal de espera virou uma barra fina no
  cartão clicado, com 120 ms de atraso, para não piscar em navegação rápida.
- **Peso no navegador:** as listas passaram a pedir só os campos do cartão
  (`select`), não a ficha inteira. O modo Jogar, os modais e os catálogos
  carregam sob demanda. O Tormenta resolve os nomes no servidor e deixa de levar
  ~86 KB de catálogo ao navegador.

> **Decisão registrada:** cogitou-se mover os catálogos de regra para o banco.
> Medido, pioraria: 1 consulta por ficha viraria 3 a 13 contra um Neon que
> dorme quando ocioso, e quase todos os testes de regra passariam a exigir banco.
> Os catálogos ficaram como dado tipado no código.

---

## 18. Testes: quatro camadas

| Camada | Ferramenta | Quantidade | Precisa de | O que verifica |
|---|---|---|---|---|
| **Regras** | Vitest | **406** em 15 arquivos | Nada | Fórmulas, tabelas, fronteiras, geração automática, contraste de cor |
| **Ponta a ponta** | Vitest + HTTP | **87** em 2 arquivos | Servidor + banco | Rotas, persistência, guardas que recusam abuso, vínculo por link |
| **Responsividade** | Playwright | **129** | Servidor + banco + navegador | Nada vaza da tela em 5 larguras, alvos de toque ≥ 24 px |
| **Estática** | `tsc` + ESLint | — | Nada | Tipos e acessibilidade de markup |

### Arquivos de teste de regra

| Arquivo | Cobre |
|---|---|
| `dnd-leveling.test.ts` | Proficiência, PV por nível, XP, aumento de atributo com teto, espaços de magia |
| `dnd-play.test.ts` | CA por armadura, espaços de magia com multiclasse, condições e exaustão |
| `tormenta-ordem-rules.test.ts` | Vitais do T20, atributo-chave, marcos de NEX da Ordem |
| `tormenta-play.test.ts` | Crítico, dano por tipo de arma, descanso, limiar de morte |
| `ordem-play.test.ts` | Grau de treinamento, defesa, limite de PE, estados de sanidade |
| `cthulhu-rules.test.ts` | PV/PM, bônus de dano, MOV, idade, dados de bônus/penalidade |
| `cthulhu-play.test.ts` | Níveis de sucesso nas fronteiras exatas, dano, desenvolvimento |
| `starwars-rules.test.ts` | Pool de dados, atributos por espécie, vitais, Habilidade Natal |
| `starwars-play.test.ts` | Escala de dano, PP por turno, bônus por grau |
| `cyberpunk-rules.test.ts` | **98 testes**: PV pela tabela, Teste de Morte, armadura, crítico, DV de tiro, custos, integridade dos dados |
| `cyberpunk-play.test.ts` | Guardas de escrita, registro de campanha, resumo para o mestre |
| `auto-generate.test.ts` | Geração automática sempre válida (60 execuções por verificação) |
| `character-transfer.test.ts` | Guardas de importação |
| `party-summary.test.ts` | Normalização da ficha para a visão do mestre |
| `contraste.test.ts` | Contraste das cores contra a WCAG AA |

### Filosofia dos testes

- **Testar as regras**, porque é ali que um erro passa despercebido. Um bônus
  errado não quebra a tela, só entrega um personagem inválido.
- **Atacar as fronteiras** (o valor exato do limiar, o valor logo abaixo, zero,
  o máximo) em vez de só o caso feliz.
- **Testar os dois lados de cada guarda:** o valor legítimo passa e o abusivo é
  recusado. Isso diferencia "a guarda existe" de "a guarda funciona". Exemplos:
  nível 999999 no D&D, NEX 500 na Ordem, atributo 9999 no Cthulhu, retrato de
  500 KB no Tormenta.
- **Exemplos do livro viram teste.** No Cyberpunk: BODY 6 e WILL 8 dão 45 PV, um
  fuzil de assalto a 24 m tem DV 15 e uma rajada a 14 m tem DV 17.

**Buraco conhecido:** descanso, dados de vida e resistência à morte do D&D estão
dentro do componente de tela (`PlayMode.tsx`), não na camada de regra, então não
têm teste unitário.

---

## 19. Deploy e produção

| Peça | Onde |
|---|---|
| Código | GitHub, repositório `PEDROLO18321/rpg-lab`, branch `master` |
| Site | **Vercel**, com deploy automático a cada push |
| Banco | **Neon** (Postgres serverless, região São Paulo) |

### O build não toca no banco

```json
"build": "prisma generate && next build",
"migrate:deploy": "prisma migrate deploy"
```

**Por quê:** o `migrate deploy` já morou dentro do `build`. Mas o Neon gratuito
**dorme quando fica ocioso**, e a primeira conexão precisa acordá-lo. Quando a
Vercel tentou conectar num banco adormecido, deu `P1001: Can't reach database
server`, e o deploy inteiro caiu, num commit que nem mexia no banco. Separando
os dois, o deploy não depende do banco estar acordado.

### Quando há mudança no banco

1. Commit e push do código. A Vercel publica.
2. Rodar `npm run migrate:deploy` com a `DATABASE_URL` do Neon.
3. Rodar o seed se houver sistema novo (`npm run seed` só faz *upsert*, então
   rodar de novo é seguro).

Para migration, use a URL **direta** do Neon (sem `-pooler`). O `prisma
migrate` precisa de lock de sessão, que o pooler pode quebrar.

### Estado atual da produção

As 23 migrations estão aplicadas no Neon, inclusive a de índices e a do
Cyberpunk, e a linha do sistema `cyberpunk` está ativa. As mudanças visuais e de
regra feitas depois não mexeram no banco.

### Dois bancos

- **Local:** `localhost:5432`, configurado no `.env`, usado para desenvolver e
  testar.
- **Produção:** Neon. A URL **não** fica no `.env` local, de propósito, para
  nenhum comando de teste escrever em produção sem querer.

---

## 20. Direitos autorais e base legal

**O que está no código é conteúdo mecânico:** valores, fórmulas, tabelas e a
descrição funcional de efeitos. **Prosa literária dos livros não é
distribuída:** texto de ambientação, citações e narrativa de sabor.

| Sistema | Base |
|---|---|
| D&D 5e | **SRD 5.1**, da Wizards of the Coast, sob licença **CC BY 4.0** |
| Tormenta 20 | Conteúdo aberto da Jambô. O bestiário traz só o bloco de estatísticas, sem o texto descritivo, que foi removido de 102 criaturas justamente por isso. |
| Ordem Paranormal, Call of Cthulhu e Cyberpunk RED | Só os elementos mecânicos necessários à ficha, em contexto acadêmico e sem fins lucrativos. As descrições são paráfrases curtas próprias. |
| Star Wars: Além da Fronteira | Sistema autoral. As regras são de autoria própria. |

- Os PDFs dos livros usados como referência **não são versionados**.
- A atribuição completa está em `ATTRIBUTION.md`.
- O código é **MIT**, em nome de **Pedro Soriano Cortez** (`LICENSE`).

---

## 21. Decisões importantes e seus trade-offs

| Decisão | Ganho | Custo |
|---|---|---|
| Regras como dados tipados no código | Compilador recusa dado malformado. Testes sem banco. | Mudar conteúdo exige deploy, não um painel administrativo. |
| D&D relacional, demais em JSON | Sistema novo custa uma tabela. | Fichas em JSON não são consultáveis por campo. |
| Configuração de campanha como dado | 4 rotas genéricas no lugar de dezenas. | O banco ainda duplica tabelas por sistema. |
| Tormenta na escala 3–20 | Um modelo mental de atributo no site todo. | Valores não transcrevem direto para a ficha oficial. |
| Vínculo por link, não convite | Sem cadastro de membro. O mestre recebe a ficha, que é o que importa. | O mestre depende do jogador mandar o link. |
| Limite de login por e-mail | Pega ataque distribuído contra uma conta. | Em memória, então atrasa e não impede. |
| `migrate` separado do `build` | Deploy não cai com o Neon dormindo. | Um passo manual quando há migration. |
| Estilos inline | Rapidez no começo. | ~6 mil objetos `style={{}}` e responsividade por sobrescrita com `!important`. |
| Recusar valor fora da faixa (400) | O usuário sabe que errou. | Exige mensagem clara em cada guarda. |

---

## 22. Limitações conhecidas

Registradas de propósito. São o roteiro de continuidade, não esquecimentos.

| Limitação | Situação |
|---|---|
| Vínculo só por link | O mestre não convida nem busca jogador por e-mail. |
| Mestre não vê a ficha ao vivo | A aba Grupo lê no momento da requisição. Não há tempo real. |
| Tabelas de campanha duplicadas | 64 modelos. A aplicação é unificada, o banco não. |
| Fichas em JSON não consultáveis | Trade-off da seção 7. |
| PDF da ficha | Só o D&D exporta (`DndPrintSheet.tsx`). |
| Responsividade por sobrescrita | Folhas `*-responsive.css` com `!important`. Funciona e é medida, mas é correção, não projeto. |
| Estilos inline | Cerca de 6 mil. O Tailwind está instalado e quase não é usado. |
| Componentes grandes | Alguns `SheetClient` passam de mil linhas. |
| Limite de tentativas em memória | Cada instância da Vercel conta separado. |
| Área do Mestre e assistentes | Ficaram fora do upgrade visual, por escolha de escopo. |
| Leitor de tela e 3D | Não auditados manualmente. |
| Cyberpunk | Sem lifepath por papel, artes marciais, arquitetura de NET nem suplementos. |

---

## 23. Pendências abertas

| Pendência | Detalhe | Risco |
|---|---|---|
| **Dependências com vulnerabilidade** | `npm audit` acusou 18 vulnerabilidades (4 críticas). Duas atingem o app: `@auth/core` (falha de homóglifo no normalizador de e-mail) e `next` 16.2.4 (negação de serviço em Server Components). O `next` corrige em **16.4.3**, sem quebra de versão principal. | Médio. Atualizar o framework perto da defesa pode quebrar algo. A decisão ficou com o autor. |
| **Rotação de segredos** | A senha do Neon e o `AUTH_SECRET` apareceram em texto numa conversa de desenvolvimento. Gerar novos pelo painel do Neon e atualizar na Vercel. | Médio. Adiado por escolha do autor. |
| **Ordem Cyberpunk/Star Wars** | O pedido de "inverter a ordem" foi feito no laboratório (Cyberpunk antes de Star Wars), mas o autor indicou que não era bem isso. Falta esclarecer qual ordem. | Baixo. |
| `export const viewport` | Não existe no projeto. | Baixo. |
| Faixa de tablet 641–1023 px | Sem regra CSS própria, mas as medições passam. | Baixo. |

---

## 24. Perguntas prováveis da banca, com resposta

**1. Por que vários sistemas, e não um bem-feito?**
Porque o argumento técnico do trabalho é a separação entre a **moldura comum**
(conta, lista, ficha, mesa, mestre) e as **regras específicas**. Um sistema só
não provaria isso. Seis provam: o Cyberpunk, o último, foi plugado nessa
moldura e é dos menores em código.

**2. Como você garante que as regras estão certas?**
As regras são funções puras com 406 testes, que atacam as fronteiras e usam
exemplos tirados dos próprios livros. A geração automática é testada 60 vezes
por verificação. No Cyberpunk, a transcrição foi conferida por soma: cada pacote
de perícias soma 86, e a perda de Humanidade inicial bate com o total impresso.

**3. Por que o D&D é relacional e os outros são JSON?**
O D&D veio primeiro e tem multiclasse e grimório consultados por item. Nos
outros, a ficha é sempre lida e gravada inteira. O JSON deixou cada sistema novo
custar uma tabela em vez de seis. O preço, assumido e documentado, é não poder
consultar o banco por campo interno.

**4. O que você simplificou e por quê?**
O critério: tudo que afeta criação e evolução está completo; o que é da mesa é
assistido; o que é narrativa do mestre ficou de fora. Exemplos: talentos do D&D,
combate tático do Cthulhu e efeitos automáticos de ritual na Ordem. Todos estão
listados na seção 9.

**5. Por que a escala de atributo do Tormenta é diferente do livro?**
Decisão consciente para manter um único modelo mental de atributos no site, já
que o D&D veio primeiro. É coerente por dentro, mas não transcreve direto para a
ficha oficial. A divergência está registrada em teste e na documentação.

**6. E a segurança?**
Identidade sempre da sessão, nunca do cliente. Escrita por lista de permissão
com faixa por campo, recusando o excesso com 400. 404 antes de 403, para não
revelar o que existe. bcrypt, cookies HttpOnly, limite de tentativas,
cabeçalhos de segurança e token UUID. E há testes provando que a guarda recusa
o abuso, não só que ela existe.

**7. O site funciona no celular?**
Funciona, e isso é **medido**: 134 verificações do Playwright em 5 larguras,
procurando rolagem horizontal e alvo de toque menor que 24 px. O teste já pegou
defeito real, como as abas do Cyberpunk que vazavam até 999 px em 768 px.

**8. O que você faria com mais tempo?**
Unificar as tabelas de campanha com uma coluna discriminadora; migrar os estilos
inline para classes e tirar o `!important` da responsividade; levar o limite de
tentativas para Redis; atualizar no mesmo tempo real a ficha vista pelo mestre;
completar o Cyberpunk com os suplementos; e auditar com leitor de tela.

**9. Como foi feito o Cyberpunk a partir dos PDFs?**
O texto dos livros foi extraído, as regras viraram uma especificação com
referência de página, e os números duvidosos foram conferidos de novo no livro.
Itens que não puderam ser confirmados ficaram de fora em vez de serem
inventados. Só regras e números entraram; as descrições são paráfrases próprias.

**10. Por que o Star Wars é autoral?**
Para ter um sistema em que a implementação **é** a especificação, sem fonte
externa. Isso mostra a arquitetura servindo também a regras novas, não só a
regras transcritas. O risco correspondente é não haver referência externa para
conferir o balanceamento.

**11. Por que a IA usa a chave do usuário e chama direto do navegador?**
Três motivos: a chave nunca toca o servidor do projeto (nada a vazar do lado
de cá), o custo fica com quem usa, e respostas longas não esbarram no limite
de tempo das funções da Vercel. O que garantimos e testamos é o enquadramento
(sistema certo, modo certo, regras de conduta); o texto gerado é da IA.

---

## 25. Glossário

| Termo | Significado |
|---|---|
| **RPG de mesa** | Jogo narrativo em grupo, com um mestre e jogadores que interpretam personagens, usando dados e regras |
| **Ficha** | O registro de um personagem: atributos, perícias, vida, equipamento |
| **Mestre** (DM, Guardião, GM) | Quem narra a história e controla o mundo e os NPCs |
| **NPC** | Personagem não jogador, controlado pelo mestre |
| **Sistema** | O conjunto de regras de um RPG (D&D, Cthulhu…) |
| **Atributo / STAT** | Característica base (Força, Destreza…) |
| **Perícia** | Habilidade treinada (Furtividade, Medicina…) |
| **PV / HP** | Pontos de Vida |
| **CA / Defesa / SP** | Quanto é difícil ferir o personagem. No Cyberpunk, SP é o poder de parada da armadura. |
| **NEX** | Exposição Paranormal, a progressão da Ordem (5% a 99%) |
| **Humanidade** | No Cyberpunk, a empatia que se perde com implantes |
| **Ciberware** | Implantes cibernéticos do Cyberpunk |
| **SRD** | System Reference Document, a parte aberta das regras do D&D |
| **App Router** | Sistema de rotas por pastas do Next.js |
| **ORM** | Camada que traduz objetos do código para tabelas do banco (Prisma) |
| **Migration** | Mudança versionada no schema do banco |
| **JSONB** | Tipo de coluna do Postgres que guarda JSON com validação |
| **JWT** | Token assinado que guarda a sessão do usuário |
| **bcrypt** | Algoritmo de hash de senha, lento de propósito |
| **Função pura** | Função sem efeito colateral: mesma entrada, mesma saída |
| **Lista de permissão (whitelist)** | Só o que está listado é aceito |
| **Rate limiting** | Limitar o número de tentativas num intervalo de tempo |
| **WCAG** | Diretrizes internacionais de acessibilidade web |
| **e2e (ponta a ponta)** | Teste que exercita o sistema inteiro: servidor, banco e HTTP |
| **Serverless / scale-to-zero** | Banco que desliga quando ocioso e acorda na primeira conexão |

---

## 26. Mapa de arquivos importantes

| Caminho | O que é |
|---|---|
| `README.md` | Apresentação e como rodar |
| `docs/ARQUITETURA.md` | Documento técnico detalhado (859 linhas) |
| `ATTRIBUTION.md` | Base legal de cada sistema |
| `LICENSE` | Licença MIT |
| `prisma/schema.prisma` | Os 64 modelos do banco |
| `prisma/migrations/` | As 23 migrations |
| `prisma/seed.ts` | Cadastra os sistemas no banco |
| `src/lib/<sistema>/` | Regras de cada sistema |
| `src/lib/cyberpunk/rules.ts` | Fórmulas do Cyberpunk |
| `src/lib/starwars/leveling.ts` | Progressão do Star Wars (`MAX_LEVEL` 2000) |
| `src/lib/campaign/registry.ts` | Configuração das campanhas por sistema |
| `src/lib/party/` | Vínculo de ficha com campanha |
| `src/lib/apiAuth.ts` | Identidade e sistema resolvidos no servidor |
| `src/lib/sheetPatch.ts` | Guardas de faixa e tamanho na edição |
| `src/lib/rateLimit.ts` | Limite de tentativas |
| `src/lib/auth.ts` | Configuração do NextAuth |
| `src/lib/characterImport.ts` | Validação da importação |
| `src/app/dashboard/` | Telas de jogador e mestre |
| `src/app/api/` | As 48 rotas de API |
| `src/components/sheet/` | Moldura comum das fichas |
| `src/components/play/` | Moldura comum do modo Jogar e tema de cores |
| `src/components/ui/` | Componentes visuais base |
| `src/components/home/HomeClient.tsx` | Landing |
| `src/app/globals.css` | Tokens visuais e CSS global |
| `next.config.ts` | Cabeçalhos de segurança |
| `tests/` | Testes de regra |
| `scripts/e2e-*.test.ts` | Testes ponta a ponta |
| `tests-responsivo/` | Testes de responsividade |
| `StarWars-Teste/` | Regras do sistema autoral |
| `.claude/agents/` | Agentes de IA usados no desenvolvimento (avaliador, frontend, backend, banco) |

---

## 27. Como rodar o projeto

### Requisitos

- Node.js 20 ou mais novo
- PostgreSQL local (ou um banco no Neon)

### Passo a passo

```bash
npm install
cp .env.example .env        # preencher DATABASE_URL e AUTH_SECRET
npx prisma migrate dev      # cria as tabelas
npm run seed                # cadastra os sistemas
npm run dev                 # http://localhost:3000
```

Para gerar o `AUTH_SECRET`: `openssl rand -base64 32`.

### Testes

```bash
npm test                    # 406 testes de regra, sem banco

# Os próximos precisam do servidor de produção no ar:
npx next build
AUTH_TRUST_HOST=true npx next start -p 3100

npm run test:e2e            # 87 testes ponta a ponta
npm run test:responsivo     # 134 medições de layout (cria as fichas de teste antes)
```

`AUTH_TRUST_HOST=true` é necessário porque, fora da Vercel, o NextAuth recusa o
host local e o login falha com `UntrustedHost`. Use só como variável do
processo, não no `.env`.

### Mandar uma migration para produção

```bash
DATABASE_URL="<url direta do Neon, sem -pooler>" npm run migrate:deploy
DATABASE_URL="<mesma url>" npm run seed
```
