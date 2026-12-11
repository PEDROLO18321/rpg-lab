# Arquitetura do RPG Lab

Documento de referência técnica do TCC. Cobre as decisões de projeto, o modelo
de dados, o fluxo de criação de ficha e — a parte mais importante para a
avaliação — **como as regras de cada sistema de RPG foram adaptadas**, incluindo
o que foi simplificado e por quê.

> Escopo em números: ~83.000 linhas de TypeScript em `src/` (fora o client gerado
> pelo Prisma), 6 sistemas de RPG, 64 modelos no banco, 23 migrations, 406 testes
> de regra, 87 testes ponta a ponta e 134 medições de layout em navegador real.

---

## 1. O problema e a decisão central

Criar um personagem de RPG exige ler dezenas de páginas de regras antes de tomar
a primeira decisão. O objetivo do trabalho é remover esse pré-requisito: o
usuário deve conseguir montar uma ficha **válida e jogável** sem ter lido o
livro.

Isso impõe duas exigências que guiaram toda a arquitetura:

1. **As regras precisam viver no código, não na cabeça do usuário.** Cada
   escolha do assistente carrega a explicação da regra no ponto da decisão.
2. **O sistema precisa impedir fichas inválidas.** Se o usuário não conhece as
   regras, ele não tem como perceber que errou — a validação é obrigação do
   software.

A consequência arquitetural: **regras são dados tipados, não código
imperativo**. Uma raça de D&D é um objeto `Race`; uma classe é um objeto
`DndClass`. Adicionar conteúdo é adicionar um item a um array, e o compilador
recusa um item malformado.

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

---

## 2. Camadas

```
src/app/dashboard/<sistema>/    UI  — assistente, ficha, área do Mestre
src/app/api/                    HTTP — autenticação, validação, persistência
src/components/play/            UI  — moldura comum das seis áreas de Jogar
src/components/sheet/           UI  — moldura comum das seis Fichas
src/components/ui/              UI  — peças visuais base (botão, cartão, ícone…)
src/lib/<sistema>/              REGRAS — dados e funções puras, sem I/O
src/lib/campaign/               INFRA compartilhada da área do Mestre
src/lib/party/                  VÍNCULO ficha→campanha e visão do Mestre
prisma/schema.prisma            BANCO
```

A regra que sustenta a testabilidade: **os módulos de regra não fazem I/O**.
Raças, classes, magias, perícias, progressão, tabelas de resolução — tudo em
`src/lib/<sistema>/` que descreve *a regra* é função pura sobre dados tipados:
não importa Prisma, não faz `fetch`, não lê `window`. Por isso os testes rodam
em milissegundos, sem banco e sem servidor.

No mesmo diretório convivem, por proximidade de assunto, três arquivos que
**são** camada de acesso e por isso ficam fora dos testes de regra: o serviço de
persistência (`dnd/characterService.ts`, o único que importa Prisma), os
clientes de campanha (`<sistema>CampaignClient.ts`) e os hooks de tela
(`use<Sistema>Campaign.ts`), que apenas tipam e repassam para
`src/lib/campaign/`.

As seis áreas de Jogar compartilham `src/components/play/`: `PlayShell`
(faixa de vitais em largura cheia + duas colunas `1.4fr / 1fr`), `PlayCard`,
`VitalBar`, `StatChip`, `RollHistory`, `DicePanel` e `ConditionPicker`. A
divisão é sempre a mesma — **à esquerda o que o personagem faz** (atributos,
perícias, ações, recursos, inventário), **à direita a mesa** (dados, histórico,
condições, descanso, dinheiro, referência).

As seis **Fichas** compartilham `src/components/sheet/`, pelo mesmo princípio e
com a mesma grade: `SheetHeader` (identidade, status de salvamento, botão de
progressão e um menu "Mais ações" com exportar; abaixo, a faixa de abas, que
rola na horizontal quando não cabe — o Cyberpunk tem nove),
`SheetShell` (faixa em largura cheia + duas colunas `1.4fr / 1fr`),
`SheetSection`, `SheetStat`, `SheetChip` e `SheetSaveBar`.

Antes disso eram cinco cabeçalhos escritos cinco vezes, em dois dialetos — D&D e
Tormenta com tudo num card só, Ordem, Star Wars e Cthulhu com uma barra de abas
solta acima do nome —, e quatro primitivos de cartão fazendo a mesma coisa
(`ViewSection`, `Section`, `Panel` duplicado byte a byte entre dois sistemas, e
um `Section` com faixa de cabeçalho só no Cthulhu). O Cthulhu era o único sem aba
Editar: tinha um interruptor solto que virava "Salvar". **Ficha e Jogar usam a
mesma grade de propósito**, para que alternar entre as abas não reposicione nada.

A cor de cada sistema é híbrida por necessidade. `PlayShell` sobrescreve
`--accent`, `--accent-light`, `--accent-dim`, `--border-accent` e
`--accent-glow` na própria subárvore, então qualquer estilo inline lê a cor
certa sem prop nem contexto. Mas `Dice3D` repassa a cor direto ao material do
three.js, e `new THREE.Color("var(--accent)")` não funciona — por isso
`PLAY_THEME` existe **em TypeScript como fonte de verdade**, e é o literal que
vai para `RollResultDie`, `RollToast` e `DieSvg`.

`SheetHeader` e `SheetShell` projetam as mesmas variáveis, e **os dois
precisam** projetar: eles são irmãos na árvore, não pai e filho, e variável de
CSS não atravessa para irmão. Sem isso o corpo da Ficha cairia no dourado
global — o Star Wars sairia dourado em vez de azul.

Cada sistema escreve um adaptador curto do seu tipo de rolagem para
`PlayRollEntry`. É o que deixa os níveis de sucesso do Cthulhu e o "maior/pior"
da Ordem sobreviverem sem poluir o componente comum. Inventário, descanso,
dinheiro, espaços de magia e listas de perícia **não** viraram componentes
compartilhados: os seis formatos de dados são genuinamente diferentes, e
compartilhar a moldura já entrega a padronização.

O cálculo e a persistência são separados de propósito. O padrão aparece no
level-up: uma função pura monta o *plano*, e a rota apenas o aplica numa
transação.

```ts
// lib: puro, testável
const plan = buildLevelUpPlan(cls.id, sheet.path, sheet.level);

// rota: aplica o plano atomicamente
await prisma.$transaction([ … ]);
```

---

## 3. Modelo de dados

### 3.1 Núcleo agnóstico + ficha por sistema

`Character` guarda o que todo personagem tem, independente de sistema: dono,
nome, retrato, sistema. Cada sistema tem sua própria tabela de ficha, ligada por
**chave primária compartilhada** (`DndSheet.id` *é* `Character.id`).

```prisma
model Character {
  id       String @id @default(cuid())
  userId   String
  systemId String
  name     String

  dndSheet      DndSheet?
  tormentaSheet TormentaSheet?
  cthulhuSheet  CthulhuSheet?
  ordemSheet    OrdemSheet?
  starWarsSheet  StarWarsSheet?
  cyberpunkSheet CyberpunkSheet?
}
```

**Por que não uma tabela única com todos os campos?** Porque os sistemas não
compartilham atributos: D&D tem Força/Destreza/…, Cthulhu tem percentuais
(FOR/CON/TAM/POD/EDU), Ordem tem cinco atributos numa escala curta, Cyberpunk
tem dez STATs de 2 a 8 mais Humanidade derivada de Empatia. Uma tabela
única seria uma colcha de colunas nulas. **Por que não JSON puro?** Porque
perderia tipagem e integridade referencial. A chave compartilhada dá o melhor
dos dois: um núcleo comum consultável e uma ficha fortemente tipada por sistema.

