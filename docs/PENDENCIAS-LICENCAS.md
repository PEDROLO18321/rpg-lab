# Ficha Forge: o que mudar para regularizar Tormenta20, Ordem Paranormal, Cyberpunk RED e Call of Cthulhu

Levantamento de 17/12/2026, feito sobre o commit `135aa91` (branch `master`). As correções que dependiam só do código foram feitas no mesmo dia; a situação atual está na seção 11. As seções 1 a 10 são o levantamento original.

Este documento é para quem vai executar as correções e não depende de nenhuma conversa anterior. É um levantamento técnico, não um parecer jurídico. "Aprovar" aqui significa cumprir as regras publicadas por cada editora; nenhuma delas analisou o app.

## 1. Resumo

| Sistema          | Pode cobrar?                                                             | O que mais impede hoje                                                                                                                                               |
| ---------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tormenta20       | Só as regras abertas, sem marca nem cenário, ou com autorização da Jambô | Usa deuses, raças e termos de Arton; a OGL não acompanha o conteúdo; a licença das edições usadas não foi conferida                                                  |
| Ordem Paranormal | Não, enquanto tiver material de IA como imagens, o código é irrelevante. | Entra na cota dos planos pagos; falta o aviso de IA para caso tenha imagens feitas com IA (Remover e trocar por outras); também remover as frases iguais às do livro |
| Cyberpunk RED    | Não                                                                      | Aparece como item dos planos pagos; textos nunca comparados com o livro                                                                                              |
| Call of Cthulhu  | Não                                                                      | Mapa 2D e bestiário com estatísticas não têm permissão na política; o site pretende cobrar assinatura                                                                |

### Decisões que são do dono do projeto (Pedro)

Pergunte antes de executar a parte que depende de cada uma.

1. **Tormenta20:** retirar marca e cenário (caminho A) ou pedir autorização à Jambô (caminho B)? Enquanto não houver resposta, a recomendação é ir pelo caminho A.
2. **Cthulhu e Cyberpunk no site pago:** pedir confirmação por escrito às editoras, ou separar essas áreas em um site gratuito? A recomendação é pedir a confirmação e não abrir assinaturas antes da resposta.
3. **Ordem Paranormal:** confirmar que a área organizada sem uso da IA descaradamente para imagens e textos humanizados. Passando por esse processo, liberação em pago.

## 2. Contexto do projeto

- App web de fichas e mesas de RPG. Next.js 16 (App Router), React 19, TypeScript, Prisma 7, Postgres (Neon), hospedado na Vercel.
- O Next.js 16 tem mudanças incompatíveis com versões anteriores. Leia o guia relevante em `node_modules/next/dist/docs/` antes de escrever código.
- Deixou de ser trabalho acadêmico: agora é um produto com fins lucrativos.
- Os planos (`src/components/plans/Plans.tsx`) ainda são só vitrine. Aventureiro R$ 0, Prata R$ 14,90 e Ouro R$ 29,90. Nada é cobrado e nenhum limite é aplicado.
- Dados e regras de cada sistema ficam em `src/lib/<sistema>/`; as telas, em `src/app/dashboard/<sistema>/`.
- Os avisos legais ficam em `src/components/ui/FanNotices.tsx` e aparecem no layout de cada sistema, no Mapa, no Oráculo (assistente de IA), em `/system/<sistema>` e em `/licencas`.
- Os livros de consulta ficam em `basement/`, fora do git. Nunca os envie ao repositório.

### Regras para quem executar

- **Reescrever não é trocar sinônimos.** Parta da mecânica (número, custo, duração, efeito) e escreva uma frase nova e curta.
- **Manter os `id`** de raças, classes, poderes, origens etc., porque as fichas salvas apontam para eles. Mude o nome exibido. Se um item for removido, a ficha antiga precisa continuar abrindo.
- **Não apagar dados de usuários.** Desligar um recurso não autoriza excluir cenas ou fichas.
- `npm run build` aplica as migrations do Prisma, e um push publica em produção. Não crie migration, não faça push nem altere o banco de produção sem autorização do Pedro.
- Não leia nem exponha arquivos `.env`.

## 3. Tormenta20

