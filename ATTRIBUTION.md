# Atribuição de conteúdo

O código do RPG Lab é licenciado sob MIT (ver [LICENSE](LICENSE)). O **conteúdo
de regras** transcrito em `src/lib/<sistema>/` tem origem própria por sistema, e
este documento registra cada uma delas.

Princípio adotado em todo o repositório: **transcreve-se conteúdo mecânico**
— valores, fórmulas, tabelas e a descrição funcional de um efeito —, nunca a
prosa literária que acompanha as regras nos livros. Os livros usados como
referência durante o desenvolvimento não são versionados (ver `.gitignore`).

---

## 5ª Edição (SRD 5.1) — CC BY 4.0

> This work includes material taken from the System Reference Document 5.1
> ("SRD 5.1") by Wizards of the Coast LLC and available at
> https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is
> licensed under the Creative Commons Attribution 4.0 International License
> available at https://creativecommons.org/licenses/by/4.0/legalcode.

O conteúdo de regras da 5ª Edição foi traduzido e adaptado do original em inglês
pelo RPG Lab. O RPG Lab é compatível com a 5ª edição. A mesma atribuição aparece
no app, na página `/licencas`.

Arquivos derivados do SRD 5.1: `src/lib/dnd/races.ts`, `classes.ts`,
`backgrounds.ts`, `spells.ts`, `monsters.ts`, `items.ts`, `equipmentData.ts`,
`conditions.ts`, `leveling.ts`.

Nada fora do SRD 5.1 é reproduzido — subclasses, magias e monstros que só
existem nos livros fechados da 5ª edição não constam.

## Tormenta 20 — Jambô Editora

Fontes: *Tormenta20 — Livro Básico, edição Jogo do Ano* e o suplemento
*Ameaças de Arton*. Arquivos: `src/lib/tormenta/` (raças, classes, origens,
deuses, poderes, magias, condições, itens) e `officialBestiary.json`.

Só entra conteúdo mecânico: nomes, números, fórmulas, pré-requisitos e o efeito
funcional. Descrições de magias, aprimoramentos, raças, classes e poderes são
**paráfrases curtas com palavras próprias**. O bestiário guarda o **bloco de
estatísticas** de cada criatura; o parágrafo descritivo de abertura de cada
verbete não é distribuído. Uso acadêmico, sem fins lucrativos.

Tormenta é marca registrada da Jambô Editora. Este trabalho não é afiliado nem
endossado pela editora.

## Ordem Paranormal