### 3.2 Trade-off assumido: relacional em D&D, JSON nos demais

Esta é a inconsistência mais visível do schema, e é **deliberada**:

| Sistema | Estratégia | Motivo |
|---|---|---|
| D&D 5e | Relacional — `DndClass`, `DndSkill`, `DndSpell`, `DndEquipment`, `DndFeature` | Primeiro sistema implementado; multiclasse exige consultar classes individualmente; grimório cresce e é filtrado |
| Tormenta, Cthulhu, Ordem, Star Wars, Cyberpunk | Colunas `Json` | Sempre lidos e gravados como bloco inteiro junto com a ficha; nenhuma consulta filtra por perícia ou item isolado |

O custo é real: as fichas em JSON não podem ser consultadas por campo interno
(“quantos personagens têm a perícia Furtividade?”). O benefício é que
adicionar um sistema novo custa **uma tabela**, não seis — o que viabilizou
chegar a seis sistemas no prazo. O Cyberpunk, o último, confirmou a conta: uma
tabela de ficha e as sete de campanha, sem tocar nas outras.

**Limite da escolha:** se o trabalho evoluir para relatórios ou busca por
conteúdo de ficha, os cinco sistemas em JSON precisarão migrar para o formato
relacional de D&D.

### 3.3 `Json` nativo, não texto

As colunas de bloco usam o tipo `Json` do Prisma (JSONB no Postgres), não
`String` com JSON serializado. Isso dá validação no banco, evita
`JSON.parse`/`stringify` espalhados pela aplicação e abre a porta para operadores
JSONB no futuro.

O acesso é centralizado em dois helpers ([`characterTransfer.ts`](../src/lib/characterTransfer.ts)):

```ts
parseJsonField<T>(raw, fallback)   // leitura tolerante a dado corrompido
toJsonFieldOrNull(v, maxBytes)     // escrita com teto de tamanho
```

`parseJsonField` ainda aceita `string` por compatibilidade com linhas anteriores
à migração `20260917120000_json_columns`, que converteu 48 colunas com
`ALTER … USING ::jsonb` preservando os dados.

> **Armadilha registrada:** o `prisma migrate` gera `DROP COLUMN` + `ADD COLUMN`
> para essa mudança de tipo, o que **apagaria todos os dados**. A migration foi
> escrita à mão com cast `USING`.

### 3.4 Índices

O Postgres não cria índice de chave estrangeira sozinho, e o schema passou muito
tempo com dois índices em mil linhas. A migration
`20260924170000_add_character_indexes` acrescentou seis:

```prisma
@@index([userId, updatedAt(sort: Desc)])   // Character — listagem do jogador
@@index([systemId])                        // Character — FK sem índice
@@index([sheetId])                         // DndClass, DndSpell, DndEquipment, DndFeature
```

O composto de `Character` cobre o filtro e a ordenação da listagem numa varredura
só. `DndSkill` ficou de fora porque o `@@unique([sheetId, skillName])` já dá um
índice com `sheetId` no prefixo.

**Honestidade sobre o ganho:** com o volume atual o planner continua escolhendo
varredura sequencial — ler uma página de heap é mais barato que índice + heap. Os
índices entraram por **escalabilidade**, validáveis com carga sintética, e **não
eram a causa** da lentidão que motivou a investigação; essa era a ausência de
fronteira de Suspense e de prefetch na navegação (§9).

### 3.5 Campanhas: configuração como dado

A área do Mestre tem a mesma mecânica nos seis sistemas (listar, criar, editar,
gerenciar sub-recursos) e varia só na configuração. Essa variação vive em
[`registry.ts`](../src/lib/campaign/registry.ts):

```ts
export const CAMPAIGNS: Record<SystemKey, CampaignConfig> = {
  cthulhu: {
    slug: "cthulhu",
    storyRelation: "cthulhuStory",
    enumFields: { era: ["1920s", "modern", "outro"] },
    resources: {
      npcs:     { delegate: "cthulhuNpc", relation: "cthulhuNpcs", fields: [...] },
      insanity: { delegate: "cthulhuInsanityRecord", relation: "cthulhuInsanity", … },
      …
    },
  },
  …
};
```

Com isso, **4 rotas genéricas** em `/api/campaigns/[system]/…` atendem os seis
sistemas, no lugar das 20 rotas duplicadas anteriores. O campo `fields` é uma
*whitelist*: só o que está listado pode ser gravado, o que fecha a porta para
escrita de campos arbitrários.

A resposta da API é **normalizada** — o front recebe `npcs`, `combatants`,
`story`, nunca `dndNpcs` ou `ordemStory`. A UI não conhece os nomes de relação
do Prisma.

**Dívida reconhecida:** o banco ainda tem seis tabelas por sistema (`DndNpc`,
`TormentaNpc`, …) onde caberiam seis tabelas com uma coluna discriminadora. A
camada de aplicação já está unificada; a do banco não.

---

## 4. Fluxo de criação de ficha

Três caminhos, atendendo perfis diferentes de usuário:

```
                    ┌─ Deixe-me Criar ──→ assistente passo a passo
/dashboard/<s>/new ─┼─ Crie Para Mim ──→ geração automática
                    └─ Importar JSON ──→ ficha exportada antes
```

### 4.1 Assistente passo a passo

Etapas por sistema (o vocabulário acompanha o sistema — “origem” em Ordem,
“planeta” em Star Wars):

| Sistema | Etapas |
|---|---|
| D&D 5e | Raça → Classe → Antecedente → Atributos → Descrição → Equipamento → Magias → Revisão |
| Tormenta 20 | Raça → Classe → Deuses → Origem → Atributos → Magias → Equipamento → Descrição → Revisão |
| Ordem Paranormal | Atributos → Origem → Classe → *(Rituais)* → Perícias → Equipamento → Conceito → Revisão |
| Call of Cthulhu | Atributos → Perícias → Antecedentes → Equipamento → Revisão |
| Star Wars | Espécie → Planeta → Classe → Atributos → Perícias → Caminho → Descrição → Revisão |
| Cyberpunk RED | Papel → Atributos → Perícias → Caminho de Vida → Equipamento e Ciberware → Revisão |

A ordem não é a mesma em todos porque acompanha a **dependência das regras de
cada sistema**: em D&D a raça define bônus de atributo, então vem antes dos
Atributos; em Ordem os atributos são comprados livremente e vêm primeiro. A
etapa *Rituais* da Ordem é **condicional** — só aparece quando a classe
escolhida é Ocultista:

```ts
const steps = useMemo<StepDef[]>(() => {
  if (data.classId === "ocultista") {
    return [...STEPS_BASE.slice(0, 3), STEP_RITUAIS, ...STEPS_BASE.slice(3)];
  }
  return STEPS_BASE;
}, [data.classId]);
```

O estado vive num único objeto `WizardData` no componente do assistente; cada
etapa recebe uma fatia e devolve um `patch`. O avanço é bloqueado por
`canAdvance`, que checa as exigências da etapa — é aqui que o software impede a
ficha inválida.

**O conteúdo didático fica no ponto da decisão**, não num manual à parte:
descrição de cada atributo, mapa das 18 perícias e seus atributos governantes,
custo de compra por pontos, idade adulta e longevidade de cada raça, progressão
nível a nível de cada classe.