### O que a licença diz

O livro de 2020 é publicado sob a Open Game License 1.0a (OGL). A declaração da página 391 separa:

- **Conteúdo aberto:** "todo o texto de regras do livro, exceto por material previamente declarado Identidade do Produto".
- **Identidade do Produto, que não pode ser usada:** toda a Introdução, todo o Capítulo 9, "todos os termos referentes ao cenário de Tormenta, incluindo nomes e descrições de personagens, deuses, lugares e fenômenos", todas as ilustrações e "todas as regras da classe inventor".

A OGL também exige:

- incluir uma cópia da licença (seção 10);
- indicar o que é conteúdo aberto (seção 8);
- reproduzir os avisos de copyright (seções 6 e 15);
- não usar marca nem indicar compatibilidade com ela sem acordo (seção 7);
- não usar o nome dos autores ou da editora para divulgar (seção 11).

### Pendência que vem antes de tudo

A declaração acima é da edição de **2020**. O app usa a edição **Jogo do Ano** (JdA) e o livro **_Ameaças de Arton_**, e nenhuma das duas declarações foi conferida. Isso muda o resultado:

- uma avaliação de usuário encontrada na web diz que a classe Inventor virou conteúdo aberto na JdA. Não é fonte oficial;
- sem a declaração de _Ameaças de Arton_, não há base para distribuir o que veio dele.

- [x] Pedir ao Pedro a página da OGL desses dois livros e ajustar esta seção ao que elas disserem. → Conferido em 18/12/2026. A 2ª edição (Jogo do Ano, 2022), página 393, declara Identidade do Produto só a Introdução, o Capítulo 9 e os termos do universo; o resto do texto de regras é aberto, e a classe Inventor deixou de ser restrita. *Ameaças de Arton* (2023) e *Heróis de Arton* (2025) não têm OGL: "todos os direitos reservados". O site não usa nada deles; 16 frases do bestiário com a redação de *Ameaças* foram reescritas.

### Caminho A: só as regras abertas, sem marca nem cenário

- [x] **Nome e marca.** Trocar "Tormenta 20" por um nome próprio em `src/components/ui/systemArt.ts`, `src/lib/campaign/registry.ts`, `src/app/layout.tsx`, `src/lib/ia/prompts.ts` e nas telas. Não escrever "compatível com Tormenta20". → O nome novo é "Fantasia Épica". O endereço da página ainda usa "tormenta".
- [x] **Deuses.** `src/lib/tormenta/gods.ts` traz os 20 deuses de Arton, com símbolo, crenças e obrigações. Remover, ou criar divindades próprias mantendo só a mecânica aberta. Ajustar `powers/granted.ts`, `StepGod.tsx` e o gerador.
- [x] **Raças.** Em `src/lib/tormenta/races.ts`, revisar nomes e descrições ligados ao cenário. Candidatos: Dahllan, Lefou, Qareen, Hynne, Kliren, Osteon, Suraggel, Kallyanach, Kaijin, Nezumi, Tabrachi, Yidishan, Moreau, Voracis, Velocis e Finntroll.
- [x] **Inventor.** Remover de `classes.ts`, `powers/classGroupB.ts` e `powers/registry.ts`, além das referências em `gods.ts`, `origins.ts` e `autoGenerate.ts`, a menos que a JdA o declare aberto.
- [x] **Termos do cenário.** Remover Arton, Tormenta, Reinado, Tamu-ra, lefeu e nomes de deuses em `origins.ts`, `items.ts`, `spells.ts`, `conditions.ts`, `creation.ts`, `data.ts` e `powers/`, com atenção a `powers/destinyMagicTormenta.ts`. Incluir as telas e os geradores em `src/app/dashboard/tormenta/mestre/`.
- [x] **Bestiário.** `src/lib/tormenta/officialBestiary.json` tem 509 criaturas: 80 da JdA e 429 de _Ameaças de Arton_. Retirar as 429 até confirmar a licença e revisar as 80. A tela chama o conteúdo de "Acervo oficial" (`OfficialBestiary.tsx:171`); trocar. → Ficaram 77 criaturas.
- [x] **Raças de _Ameaças_.** Aplicar a mesma regra às entradas com `source: "Ameaças"` em `races.ts`.
- [x] **Guia público.** Reescrever `/system/tormenta` em `src/app/system/[id]/page.tsx`. Hoje descreve Arton em detalhe, cita autores e editora e traz dados sem fonte. Conferir também os fatos, como a descrição das divindades.
- [x] **OGL no app.** Publicar o texto integral da licença, com a seção 15 completa das obras usadas, e indicar quais partes são conteúdo aberto. Pôr o link em `/licencas` e nas páginas do sistema. → Em `/licencas/ogl`. A entrada da edição Jogo do Ano na seção 15 ainda precisa ser conferida com o livro.

