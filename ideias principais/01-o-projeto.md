# Ficha Forge: o que é o projeto

Atualizado em 11/12/2026.

## Em uma frase

O Ficha Forge é um site para jogar RPG de mesa. Nele cada pessoa cria e usa as fichas
de personagem, o Mestre organiza a campanha, e todo mundo rola dados e joga no
navegador, em vários sistemas de RPG no mesmo lugar.

## De onde veio

O projeto começou como TCC. Em 09/12/2026 deixou de ser trabalho acadêmico e
passou a ser um projeto próprio, com a ideia de vender assinaturas.

## O que existe hoje

### Sistemas

| Sistema | Situação da licença |
|---|---|
| 5ª Edição (SRD 5.1) | Liberado para venda (Creative Commons BY 4.0), com atribuição em /licencas |
| Call of Cthulhu 7e | Só como conteúdo de fã, grátis (política da Chaosium) |
| Cyberpunk RED | Só como conteúdo de fã, grátis (política da R. Talsorian) |
| Ordem Paranormal | Licença da Comunidade; o uso comercial proíbe material feito com IA |
| Fantasia Épica (ex-Tormenta 20) | Só regras abertas (OGL), sem marca nem cenário; licença conferida, aberta a todos |
| Star Wars: Além da Fronteira | Sistema de regras próprio, mas "Star Wars" é marca da Lucasfilm/Disney; fechado, só para contas liberadas |

### Funcionalidades

- **Fichas:** assistente de criação passo a passo, geração automática,
  importação e exportação (JSON e PDF), cálculo automático e subida de nível.
- **Jogar:** modo de jogo com rolagens, dado 3D, condições e inventário.
- **Área do Mestre:** campanhas, iniciativa, bestiário, NPCs, pistas, relógios,
  geradores, agenda, notas e recompensas.
- **Vínculo mestre-jogador:** link de convite e tela do jogador.
- **Mapa:** mesa 2D com cenas e tokens.
- **Mestre IA:** narrador e gerador de campanhas e personagens, usando a chave
  de API do próprio usuário.
- **Itens personalizados:** com rolagens e modificadores próprios.
- **Planos:** Aventureiro (grátis), Prata (R$ 14,90) e Ouro (R$ 29,90). Por
  enquanto só aparecem na tela; nada é cobrado nem limitado.

### Tecnologia

- **Aplicação:** Next.js 16 (App Router), React 19 e TypeScript.
- **Banco:** Prisma 7 com PostgreSQL.
- **Login:** NextAuth v5.
- **Testes:** Vitest (684 testes) e Playwright.
- **Hospedagem:** Vercel com banco no Neon, mais um preparo de deploy na AWS.
- **Tamanho:** cerca de 100 mil linhas de código, sem contar o código gerado.

A arquitetura em detalhe está em [docs/ARQUITETURA.md](../docs/ARQUITETURA.md).

## Onde o projeto trava

1. **Licenças.** Só a 5ª Edição (SRD) pode ser vendida sem ressalva. Os outros
   sistemas ou são de fã e grátis, ou têm uma licença que não cobre app.
2. **Concorrência.** Roll20, Foundry VTT, D&D Beyond, Demiplane e Owlbear
   Rodeo já oferecem fichas, mesa virtual e catálogos com parcerias oficiais.
3. **Escala.** Cada sistema novo exige adaptar regras, telas e testes, e ainda
   negociar uma licença.