### 4.2 Geração automática

`generateLevel1Build()` sorteia todas as escolhas respeitando as restrições da
classe e da raça; `buildAutoLevelPlan()` aplica a progressão até o nível pedido.

A garantia de que o resultado é sempre jogável é **testada**, não afirmada:
[`tests/auto-generate.test.ts`](../tests/auto-generate.test.ts) roda a geração 60
vezes por asserção e verifica que a raça existe, a classe existe, os atributos
seguem o array padrão, as perícias pertencem à lista da classe e não se repetem.

### 4.3 Importação

Ficha exportada em JSON (`rpglab.<sistema>.v1`). Como o arquivo vem do usuário,
[`characterImport.ts`](../src/lib/characterImport.ts) valida em camadas: sessão →
tamanho do corpo → formato do envelope → **domínio de cada campo**.

```ts
level: intIn(s.level, 1, MAX_LEVEL, 1),   // recusa 99999
str:   intIn(s.str, 1, 30, 10),           // recusa 999999
skills: toJsonFieldOrNull(s.skills ?? {}) // recusa payload inflado
```

Valor fora da faixa é **recusado com 400 e mensagem explicativa**, não truncado
em silêncio — o usuário precisa saber que o arquivo tem problema.

---

## 5. Adaptação das regras, sistema a sistema

Esta seção é o núcleo acadêmico: o que foi implementado, o que foi simplificado,
e o critério.

**Critério geral aplicado:** implementar integralmente tudo que afeta a
**criação e a evolução da ficha**; representar de forma assistida o que afeta o
**jogo em mesa** (rolagens, condições); omitir o que pertence à **narrativa do
Mestre** e não tem representação na ficha.

### 5.1 Dungeons & Dragons 5e

**Base:** SRD 5.1 (CC BY 4.0), revisão de **2014** — não a de 2024. A diferença
importa: nesta versão os bônus de atributo vêm da raça, não do antecedente.

Conteúdo: 9 raças (9 sub-raças), 12 classes (41 subclasses), 13 antecedentes,
206 magias, 217 monstros no bestiário do Mestre.

Implementado fielmente:

- Bônus de proficiência pela tabela de Avanço de Personagem (+2 a +6)
- PV por nível pelo valor fixo (média do Dado de Vida arredondada para cima)
- Compra por pontos e array padrão `[15,14,13,12,10,8]`
- Defesa sem Armadura de Bárbaro (10+DES+CON) e Monge (10+DES+SAB)
- Tenacidade Anã (+1 PV por nível para o Anão da Colina)
- Melhoria de Valor de Habilidade com teto 20, incluindo os níveis extras de
  Guerreiro (6, 14) e Ladino (10)
- Espaços de magia por círculo, inclusive a tabela de multiclasse
- Constituição não governa perícia alguma (regra explícita do livro)

**Simplificações assumidas:**

| Item | Decisão | Motivo |
|---|---|---|
| **Talentos (Feats)** | Não implementados — no ASI, só distribuição de atributo | Regra opcional no livro; cada talento é um caso especial com efeito próprio, e o conjunto multiplicaria a superfície de regras sem ampliar a cobertura de criação |
| **Multiclasse** | Implementada na **evolução** (escolher classe nova ao subir de nível, com pré-requisito de atributo, proficiências parciais e espaços de magia combinados). Não oferecida na **criação** | O assistente atende quem não conhece o sistema; multiclassear no 1º nível é decisão avançada e não existe na regra oficial |
| **Magias** | 206 magias catalogadas, não o SRD inteiro | Priorizadas as de círculo baixo, as mais usadas na faixa de nível típica de mesa |
| **Conjuração detalhada** | Componentes e ritual exibidos como texto, sem simulação | Pertencem à mesa, não à ficha |

### 5.2 Tormenta 20 (Jogo do Ano + Ameaças de Arton)

**Refeito do zero** a partir do *Livro Básico — Jogo do Ano* e do suplemento
*Ameaças de Arton*, depois de uma revisão externa (um jogador experiente de
Tormenta) apontar que a versão anterior seguia uma edição antiga e copiava a
convenção de atributos do D&D.

Conteúdo: 42 raças (16 do básico, 26 do Ameaças, com o Golem redefinido pelo
suplemento e seus chassis), 14 classes com progressão 1–20, 35 origens, 20 deuses
com 4 poderes concedidos cada, 205 magias (198 + 7 do Ameaças), poderes gerais e
de classe, 35 condições e 507 criaturas no bestiário (80 + 427).

| Regra | Como ficou |
|---|---|
| **Atributos** | O valor é usado direto, sem modificador; começa em 0. Compra de 10 pontos com custo não linear (−1 devolve 1; 1, 2, 3 e 4 custam 1, 2, 4 e 7) ou rolagem do livro. Fichas antigas foram convertidas pela migration `20261130120000_tormenta_jda_atributos` (10 → 0, 14 → 2). |
| **Raça** | `applyRaceAttrs` soma os ajustes de verdade, inclusive escolhas ("+1 em três atributos"), variantes, chassis e tamanho do Golem. |
| **Perícias** | Metade do nível + atributo + treino (+2 / +4 / +6 por patamar). |
| **Deuses** | Passo próprio na criação. Devoto ganha 1 poder concedido; Clérigo, Druida e Paladino, 2. `podeSerDevoto` valida raça e classe. |
| **Magias** | A escola é o critério de busca: Bardo e Druida escolhem 3 escolas e veem todas as magias da tradição nessas escolas até o círculo permitido (`spellsBy`). |
| **Condições** | Têm efeitos estruturados e **mudam a ficha**: Defesa, Reflexos, ataques, perícias, deslocamento e custo de PM. |
| **Acúmulo de efeitos** | `resolveCondicoes` (`effects.ts`): efeitos iguais não somam, vale o mais severo (vulnerável −2 + desprevenido −5 = −5); repetir uma condição a agrava (fatigado → exausto → inconsciente), com aviso na tela. |

**Mestre:** aba **Rodadas** (iniciativa, turno, rodada, condições com duração
que expiram sozinhas e Defesa efetiva de cada combatente), guia com a regra de
acúmulo e uma calculadora, bestiário com ficha completa no formato do livro e
botão para levar a criatura às Rodadas, e a visão do grupo com poderes, magias e
itens de cada jogador.

**Validação no servidor:** `validateCreation` refaz todas as contas da criação
(pontos, escolhas de raça, deus, número de poderes, magias permitidas) e
recusa o que não bate; um teste gera 180 personagens automáticos e confere que
todos passam.

Simplificações: suplemento *Deuses de Arton* não incluído; itens mágicos,
melhorias e materiais especiais ficam de fora; pré-requisitos em texto livre de
poderes (`req.other`) são exibidos, não validados.

### 5.3 Call of Cthulhu 7e

Conteúdo: 52 perícias, 20 ocupações; eras 1920, moderna e livre.

Implementado com fidelidade alta — é o sistema mais mecanicamente autocontido:

- Atributos percentuais, com `3d6×5` e `(2d6+6)×5` conforme o atributo
- Perícias com valor cheio, metade e um quinto
- PV = (CON+TAM)/10, PM = POD/5
- Bônus de Dano e Corpo pela tabela FOR+TAM
- MOV comparando FOR e DES com TAM, com penalidade por idade a partir dos 40
- Modificadores de idade, incluindo a redução do investigador jovem
- Níveis de sucesso (normal / bom / extremo), crítico e falha crítica
- Sanidade, com registro de fobias e manias na área do Guardião