### Caminho B: autorização da Jambô

- [ ] Pedir autorização por escrito para o uso em app com planos pagos, cobrindo nome, cenário, bestiário e suplementos.
- [ ] Manter o sistema desligado para o público até a resposta.
- [ ] Aplicar os avisos e limites que a editora definir.

### Trechos parecidos com o livro

As regras abertas podem ser reproduzidas sob a OGL. Esta lista importa para textos de cenário, para _Ameaças de Arton_ e se a OGL não for adotada. Caminhos relativos a `src/lib/tormenta/`:

| Arquivo                          | Linhas                                                       |
| -------------------------------- | ------------------------------------------------------------ |
| `conditions.ts`                  | 4                                                            |
| `gods.ts`                        | 50, 72, 99, 135, 148, 162                                    |
| `origins.ts`                     | 84, 88, 112, 114, 118, 123                                   |
| `races.ts`                       | 197, 346, 729                                                |
| `spells.ts`                      | 349, 1146, 2334, 2616, 3927, 3948, 5405, 5535                |
| `powers/classGroupA.ts`          | 51, 54, 68, 161                                              |
| `powers/classGroupB.ts`          | 127, 138, 176                                                |
| `powers/combat.ts`               | 18                                                           |
| `powers/destinyMagicTormenta.ts` | 20, 34, 76                                                   |
| `powers/granted.ts`              | 36, 40, 72                                                   |
| `officialBestiary.json`          | 278 textos com 25% ou mais de semelhança; 40 com 80% ou mais |

A comparação usou o livro de 2020 e um bestiário antigo de Tormenta RPG. _Ameaças de Arton_ não estava disponível, então a semelhança real do bestiário pode ser maior.

### Pronto quando

- As declarações de licença da JdA e de _Ameaças_ foram conferidas.
- No caminho A, a busca por nomes de deuses, lugares, "Arton" e "Tormenta" não encontra nada visível ao usuário, fora o aviso obrigatório da OGL.
- A OGL completa está acessível no app.

## 4. Ordem Paranormal

Fora do escopo, a pedido do dono: as **imagens** do sistema. Vamos remover ela e deixar sem nada por enquanto, coloque uma imagem branca no lugar apenas temporário.

### O que a licença diz