A área de Ordem Paranormal segue a [Licença da Comunidade de Ordem Paranormal](https://ordemparanormal.com.br/licenca)
(v1.0, 28/06/2026). O que ela exige e como o RPG Lab cumpre:

- **Regras sim, texto não.** Usa atributos, PV, PE, Sanidade, NEX, classes,
  trilhas, origens, perícias, poderes, rituais, elementos, Membrana, Outro Lado
  e Ordo Realitas, que a licença libera. Nenhum texto nem imagem dos livros:
  descrições e resumos são reescritos (`scripts/check-copia-livros.py --livros
  basement/OrdemParanormal`).
- **Sem cânone.** Nada de nome próprio de personagem, organização (fora a Ordo
  Realitas), entidade, lugar, evento ou obra do cânone. Por isso saíram os
  "personagens famosos" das classes, as entidades únicas do bestiário e o nome
  do "Relógio de Arnaldo" (o id `relogio-arnaldo` ficou por causa das fichas salvas).
- **Aviso.** "Este é um conteúdo não oficial, publicado sob a Licença da
  Comunidade de Ordem Paranormal." no rodapé de toda página do sistema, em
  /licencas, em /system/ordem, no Mapa e no Mestre IA (`FanNotices.tsx`).
  Falta incluir o selo oficial da licença.
- **Marca e visual.** Sem a logo nem a identidade visual oficial, e sem sugerir
  parceria ou endosso.
- **LGPD.** App com conta: não vender nem compartilhar dados pessoais.
- A licença é revogável e pode mudar; quem decide dúvidas é o licenciante.

## Call of Cthulhu 7e — conteúdo de fã

A área de Call of Cthulhu segue a [Fan Material Policy da Chaosium](https://www.chaosium.com/fan-material-policy)
(revisão de 13/10/2023). Por isso ela é **gratuita para todos**, fica fora de
qualquer plano pago e não pode ser vendida, posta atrás de assinatura nem
distribuída em loja de aplicativos. Anúncio e doação (Ko-fi, Patreon) são
permitidos pela política.

Traz só o necessário para a ficha e a mesa: atributos e derivados, perícias,
níveis de sucesso, dados de bônus e penalidade, Sanidade, Sorte e fase de
desenvolvimento, com textos escritos com palavras próprias. Nomes de magias,
criaturas e lugares são citados como referência, como a política permite.
Nenhuma arte, logo ou diagramação da Chaosium é usada.

Aviso exigido pela política, exibido em `/licencas` e no rodapé de toda página
de Call of Cthulhu (`src/components/ui/FanNotices.tsx`):

> This website uses trademarks and/or copyrights owned by Chaosium Inc/Moon Design
> Publications LLC, which are used under Chaosium Inc’s Fan Material Policy. We are
> expressly prohibited from charging you to use or access this content. This website
> is not published, endorsed, or specifically approved by Chaosium Inc. For more
> information about Chaosium Inc’s products, please visit www.chaosium.com.

Call of Cthulhu e Chaosium são marcas da Chaosium Inc.

## Cyberpunk RED — conteúdo de fã

A área de Cyberpunk RED segue a [Homebrew Content Policy da R. Talsorian Games](https://rtalsoriangames.com/homebrew-content-policy/)
(atualizada em 22/03/2021), na parte de "Virtual Tabletops and Apps". Por isso:

- é **gratuita para todos**, fora de qualquer plano pago; anúncio, patrocínio e
  doação são permitidos desde que não atrapalhem o acesso;
- preenche a ficha com os valores de armas, armaduras, ciberware, programas e
  equipamento, e sorteia caminho de vida e tabelas, como a política permite;
- traz só **resumos curtos** das regras, escritos com palavras próprias, nunca
  o texto descritivo do livro;
- **não traz fichas completas de NPCs, criaturas ou defesas**: os modelos de
  ameaça do Mestre (`src/lib/cyberpunk/bestiary.ts`) são criações próprias, e o
  Black ICE (`src/lib/cyberpunk/netrunning.ts`) aparece sem PER/VEL/ATQ/DEF/REZ;
- não usa logo, arte, cores nem fontes da R. Talsorian.

Aviso exigido pela política, exibido em `/licencas` e no rodapé de toda página
de Cyberpunk RED (`src/components/ui/FanNotices.tsx`):

> The Cyberpunk RED area of RPG Lab is unofficial content provided under the
> Homebrew Content Policy of R. Talsorian Games and is not approved or endorsed
> by RTG. This content references materials that are the property of
> R. Talsorian Games and its licensees.

Cyberpunk RED é marca da R. Talsorian Games; Cyberpunk é marca registrada da
CD PROJEKT S.A.

## Star Wars: Além da Fronteira — autoral

Sistema de regras de autoria própria, criado para este trabalho; as regras
completas estão em `StarWars-Teste/`. Nenhuma regra de sistema comercial de
Star Wars foi transcrita.

Star Wars é marca registrada da Lucasfilm Ltd. O uso do cenário aqui é
referencial e não comercial; o sistema de regras não é produto licenciado.

---

## Como relatar um problema de atribuição

Se você é titular de direitos e identificou conteúdo que não deveria estar
distribuído aqui, abra uma issue no repositório: o conteúdo é removido sem
discussão.