Os **dados de bônus e de penalidade** (pág. 91) são a forma como o Guardião
ajusta um teste: um dado de dezenas a mais por nível, com um único dado de
unidades valendo para todas as leituras — o bônus fica com a menor, a penalidade
com a maior, e um de cada se anula. Por isso a ficha representa a regra inteira
num número só, de −2 a +2.

**Fase de Desenvolvimento implementada:** a perícia usada com sucesso fica
marcada, e ao fim da sessão `rollImprovement` ([data.ts:226](../src/lib/cthulhu/data.ts))
rola a melhoria de cada marcada — `runDevelopment` aplica o ganho e limpa as
marcações.

**Simplificações:** combate tático não simulado — a ficha oferece as rolagens, a
resolução é do Guardião.

### 5.4 Ordem Paranormal

Conteúdo: 82 rituais, 26 origens, 3 classes com trilhas.

Implementado: progressão por **NEX** (5% a 99%) com os marcos oficiais — aumento
de atributo em 20/50/80/95, poder de classe em 15/30/45/60/75/90, grau de
treinamento em 35 (veterano) e 70 (expert), trilha em 10 com poderes automáticos
em 40/65/99, Versatilidade em 50, e liberação de círculo de ritual em 25/55/85
para o Ocultista. A quantidade de perícias melhoradas escala com Intelecto.

Também: PV/PE/Sanidade por classe e NEX, Defesa, patente, prestígio, e a
mecânica de **Membrana** na área do Mestre com os cinco estados e seus efeitos.

**Simplificações:** rituais catalogados com custo e descrição, sem automação de
efeito; itens com modificações e maldições como dados, sem cálculo automático de
categoria.

### 5.5 Star Wars: Além da Fronteira (autoral)

Sistema **de autoria própria**, criado para este trabalho. Regras completas em
[`StarWars-Teste/`](../StarWars-Teste/): **18 documentos numerados** (`00` a
`17`) mais **18 fichas de classe** em `Classes/`, uma por classe implementada.
O que era material de processo — desenho antigo de progressão, estudo de
alternativa e um arquivo *derivado* do código — foi separado em
[`rascunho/`](../StarWars-Teste/rascunho/), com um aviso dizendo que não é
especificação. A distinção importa: um documento gerado a partir do código não
pode ser usado para justificar o código.

Conteúdo: 35 espécies, 18 classes, 28 planetas, 26 perícias, 50 poderes gerais,
129 criaturas no bestiário.

Mecânicas próprias implementadas:

- **Pool de dados por atributo** — atributo ≥2 rola N dados pegando o maior;
  ≤0 rola com desvantagem, pegando o menor
- **Três pools de recurso**: PV, PE (Energia da Força) e PP (Pontos de Poder)
- **Graus de perícia** em seis níveis (inexperiente → mestre), em vez de
  proficiência binária
- **Habilidade Natal** por planeta, com escolha do jogador quando há mais de uma
  opção
- **Multiclasse real**, com teto por classe e pré-requisito de perícias expert
- **Caminho da Força** (luz / neutro / sombrio) e formas de sabre
- **Classes de Profecia** desbloqueáveis por senha, como conteúdo secreto que o
  Mestre libera

**Teto de nível, e por que ele é alto.** `MAX_LEVEL` é **2000**, com
`CLASS_LEVEL_CAP` de **40** por classe ([leveling.ts:11](../src/lib/starwars/leveling.ts)).
Os dois números existem juntos de propósito: cada classe satura em 40, e a
progressão além disso só continua por níveis **bônus** — o sentinela
`BONUS_LEVEL_ID`, que conta para o nível total e para a evolução geral, mas não
pertence a classe nenhuma e por isso não concede PV, PE nem habilidade de
arquétipo. É o que permite campanhas muito longas sem que multiclassear vire a
única forma de continuar subindo, e sem inflar o poder de arquétipo junto.

Por ser autoral, aqui não há questão de fidelidade — a implementação **é** a
especificação. O risco correspondente é o oposto: não existe fonte externa para
conferir o balanceamento. O rascunho separado diverge do código em pontos de
progressão (fala em 23 classes e desbloqueio no nível 30; o implementado são 18
classes e o esquema de nível bônus acima) — e é por isso que está marcado como
rascunho. **O código é a fonte**; aquilo é registro de processo.

> **Regra vigente** (`00-indice.md` e `04-caminho-classe.md`, alinhados ao
> código): **18 classes** (13 comuns, das quais 3 ligadas à Força, mais 3 de
> Caminho liberadas com nível 20 numa classe-base da Força, e 2 de Profecia) e
> nível máximo **2000**.

### 5.6 Cyberpunk RED

**Base:** livro básico de Cyberpunk RED e o suplemento *Black Chrome*. O
último sistema implementado, e o único cujas regras foram extraídas dos livros
em PDF já com o resto da arquitetura pronta.

**Método de transcrição.** O texto dos PDFs foi extraído e virou uma
especificação com referência de página. Os pontos ambíguos foram reconferidos no
livro antes de virar código: o Teste de Morte passa só com rolagem **estritamente
menor** que CORPO (*"If you roll under your BODY, you live"*), e
o ataque corpo a corpo ignora metade do SP arredondando para cima. Item cuja
tabela saiu embaralhada no PDF e não pôde ser confirmado (parte do Black Chrome)
**ficou de fora** em vez de ser estimado.

**Conferência por soma.** Duas checagens viraram teste e funcionam como prova
de que a transcrição está certa:

- o pacote de perícias de cada um dos dez papéis soma **exatamente 86 pontos**,
  com as perícias ×2 contadas em dobro;
- a perda de Humanidade do ciberware inicial de cada papel bate com o total
  impresso no livro (9, 14, 14, 12, 12, 10, 10, 12, 16, 14).

Conteúdo: 10 papéis, 10 STATs, 66 perícias, 54 armas, 22 armaduras, 94 itens de
ciberware, 71 de equipamento geral, 15 programas e 12 Black ICE de NET, 22
ferimentos críticos e 10 fichas de NPC para o bestiário do Mestre.

Implementado e testado ([`rules.ts`](../src/lib/cyberpunk/rules.ts), 98 testes):

- PV = 10 + 5 × ⌈(CORPO + VONTADE) / 2⌉, conferido contra a tabela do livro
- Ferimento grave abaixo de ⌈PV / 2⌉; Teste de Morte com penalidade cumulativa
- Humanidade = EMP × 10, e o **EMP atual calculado** a partir da Humanidade
  restante — não gravado, porque alguns valores impressos no livro não batem com
  a regra do próprio livro
- Armadura: SP pela metade contra corpo a corpo, ablação de 1 SP por acerto que
  penetra
- Crítico em dois ou mais 6 no dado de dano, com +5 de dano
- d10 que explode no 10 e implode no 1
- DV de tiro por tipo de arma e distância, e de rajada
- Custo de Pontos de Melhoria: 20 × novo nível (perícia), 40 × (perícia ×2),
  60 × (Grau do Papel)