[Licença da Comunidade de Ordem Paranormal](https://ordemparanormal.com.br/licenca), versão 1.0, de 28/06/2026. O licenciante é Rafael "Cellbit" Lange.

- **Comercial** é tudo que tem "cobrança de qualquer tipo", inclusive assinatura.
- **IA em conteúdo pago é proibida:** "Se for comercializado, não pode conter materiais gerados por inteligência artificial (imagens)."
- **Textos dos livros** não podem ser reproduzidos.
- **Termos permitidos:** os cinco atributos (Agilidade, Força, Intelecto, Presença e Vigor), PV, PE, Sanidade, Determinação, NEX, Membrana, Outro Lado, os cinco elementos e Ordo Realitas, além de origens, classes, trilhas, perícias, poderes, rituais e itens não únicos.
- **Cânone proibido:** nome próprio de personagem, organização (salvo Ordo Realitas), entidade, lugar, evento ou obra.
- **Marca:** proíbe "Usar a marca 'Ordem Paranormal' ou quaisquer marcas oficiais", copiar a identidade visual e sugerir parceria ou endosso.
- **Aviso:** selo da licença na capa ou equivalente. Conteúdo só de texto pode usar, logo após o título, a frase "Este é um conteúdo não oficial, publicado sob a Licença da Comunidade de Ordem Paranormal."
- **Dados:** apps devem seguir a LGPD e não podem vender, ceder nem compartilhar dados pessoais com terceiros.

### O que já está feito

- O aviso de conteúdo não oficial aparece nas páginas do sistema, no Mapa, no Oráculo, no guia e em `/licencas`.
- Personagens famosos e entidades únicas já identificadas foram removidos.

### O que falta

- [x] **Selo oficial.** Baixar em https://ordemparanormal.com.br/selo-licenca-ordem e exibir na entrada do sistema e no guia, com pelo menos 10% da largura da capa e 100% de opacidade. O selo é exigência da licença, não faz parte das imagens fora do escopo.
- [x] **Reescrever os trechos iguais ao livro** (tabela abaixo). Prioridade para `sanity.ts`: 13 das 14 frases longas da tabela de insanidade coincidem com o livro. Criar uma tabela nova de 20 efeitos.
- [x] **Corrigir o guia** `/system/ordem`, em `src/app/system/[id]/page.tsx`:
  - diz que há seis atributos, com "Poder Paranormal"; são cinco;
  - descreve a fundação e a estrutura da organização e usa termos como "Brechas" e "Cicatrizes Psicológicas"; conferir se são termos permitidos ou invenção e remover o que não for;
  - traz números de audiência sem fonte;
  - cita Cellbit e Combustível Criativo. A licença não diz se pode; manter só se for necessário e sem sugerir endosso.
- [x] **Revisar nomes do bestiário** em `src/lib/ordem/bestiary.ts`. Conferir se são criaturas genéricas ou entidades próprias do cânone. Candidatos: Enpap-X, Kerberos, Nidere, Sukkalgir, Sempiternal, Degolificada, Telopsia e Enraizado.
- [ ] **Perguntar ao licenciante** se o sistema pode aparecer no menu com o nome "Ordem Paranormal". A contradição entre a proibição de usar a marca e a frase obrigatória, que cita o nome, não é resolvida no texto. Contato: https://ordemparanormal.com.br/contato. → Carta pronta em `docs/CARTAS-EDITORAS.md`. Falta o Pedro enviar.
- [x] **Oráculo.** Em `src/lib/ia/prompts.ts`, a instrução de Ordem deve proibir nomes próprios do cânone e cópia do livro. As respostas devem levar o aviso de IA.

| Arquivo (`src/lib/ordem/`) | Linhas                                                     |
| -------------------------- | ---------------------------------------------------------- |
| `sanity.ts`                | 8, 9, 11, 13, 14, 15, 17, 19, 20, 21, 22, 24, 26           |
| `origins.ts`               | 20, 28, 38, 77, 93, 109, 118, 133, 158, 173, 189, 205, 213 |
| `rituals.ts`               | 159, 302, 594, 901, 958                                    |
| `modifications.ts`         | 59, 72                                                     |

### Pronto quando

- Todos os pontos acima serem resolvidos.
- A busca por cópia não aponta prosa do livro em `src/lib/ordem/`.

## 5. Cyberpunk RED

### O que a política diz

[Homebrew Content Policy da R. Talsorian Games](https://rtalsoriangames.com/homebrew-content-policy/), atualizada em 22/03/2021.

- O conteúdo deve ser "entirely free", sem paywall nem exigência de assinatura. Anúncios, patrocínio e doações são aceitos se não atrapalharem o acesso.
- Apps e mesas virtuais podem ter fichas e geradores, com automação de armas e equipamento.
- Só é permitido resumo: "cannot include more than a summary of any material".
- É proibido "full stat blocks for monsters, NPCs, or defenses/hazards" em qualquer forma.
- Não usar títulos da editora no título do próprio conteúdo. Um subtítulo descritivo, como "for use with Cyberpunk RED", é aceito para conteúdo gratuito.
- Não usar cores, fontes, arte, trade dress nem o logo da empresa.
- O aviso deve ficar em local fácil de notar.
- A política não fala de IA nem de uma área gratuita dentro de um site que cobra por outras coisas.

### O que já está feito

- O aviso obrigatório aparece nas páginas do sistema, no Mapa, no Oráculo, no guia e em `/licencas`.
- `Plans.tsx` diz que Cyberpunk não conta na cota.
- Os modelos de ameaça (`src/lib/cyberpunk/bestiary.ts`) estão documentados como criações próprias.
- O Black ICE (`src/lib/cyberpunk/netrunning.ts`) não mostra PER, VEL, ATQ, DEF nem REZ.

### O que falta

- [x] **Planos.** Trocar "Os seis sistemas" (`Plans.tsx:33`) por um texto que separe os sistemas gratuitos dos benefícios pagos.
- [ ] **Comparar com o livro.** Não há livro de Cyberpunk RED em `basement/`, então a cópia de texto **nunca foi verificada**. Pedir o livro ao Pedro e conferir `data.ts`, `cyberware.ts`, `gear.ts`, `weapons.ts`, `criticalInjuries.ts`, `lifepath.ts`, `rules.ts` e `netrunning.ts`. → Aguardando o livro.
- [x] **Encurtar o que passar de resumo.** Dar atenção às tabelas de caminho de vida e de ferimentos críticos. → As tabelas de caminho de vida foram reescritas. Os ferimentos críticos já eram resumo.
- [x] **Conferir as ameaças.** Comparar os modelos de `bestiary.ts` com as fichas oficiais para garantir que são mesmo originais.
- [x] **Nome da área.** Avaliar um título próprio com subtítulo, por exemplo "Ficha de Edgerunner, para uso com Cyberpunk RED". → Entrou o subtítulo "Conteúdo de fã, para uso com Cyberpunk RED". O nome no menu está na carta à editora.
- [ ] **Confirmação por escrito.** Perguntar à R. Talsorian se a área gratuita pode ficar num site com planos pagos para outros sistemas. → Carta pronta em `docs/CARTAS-EDITORAS.md`. Falta o Pedro enviar.
- [x] **Regra futura de cobrança.** Quando os limites forem implementados, fichas, campanhas, Mapa e Oráculo de Cyberpunk não podem ser bloqueados por plano. → Registrada em `Plans.tsx`. Os limites ainda não existem.

### Pronto quando

- Os textos foram comparados com o livro e só restam resumos.
- Todos os recursos de Cyberpunk funcionam numa conta gratuita, sem limite.
- A resposta da editora está registrada.

## 6. Call of Cthulhu

### O que a política diz

[Fan Material Policy da Chaosium](https://www.chaosium.com/fan-material-policy), revisão de 13/10/2023.

- É proibido cobrar pelo conteúdo e há uma frase mais ampla: "You cannot charge for access to your materials or site." Anúncios, Ko-fi e Patreon são aceitos, com limites.
- "Software, apps, and virtual tabletops (VTTs) including any item a user would download, install, and/or run, are not included in the Fan Material policy." Para isso é preciso pedir licença comercial.
- São permitidos geradores de personagem e fichas **na web**, inclusive com cálculo automático. Em aplicativo, não.
- Pode citar nomes de criaturas, lugares e conceitos, deixando claro que são marcas da Chaosium. Citações são de uma ou duas frases, com a fonte.
- A política não autoriza expressamente reproduzir blocos de estatísticas nem texto de regras.
- Não usar logo, diagramação, estilo de arte ou fontes.
- O conteúdo deve evitar retratos degradantes de grupos reais.

### O que já está feito

- O aviso obrigatório aparece nas páginas do sistema e em `/licencas`.
- A comparação com os livros de `basement/Cthulhu/` não encontrou prosa copiada. Ela não avalia números de estatísticas.

### O que falta

- [x] **Desligar o Mapa 2D para Cthulhu.** Bloquear no servidor, não só esconder o botão (Regra em `src/lib/map/rules.ts`, teste em `tests/map-cthulhu.test.ts`.):
  - `src/lib/map/service.ts`: em `listTables` e `getTable`, excluir campanhas de Cthulhu e também as fichas de Cthulhu na "Mesa livre"; em `createScene`, recusar campanha de Cthulhu; impedir leitura e edição de cenas antigas sem apagá-las;
  - `src/components/map/content.ts:74`: retirar o bestiário de Cthulhu;
  - `src/components/mesa/MesaFrame.tsx:41`: esconder o botão "Mapa tático" nas mesas de Cthulhu;
  - `src/app/dashboard/mapa/page.tsx`: avisar que o Mapa não está disponível para esse sistema;
  - criar um teste que prove o bloqueio.
- [x] **Bestiário do Guardião.** `src/lib/cthulhu/bestiary.ts` tem 32 criaturas com atributos, PV, perda de sanidade e ataques. Conferir com o livro. O caminho seguro é retirar os números e deixar nomes com descrição própria, ou criar ameaças originais. Ajustar `CthulhuBestiary.tsx` e a iniciativa. → São 26 ameaças sem números.
- [x] **Textos ofensivos.** Reescrever ou remover, no mesmo arquivo, a linha 34 (descreve um avatar como "homem egípcio negro de três lóbulos") e a linha 47 (chama um povo do Sudeste Asiático de "homenzinhos degenerados").
- [x] **Planos.** Trocar "Os seis sistemas" (`Plans.tsx:33`), como em Cyberpunk.
- [ ] **Confirmação por escrito.** Perguntar à Chaosium (Carta pronta em `docs/CARTAS-EDITORAS.md`. Falta o Pedro enviar.):
  1. a área gratuita pode ficar num site que cobra assinatura por outros sistemas?
  2. as ferramentas web do Guardião (iniciativa, relógios, pistas, rolador de dados) são aceitas ou contam como software/VTT?
  3. qual seria o caminho para licenciar o Mapa?
- [x] **Sem aplicativo.** Não publicar Cthulhu em loja nem oferecer versão instalável sem licença. → Não existe versão instalável.
- [x] **Guia público.** Em `/system/cthulhu`, conferir citações a produtos de terceiros (_Delta Green_, _Achtung! Cthulhu_) e afirmações comerciais sem fonte.
- [ ] **Oráculo.** Perguntar à Chaosium também sobre a "Aventura rápida" por IA. A política não fala de IA, mas exclui software. → Pergunta incluída na carta.

### Pronto quando

- Nenhuma rota do Mapa entrega ou aceita conteúdo de Cthulhu.
- O bestiário não repete estatísticas do livro.
- A área é gratuita e a resposta da Chaosium está registrada. Se a resposta for negativa, mover para um site separado e gratuito.

## 7. Mudanças comuns aos quatro sistemas

- [x] **`/licencas`** (`src/app/licencas/page.tsx`): falta Tormenta20. Atualizar Ordem com o aviso de IA.
- [x] **`ATTRIBUTION.md` e `README.md`:** retirar "TCC", "uso acadêmico" e "sem fins lucrativos", que já não são verdade. Corrigir a descrição de Tormenta20 como "conteúdo aberto".
- [x] **`LICENSE` (MIT):** esclarecer que ela cobre só o código, não regras, nomes, textos ou marcas de terceiros.
- [x] **Política de Privacidade e Termos de Uso:** não existem. Criar as páginas, com link no rodapé e no cadastro. Informar quais dados são coletados, por quê, quem os processa, por quanto tempo ficam e como pedir a exclusão. Verificar se as chaves de IA e os textos enviados ao Oráculo chegam a terceiros e se isso cumpre a licença de Ordem. Pedir revisão de advogado. → Páginas em `/privacidade` e `/termos`. Falta a revisão de advogado e o nome do responsável pelos dados.
- [x] **Canal de remoção:** oferecer um contato para titulares de direitos. Hoje o único caminho é abrir uma issue no GitHub. → Falta definir `NEXT_PUBLIC_CONTACT_EMAIL`. Sem ele, o site aponta para o GitHub.
- [ ] **Fichas já salvas:** verificar se guardam descrições copiadas dos catálogos antigos. Propor a limpeza ao Pedro antes de tocar no banco. → Verificado: fichas de Fantasia Épica (`powers`) e de Ordem (`abilities`, `rituals`) guardam nome e descrição antigos. Proposta: um script que regrave esses textos pelo `id`, testado em cópia do banco. Aguarda autorização.

## 8. Ordem sugerida

1. Obter as respostas das três decisões da seção 1 e as páginas de licença de Tormenta20.
2. Fazer os ajustes rápidos: planos, avisos, `/licencas`, README, ATTRIBUTION e LICENSE.
3. Desligar o Mapa para Cthulhu e o acesso público a Tormenta20, se a recomendação for aceita.
4. Reescrever os trechos de Ordem e revisar os bestiários.
5. Executar o caminho escolhido para Tormenta20.
6. Comparar Cyberpunk com o livro.
7. Enviar os pedidos às editoras. O Pedro revisa e envia.
8. Publicar Privacidade e Termos. Só então abrir assinaturas.

## 9. Como verificar

Busca de cópia, com os livros em `basement/`:

```bash
python scripts/check-copia-livros.py --livros basement/OrdemParanormal "src/lib/ordem/*.ts"
python scripts/check-copia-livros.py --livros basement/Cthulhu "src/lib/cthulhu/*.ts"
python scripts/check-copia-livros.py --livros basement/T20 "src/lib/tormenta/*.ts" "src/lib/tormenta/powers/*.ts" src/lib/tormenta/officialBestiary.json
```

- O script compara sequências de 7 palavras e acusa a partir de 25% de semelhança. Ele também aponta listas de números e atributos, que costumam ser falso positivo. As tabelas deste documento já foram filtradas: só textos com 12 palavras ou mais e poucos números. Frases mais curtas podem ter escapado.
- O script não detecta paráfrase próxima, tradução nem estatísticas copiadas. Isso exige leitura.
- Rodar `npx tsc --noEmit`, `npx eslint` e os testes ligados ao que mudou. Para Tormenta20: `tests/tormenta-*.test.ts`. Vários testes fixam o conteúdo atual dos livros e terão de mudar junto.
- Conferir no navegador, numa conta gratuita, os avisos de cada sistema e o bloqueio do Mapa.

## 10. Fora deste documento

D&D 5 (conteúdo completo, fora do SRD), Star Wars e as imagens de Ordem Paranormal também têm pendências de direitos, mas não fazem parte deste pedido.

## 11. Situação depois das correções (17/12/2026)

Revisão feita sobre o código inteiro, com a busca de cópia da seção 9 e leitura dos trechos acusados. Continua sendo um levantamento técnico, não um parecer jurídico.

| Sistema | Quem vê | Situação | O que falta |
| --- | --- | --- | --- |
| 5ª Edição (SRD) | Todos | Só conteúdo do SRD 5.1, com a atribuição exigida pela CC BY 4.0. Pode ser vendido | Nada conhecido |
| D&D 5 completo | Publicus e liberados | Tem conteúdo fora do SRD. Não pode ser vendido nem aberto ao público | Manter fechado |
| Fantasia Épica | Todos (aberta em 18/12/2026) | Licença da 2ª edição conferida; só regras abertas, sem marca nem cenário, e nada parecido com a Introdução, o Capítulo 9 ou os suplementos. Pode ser vendida | Nada conhecido |
| Ordem Paranormal | Todos | Aviso da Licença da Comunidade, sem cânone; a busca só acusa listas de números e frases mecânicas curtas. A capa é arte autoral do Pedro, sem IA (18/12/2026) | Nada conhecido |
| Call of Cthulhu | Todos, grátis | Nenhum trecho copiado; sem Mapa e sem estatísticas no bestiário | Resposta da Chaosium antes de o site cobrar |
| Cyberpunk RED | Todos, grátis | Comparado com o livro em 18/12/2026: descrições são resumos próprios; números, tabelas e caminho de vida são permitidos em apps pela política; as 8 ameaças não são fichas oficiais | Resposta da R. Talsorian antes de o site cobrar |
| Star Wars | Publicus e liberados | Regras próprias, mas marca da Lucasfilm, sem licença de uso | Manter fechado, ou trocar nome e cenário |

**Conteúdo salvo por usuários.** Fichas antigas de Fantasia Épica e de Ordem podem guardar textos da versão anterior dentro da própria ficha. Eles não foram alterados: mexer em dados salvos depende de autorização do Pedro.