**Criação nos três métodos do livro.** Streetrat (tabela do papel), Edgerunner
(1d10 **uma vez** por atributo, e os valores travam — p. 77) e Pacote Completo
(62 pontos de STAT entre 2 e 8, 86 de perícia). O Caminho de Vida aceita rolar,
escolher da tabela ou escrever à mão, porque o livro permite (p. 43–44); a origem
cultural fica só entre rolar e escolher, pois define o idioma inicial. O
equipamento é um carrinho com orçamento do livro — 500 eb no Streetrat e
Edgerunner (p. 98), 2.550 eb no Pacote Completo (p. 104) — e mostra a perda de
Humanidade e o EMP resultante antes de confirmar.

**Não há nível de personagem.** A evolução é peça por peça, com Pontos de
Melhoria dados pelo Mestre. Atributos não sobem com pontos.

**Simplificações:** lifepath específico de cada papel, golpes de artes marciais,
arquitetura de NET, PV de cobertura e os suplementos *Danger Gal Dossier* e
*Interface RED* não foram implementados.

---

## 6. Vínculo Mestre↔Jogador

A ficha do jogador e a mesa do Mestre eram dois mundos separados: o Mestre
redigitava os personagens à mão. O vínculo fecha essa lacuna **pelo link**, sem
convite e sem cadastro de membro.

O fluxo tem três passos e uma direção só:

1. O jogador escolhe se o mestre será **visualizador** ou **editor** e recebe um
   link (`/s/<token>`). Pode regerar o token — o link anterior para de resolver — ou
   desligar o compartilhamento.
2. Quem abrir o link, **logado**, escolhe uma campanha **sua, do mesmo sistema**,
   e anexa a ficha.
3. A ficha aparece na aba *Grupo* da campanha. O visualizador lê o resumo; o
   editor também abre a ficha completa e a altera.

Toda rota que grava numa ficha pergunta a `canEditSheet`
([`party/access.ts`](../src/lib/party/access.ts)): passa o dono, ou o dono de uma
campanha com vínculo `canEdit`. Apagar, duplicar, exportar e compartilhar
continuam só do jogador. Como jogador e mestre podem estar na mesma ficha, cada
lado anota quando gravou, e a tela do outro avisa e oferece atualizar
([`SheetAccess.tsx`](../src/components/party/SheetAccess.tsx)).

**Por que link e não convite.** `CampaignMember` modelava convite de usuário à
campanha e nunca foi usado (0 linhas em produção). O que o Mestre precisa é da
*ficha*, não do *usuário* — que é exatamente o que `CampaignCharacter` já
modelava. A migração `20260917180000_party_link` removeu `CampaignMember`, deu a
`Campaign.ownerId` a chave estrangeira que faltava, e acrescentou `linkedAt` mais
os índices das duas direções de consulta.

**Uma ficha, seis sistemas, uma tela.** O Mestre vê fichas dos seis sistemas na
mesma aba. Em vez de renderizar seis fichas completas,
[`party/summary.ts`](../src/lib/party/summary.ts) reduz cada sistema a uma forma
comum — vitais, atributos, estatísticas, perícias — e a UI é uma só.

**Garantias do compartilhamento** (todas no servidor, não na tela):

| Risco | Guarda |
|---|---|
| Link adivinhado | Token é UUID v4 (122 bits aleatórios), tanto no valor inicial (`@default(uuid(4))`) quanto ao regerar (`randomUUID()`); ficha não pública devolve 404 |
| Enumeração de fichas | Token inválido e ficha fechada devolvem **a mesma** resposta — não revelamos qual dos dois é |
| Ficha em campanha alheia | `campaign.ownerId !== viewerId → 404` |
| Ficha em sistema errado | `campaign.systemId !== character.systemId → 409`, checado no servidor e não só na lista de campanhas |
| Mestre editando sem permissão | `canEditSheet` exige o vínculo `canEdit`; desvincular apaga o vínculo, nunca a ficha |
| Link antigo ganhando poder | Trocar a permissão do link sorteia um token novo |
| Revogação | O jogador muda ou remove o acesso de cada campanha, e o link é trocado junto. Só desligar o link não derruba vínculos: ele **concede** o acesso, não o mantém |

---

## 7. Segurança

Três invariantes, todas verificadas em teste ou em smoke test:

**1. Identidade nunca vem do cliente.** `userId` sai da sessão e `systemId` é
resolvido pelo slug no servidor ([`apiAuth.ts`](../src/lib/apiAuth.ts)). O corpo
da requisição não é fonte de identidade.

```ts
const ctx = await authedSystemContext("dnd");
if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });
// ctx.userId / ctx.systemId — confiáveis
```

**2. Escrita sempre por whitelist, com teto.** Nem nome de campo nem nome de
tabela vêm do cliente sem passar pelo registro (`pickFields`, `cfg.delegate`).
A lista diz *quais* campos entram; o teto por campo (`LIMITS`, o mesmo da
importação de ficha) diz *quanto* cabe em cada um — sem ele, a whitelist aceita
um NPC com 5 MB de nome. Campo acima do teto devolve 400.

Isso vale nos **dois** caminhos de escrita, e por um tempo valeu só em um. A
importação de ficha sempre validou faixa e tamanho; o `PATCH` — que é o caminho
usado toda vez que alguém edita — só conferia `Number.isFinite`, e portanto
aceitava `level: 999999`, `pvMax: 1e9` e um `portraitUrl` de qualquer tamanho (o
redimensionamento para 400px é feito no navegador, e nada no servidor o exigia).
As guardas vivem hoje em [`sheetPatch.ts`](../src/lib/sheetPatch.ts), e a faixa
de cada campo sai da regra do próprio sistema: NEX de 5 a 99 na Ordem,
percentuais até 99 no Cthulhu, `MAX_LEVEL` importado de cada `leveling.ts`.
Vital **atual** aceita negativo, porque o personagem pode estar morrendo; máximo,
não. Fora da faixa **recusa** em vez de grampear calado: grampear grava um valor
que o usuário não pediu e ele só descobre depois.

**3. Toda leitura confere dono, sem revelar o que existe.** Nas rotas de API,
**404 antes de 403** — responder 403 para um id inexistente contaria ao visitante
que aquele personagem existe. As páginas de ficha faziam o oposto por descuido:
buscavam por id e redirecionavam quando o dono não batia, o que distinguia
"alheia" de "inexistente". Hoje filtram por dono na própria consulta
(`findFirst({ where: { id, userId } })`) e devolvem 404 nos dois casos.

A única exceção é deliberada e estreita: a ficha compartilhada por link, lida ou
editada pelo Mestre conforme o jogador escolheu, sob as guardas da seção 6.

Senhas com bcrypt (custo 12). E-mail normalizado para minúsculas tanto no
cadastro quanto no login — caso contrário `Pedro@x.com` cria um registro que o
próprio dono não consegue acessar. Cookies de sessão `HttpOnly` e
`SameSite=Lax`; nenhum SQL cru no código da aplicação.

**Confirmação de e-mail** ([`emailCode.ts`](../src/lib/emailCode.ts)). O primeiro
login manda um código de seis dígitos e só libera a sessão com ele. O código vale
dez minutos, é guardado como HMAC e aceita dez tentativas por hora, contadas no
banco. Ele é conferido dentro do próprio login, então só quem já acertou a senha
consegue pedir ou testar um código. Sem as variáveis `EMAIL_*`, a confirmação
fica desligada.

**Token de compartilhamento.** O valor inicial nascia de `cuid()`. Tokens reais
mostram a estrutura — `cmvpiubn7|0001|gkd8|8gxu8g5u` —: tempo, contador e
impressão da máquina **iguais entre fichas do mesmo servidor**, com só os
últimos oito caracteres variando, uns 41 bits. Regerar já usava
`randomUUID()`, mas o valor inicial é o que quase todo mundo usa. Passou a
`uuid(4)`, 122 bits.

**Limite de tentativas** ([`rateLimit.ts`](../src/lib/rateLimit.ts)). Medido
antes de escrever: vinte senhas erradas seguidas, nenhum bloqueio. Hoje o login
para na **décima tentativa em 15 minutos, contada por e-mail** — um ataque
distribuído troca de endereço, mas continua mirando a mesma conta — e zera
quando o login dá certo. O cadastro aceita **20 por hora por IP**, e não 5:
limitar por IP pune rede compartilhada, e numa sala de aula todos saem pelo
mesmo endereço. **Limitação declarada:** a contagem vive na memória do processo,
e na Vercel cada instância tem a sua. Isso atrasa um ataque, não o impede; a
forma completa usa armazenamento compartilhado (Redis). Está escrito no próprio
arquivo, para não ser confundido com proteção completa.

**Cabeçalhos** ([`next.config.ts`](../next.config.ts)): `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy:
strict-origin-when-cross-origin` (o caminho da ficha carrega o id do
personagem, que vazava inteiro no `Referer` de links externos),
`Permissions-Policy` negando câmera, microfone e localização, e HSTS de dois
anos.

**Segredos.** `.env` nunca foi versionado (`.gitignore` cobre `.env*`, exceto
`.env.example`, que tem os valores vazios), e não há credencial em nenhum ponto
do histórico do git. A URL do banco de produção não fica no `.env` local, de
propósito, para nenhum comando de teste escrever em produção por engano.

---

## 8. Acessibilidade

A meta adotada é **WCAG 2.1 nível AA**, e a estratégia é a mesma das regras de
RPG: o que pode ser verificado por máquina fica sob verificação automática, para
não depender de inspeção manual a cada tela nova.

**Markup — ESLint.** `eslint-config-next` registra o plugin `jsx-a11y` mas liga
só um punhado de regras; a configuração do projeto ativa o conjunto recomendado
inteiro — rótulo em controle, alternativa textual, papel ARIA válido, elemento
interativo alcançável por teclado.

```js
// eslint.config.mjs — só as regras: redeclarar o plugin quebra a configuração
{ rules: jsxA11y.flatConfigs.recommended.rules },
```

Uma regra foi desligada com justificativa registrada no próprio arquivo:
`jsx-a11y/no-autofocus`. Ela mira o autofoco no carregamento da página, que rouba
o contexto de quem usa leitor de tela; aqui os 25 usos estão em formulários e
diálogos montados **depois** de um clique explícito, onde levar o foco ao
primeiro campo é o que a WCAG 2.4.3 (Ordem de Foco) pede.

**Cor — teste.** Lint lê markup e não enxerga cor, então o contraste é verificado
por cálculo em `tests/contraste.test.ts` (seção 10).

**Foco visível (WCAG 2.4.7).** Os cartões de personagem mostram o botão de
opções só no hover (`opacity: 0` fora dele). Como `hovered` vinha apenas de
`onMouseEnter`, quem chegava no botão com Tab o encontrava **focado e
invisível** — falha que nem o `jsx-a11y` (lê markup) nem o teste de contraste
(lê cor) detectam. O cartão passou a acender também no foco, com
`onFocusCapture`/`onBlurCapture`, para que o foco de qualquer filho conte.

**Teclado.** Controles clicáveis viraram `<button>`, com uma exceção estrutural:
cabeçalhos de painel que já contêm botões dentro — botão dentro de botão é markup
inválido. Os cartões de personagem **deixaram** esse padrão: eram
`<div role="link">` com `router.push` e passaram a ser uma âncora esticada
(`position:absolute; inset:0`) sob o conteúdo, com o menu de opções acima dela.
Link simulado por `role` não dá prefetch, nem "abrir em nova aba", nem o
comportamento de teclado que o navegador já traz de graça.
Nesses outros casos o padrão continua sendo `role="button"` + `tabIndex={0}` + o handler de
[`a11y.ts`](../src/lib/a11y.ts), que dá ao teclado o que o mouse já tinha
(WCAG 2.1.1):

```ts
export function activateOnKey(action: () => void) {
  return (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault(); // Espaço rolaria a página
    action();
  };
}
```

Os `<div onClick>` restantes são `role="presentation"` que apenas interrompem a
propagação do clique — não são alvos interativos e não precisam de foco.

**O que não está coberto:** navegação com leitor de tela real e a experiência das
cenas 3D não foram auditadas manualmente; a verificação automática cobre markup e
contraste, não fluxo percebido.

---

## 9. Desempenho

A investigação começou por uma queixa concreta: abrir a lista de personagens e
abrir uma ficha demoravam, e o clique não dava sinal nenhum. **O diagnóstico foi
medido antes de qualquer otimização**, e o resultado contrariou a primeira
hipótese — não era consulta lenta.

**O que de fato causava.** Não existia nenhuma fronteira de Suspense no projeto,
e os cartões de personagem não eram links: eram `<div role="link">` com
`router.push`. Sem âncora, o Next não faz prefetch, então nada era buscado
enquanto o cartão estava na tela; todo o trabalho começava no clique.

**O que não resolveu, e por quê fica registrado.** A primeira tentativa foi um
`loading.tsx` em `/dashboard`. Deu feedback imediato e criou um problema pior: a
documentação do Next avisa que uma fronteira alta na árvore faz a página inteira
cair para um esqueleto em vez de fazer streaming granular — e aquele cobria dez
rotas, inclusive três síncronas que não tocam o banco. O esqueleto não batia com
a tela real e o salto de volta incomodava mais que a espera. Foi removido.

**O que resolveu.** Os cartões viraram âncora esticada sobre o cartão. O prefetch
passa a acontecer sozinho e, quando a rota já foi pré-carregada, o estado de
pendência é pulado — não há nada para piscar. O sinal de espera virou uma barra
fina no cartão clicado, com 120ms de atraso: navegação rápida termina antes e não
mostra nada.

**Peso no cliente.** As listas pediam a ficha completa de cada personagem —
perícias, rituais, armas, anotações, tudo em coluna `Json` — para desenhar um
cartão de seis campos; passaram a usar `select`. Na ficha, o modo Jogar, os
modais e os painéis de catálogo carregam sob demanda, e o Tormenta resolve os
nomes de raça, classe, origem, divindade e magias **no servidor**, passando
strings prontas em vez de levar ~86 KB de catálogo ao navegador.

> **Decisão registrada:** cogitou-se mover os catálogos de regra para o banco.
> Medido, pioraria: 1 consulta por ficha viraria 3 a 13 contra um Neon com
> *scale-to-zero*, os 122 pontos de busca síncrona virariam assíncronos, e 231
> dos 238 blocos de teste passariam a exigir Postgres com seed — ou duplos de
> catálogo, e aí o teste deixa de verificar a regra real. A decisão de §1,
> "regras são dados tipados", permanece.

**Limite da medição:** o build desta versão do Next não imprime o tamanho por
rota, então o ganho de bundle está argumentado por leitura de import e pelo
manifesto de módulos sob demanda, não por bytes. Medir FCP/LCP exige navegador e
não está coberto pelos testes automáticos.

---

## 10. Testes

Quatro camadas, cada uma enxergando o que a outra não enxerga:

| Camada | Ferramenta | Quantidade | Exige |
|---|---|---|---|
| Regras | Vitest | **406** em 15 arquivos | nada |
| Ponta a ponta | Vitest + HTTP | **87** em 2 arquivos | servidor e banco |
| Layout | Playwright | **129** medições | servidor, banco e navegador |
| Estática | `tsc` + ESLint (`jsx-a11y`) | — | nada |

> O 406 é o que o Vitest executa e reporta. No código estão escritos **347
> blocos** `it`/`test`; alguns são `it.each`, que o Vitest expande em um teste
> por linha da tabela. As duas contagens estão certas, por caminhos diferentes —
> quem reconferir com `grep` vai achar 347.

| Arquivo | Cobre |
|---|---|
| `dnd-leveling.test.ts` | Proficiência, PV por nível, XP, ASI com teto, espaços de magia |
| `cthulhu-rules.test.ts` | PV/PM, bônus de dano, MOV, modificadores de idade, faixa das rolagens, dados de bônus e penalidade |
| `tormenta-ordem-rules.test.ts` | Vitais T20, atributo-chave, bônus racial; marcos de NEX da Ordem |
| `starwars-rules.test.ts` | Pool de dados, atributos por espécie, vitais, Habilidade Natal |
| `cyberpunk-rules.test.ts` | 98 testes: PV pela tabela, Teste de Morte estrito, SP contra corpo a corpo, ablação, crítico, d10 que explode, DV de tiro e rajada com os exemplos do livro, custos de PM, Pacote Completo 62/86, e integridade dos dados (pacotes somando 86, Humanidade inicial batendo com o livro) |
| `cyberpunk-play.test.ts` | Guardas de escrita da ficha, registro de campanha e resumo para o Mestre |
| `auto-generate.test.ts` | Geração automática produz ficha válida nos 5 sistemas anteriores (60 execuções por asserção); a do Cyberpunk (`generateEdgerunner`, dez papéis nos dois métodos) é testada em `cyberpunk-rules.test.ts` |
| `character-transfer.test.ts` | Guardas de importação: faixa, tamanho, tipo, JSON corrompido |
| `party-summary.test.ts` | Normalização da ficha para a visão do Mestre nos 6 sistemas |
| `tormenta-play.test.ts` | Mesa do T20: crítico por margem/multiplicador, dano por tipo de arma, descanso, limiar de morte, pontos temporários, custo de magia |
| `cthulhu-play.test.ts` | Mesa do CoC: níveis de sucesso de `resolveCheck` nas fronteiras exatas, dano de arma com Dano Extra, aprimoramento de perícia |
| `ordem-play.test.ts` | Mesa da Ordem: grau de treinamento e regra do maior/pior, defesa, limite de PE por NEX, estados de sanidade e vida, carga e proteção |
| `starwars-play.test.ts` | Mesa do SW: escala de dano por nível, PP por turno, tabela de bônus por grau de perícia |
| `dnd-play.test.ts` | Mesa do D&D: CA por tipo de armadura com teto de Destreza, espaços de magia por círculo e multiclasse, truques e magias conhecidas, condições e exaustão |
| `contraste.test.ts` | Contraste dos tokens de cor de `globals.css` contra os limiares da WCAG 2.1 AA |

A ênfase é deliberada: **testar as regras**, que é onde um erro passa
despercebido — um bônus de proficiência errado não quebra a tela, só entrega um
personagem inválido. Os seis arquivos `*-play.test.ts` cobrem a mecânica das
áreas de mesa, que é a parte demonstrada ao vivo; os testes atacam as fronteiras
(o valor exato do limiar, o valor logo abaixo, zero, o máximo) em vez do caso
feliz, e onde há `Math.random` afirmam o invariante em laço.

**O que continua sem teste de regra, e é buraco conhecido:** descanso, dados de
vida gastos e resistência à morte do D&D estão implementados dentro de
`dnd/[id]/PlayMode.tsx`, não em `src/lib/dnd/` — não há função pura equivalente
para chamar. Cobrir isso exige extrair a lógica para a camada de regra primeiro,
e essa extração não foi feita.

Dois casos fogem desse molde de propósito:

- **`contraste.test.ts`** existe porque *lint* de acessibilidade lê markup e não
  enxerga cor. O teste lê os tokens do próprio `globals.css` — não uma cópia — e
  recusa qualquer combinação abaixo de 4,5:1 (texto normal) ou 3,0:1 (texto
  grande e componentes). Escurecer um token quebra o teste antes de chegar ao
  usuário.
- **`scripts/e2e-party.test.ts`** percorre o fluxo do vínculo ponta a ponta —
  gerar link → vincular → ler o grupo → desvincular —, com as tentativas
  indevidas no meio (campanha alheia, sistema errado, link desligado). Exige
  servidor no ar e banco real, então fica **fora** do `npm test`, em configuração
  separada e sem paralelismo (as etapas são encadeadas).
- **`scripts/e2e-play.test.ts`** cobre as seis áreas de Jogar por onde elas
  podem quebrar sem ninguém ver: a página responde e renderiza no servidor, e
  tudo que a área altera — PV, temporários, condições, estados, insanidade,
  moedas — sobrevive a uma leitura nova do banco, que é o que "recarregar a
  página" significa. Inclui o modo Editar do Cthulhu campo a campo, porque
  `editMode: boolean` virou `mode` de três valores. Mesma exigência de
  infraestrutura, mesma configuração separada.

  Cobre também os dois lados de cada guarda de escrita, que é o que distingue
  "a guarda existe" de "a guarda funciona": o valor legítimo **passa** (os casos
  de persistência acima) e o abusivo é **recusado com 400** — nível 999999 no
  D&D, NEX 500 na Ordem, atributo 9999 no Cthulhu, retrato de 500 KB no
  Tormenta, campo `Json` acima do teto no Star Wars —, mais a asserção de que o
  valor recusado não chegou ao banco. E que a ficha de outro dono devolve
  **exatamente a mesma resposta** que um id inexistente, para que a página não
  revele quais personagens existem.

```bash
npm test                                    # 406 testes de regra, sem infraestrutura

# e2e e layout: precisam do servidor e do banco. AUTH_TRUST_HOST porque o
# NextAuth v5 recusa host não confiável fora da Vercel, e o teste fala com localhost.
npx next build
AUTH_TRUST_HOST=true npx next start -p 3100
npm run test:e2e                            # 87 testes ponta a ponta
npm run test:responsivo                     # 134 medições de layout
```

**O que o e2e não cobre:** ele fala HTTP, não desenha. Por isso existe a
quarta camada.

**Layout medido, não afirmado** ([`tests-responsivo/`](../tests-responsivo/)).
O Playwright abre cada tela num Chromium de verdade em cinco larguras — 320
(menor celular em uso), 375, 768, 1024 e 1440 — e mede:

1. rolagem horizontal, o sintoma de que algo não coube;
2. **qual elemento** vazou, ignorando o que um ancestral com `overflow: hidden`
   recorta, para que o conserto seja dirigido e o fundo decorativo não vire
   falso positivo;
3. alvo de toque abaixo de 24×24 px (WCAG 2.5.8, nível AA), em celular e tablet.

O login acontece uma vez só e os cookies vão para disco (`storageState`): com
login por teste, a suíte levava 43 minutos. As fichas de teste são criadas antes
por um script `tsx` à parte, porque o carregador do Playwright compila para
CommonJS e o client gerado do Prisma usa `import.meta`.

A suíte já pegou defeito real que nenhuma outra camada via: em 768 px, as oito
abas da ficha do Cyberpunk iam até 999 px, porque `flexShrink: 0` sem
`maxWidth` mantinha a largura do conteúdo e o `flexWrap` nunca agia. E serve de
alerta sobre si mesma: uma rodada deu verde medindo uma página de erro, porque o
id da ficha de teste não tinha sido criado — o teste mede a tela que recebe, e
por isso confere-se que a tela é a certa.

**O que continua dependendo de olho humano:** a cor e o desempenho do dado 3D
(o Chromium sem cabeça não tem WebGL), a estética — o teste responde "cabe?" e
"dá para tocar?", não "está bonito?" — e o `localStorage` do atributo-base da
Ordem.

---

## 11. Limitações conhecidas

Registradas de propósito — são o roteiro de continuidade, não omissões
esquecidas.

| Limitação | Situação |
|---|---|
| **Vínculo só por link, sem convite** | O Mestre não convida um jogador nem o encontra por e-mail: depende do jogador gerar e enviar o link (seção 6). Foi a troca consciente por um fluxo que não exige cadastro de membro. |
| **Mestre não acompanha a ficha ao vivo** | A aba *Grupo* lê a ficha no momento da requisição; não há atualização em tempo real nem notificação de mudança. |
| **Tabelas de campanha duplicadas** | Aplicação unificada pelo registro de configuração, banco ainda com um conjunto de tabelas por sistema — 64 modelos no total. |
| **Fichas em JSON não são consultáveis** | Trade-off da seção 3.2. |
| **Export em PDF do visual desativado** | Só o layout estruturado de D&D exporta (`DndPrintSheet.tsx`). |
| **Responsividade por sobrescrita** | Cada sistema tem sua folha `*-responsive.css`, e todas vencem o estilo inline com `!important` dentro de `@media (max-width: 640px)`. Hoje é **medida** em cinco larguras (seção 10), mas continua sendo sintoma dos estilos inline: o layout mobile é correção, não projeto. |
| **Estilos inline** | cerca de 6 mil objetos `style={{…}}` (`grep -ro "style={{" --include=*.tsx src/ | wc -l`); Tailwind está instalado e praticamente não é usado. O upgrade visual criou uma camada de tokens (`--fs-*`, `--sp-*`, `--r-*`, `--elev-*` em `globals.css`) e primitivos em `components/ui/` que leem só variáveis CSS, aplicados nas telas públicas, listas e fichas — a área do Mestre e os assistentes de criação ainda não migraram. |
| **Componentes monolíticos** | A moldura foi unificada em `components/play/`, `components/sheet/` e `components/ui/`, mas o conteúdo não: os `SheetClient` de Ordem (1631), Cthulhu (1511), Star Wars (1472) e D&D (1150) seguem passando de mil linhas. A `HomeClient.tsx` caiu para 784 na reescrita da landing. As listas de perícia, inventário e poderes continuam onde estavam, porque os seis formatos de dados são genuinamente diferentes. |
| **Limite de tentativas em memória** | Cada instância da Vercel conta separado; atrasa ataque, não impede (seção 7). |
| **Cyberpunk parcial nos suplementos** | Só o livro básico e o *Black Chrome* confirmado; ver §5.6. |
| **Mestre IA sem memória** | A conversa vive só na aba aberta; não é salva no banco nem ligada a uma campanha ou ficha. Streaming só no Claude; ChatGPT e Gemini devolvem a resposta inteira de uma vez. |

---

## 11.1 Mestre IA (`/dashboard/ia`)

Área onde o usuário cola a chave de API da IA que já usa (Claude, ChatGPT ou
Gemini) e escolhe um de três modos: **ideia de campanha**, **história de
personagem** ou **aventura rápida** (a IA mestra uma sessão curta, cena a
cena, e o jogador rola os dados na própria tela).

| Peça | Onde | Papel |
|---|---|---|
| Prompts | `src/lib/ia/prompts.ts` | Funções puras: resumo de regras de cada um dos seis sistemas, a tarefa de cada modo, as regras de conduta (português, só RPG, nada de texto dos livros) e a rolagem `[d20: 14]`. Testadas em `tests/ia-prompts.test.ts`. |
| Provedores | `src/lib/ia/providers.ts` | Claude pelo SDK oficial (`@anthropic-ai/sdk`, com streaming e *fallback* do servidor quando um filtro recusa ficção legítima); ChatGPT e Gemini por `fetch` nas APIs REST. Erros viram mensagens em português (chave recusada, crédito esgotado, modelo inexistente). |
| Tela | `src/app/dashboard/ia/` | Formulário, conversa, dados e um renderizador de Markdown mínimo que só cria nós de texto do React (sem `innerHTML`). |

**Decisão central: a chamada sai do navegador, não do servidor.** A chave
nunca passa pelo backend do RPG Lab, não entra em log nem no banco; a resposta
longa não esbarra no limite de tempo das funções da Vercel; e o custo é de
quem tem a chave. A chave fica no `sessionStorage` (some ao fechar a aba) e só
vai para o `localStorage` se o usuário marcar "lembrar neste navegador". O
preço declarado: quem usa o mesmo navegador consegue ver a chave.

---

## 12. Stack e execução

| Camada | Tecnologia |
|---|---|
| Linguagem | TypeScript 5 |
| Framework | Next.js 16.2 (App Router, Turbopack, React 19.2) |
| Banco | PostgreSQL + Prisma 7 (adapter `@prisma/adapter-pg`) |
| Autenticação | NextAuth v5 (credenciais, JWT, bcrypt custo 12) |
| 3D | Three.js / React Three Fiber / drei |
| Testes | Vitest 4 (regra e ponta a ponta) + Playwright 1.64 (layout) |
| Ícones | lucide-react, por um wrapper `Icon` com nomes semânticos |
| Acessibilidade | ESLint 9 + `eslint-plugin-jsx-a11y` (conjunto recomendado) |
| Produção | AWS: EC2 (Docker + Caddy) + RDS PostgreSQL — ver [DEPLOY-AWS.md](DEPLOY-AWS.md). Beta em Vercel + Neon |
| Licença do código | MIT ([LICENSE](../LICENSE)) |
| Conteúdo de regra | atribuição por sistema em [ATTRIBUTION.md](../ATTRIBUTION.md) |

```bash
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

**O build não toca no banco.** Ele só gera o client e compila:

```json
"build": "prisma generate && next build",
"migrate:deploy": "prisma migrate deploy"
```

A migração é um passo à parte, rodado quando existe migration nova:

```bash
DATABASE_URL="<string do Neon>" npm run migrate:deploy
```

**Por quê.** O `migrate deploy` já morou dentro do `build`, o que parecia
conveniente: um push sincronizava código e banco. Mas o Neon do plano grátis
dorme por inatividade, e a primeira conexão precisa acordá-lo. Quando a máquina
de build da Vercel tentou conectar num banco adormecido, o Prisma estourou o
timeout, devolveu `P1001: Can't reach database server` e derrubou o deploy
inteiro — de um commit que não mexia no schema. Separar os dois tira o deploy da
dependência de um banco serverless estar acordado: o que falha, quando falha, é
só a migração, e ela é reexecutável.

> Para rodar o build de produção localmente (`npm run start`), é preciso
> `AUTH_TRUST_HOST=true` no `.env` — fora da Vercel o NextAuth recusa o host e o
> login falha com `UntrustedHost`.

Detalhes de instalação e variáveis de ambiente: [README](../README.md).
