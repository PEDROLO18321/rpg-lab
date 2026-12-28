# Auditoria: o que pode e o que não pode no D&D para vender

Data: 09/12/2026. Escopo: tudo que o Ficha Forge entrega do sistema de 5ª edição
(dados em `src/lib/dnd/`, telas, área do Mestre, páginas públicas, Mestre IA,
imagens, fontes e dependências).

**Método.**
- **Comparação com a lista oficial:** cada magia, classe, subclasse, raça,
  antecedente, monstro, item e condição do código foi comparada com o SRD 5.1
  oficial, cujas listas vêm da API Open5e (documento `wotc-srd`). Em casos de
  dúvida, consultei o PDF da Wizards.
- **Busca de cópia literal:** cruzei os textos com o PDF dos livros em português
  guardados em `basement/D&D/`, comparando sequências de 5 e 6 palavras.

> **Situação em 17/12/2026: executada.** O sistema público "5ª Edição (SRD)" usa só o
> SRD 5.1, com testes que conferem isso (`tests/srd-*.test.ts`, `tests/marca-5e.test.ts`).
> O conteúdo fora do SRD existe em texto próprio na edição completa (`dnd5`), fechada e
> visível só para contas liberadas pelo Publicus; essa parte não pode ser vendida. O
> texto abaixo é o levantamento original, de antes das correções.

> Isto é um levantamento técnico, não parecer jurídico. Antes de cobrar, leve
> este documento a um advogado de propriedade intelectual.

---

## 1. As regras do jogo

### 1.1 O que o SRD libera

A Wizards publicou duas versões do SRD sob **Creative Commons BY 4.0**, e as
duas permitem **uso comercial**:

| | SRD 5.1 | SRD 5.2.1 |
|---|---|---|
| Regras | 5ª edição de 2014 (a que o Ficha Forge usa hoje) | revisão de 2024 |
| Classes | 12, **uma subclasse cada** (Berserker, Lore, Life, Land, Champion, Open Hand, Devotion, Hunter, Thief, Draconic Bloodline, Fiend, Evocation) | 12, uma subclasse cada (mesmas, com nomes de 2024) |
| Raças/espécies | 9 raças; sub-raças só Anão da Colina, Alto Elfo, Halfling Pés-Leves, Gnomo das Rochas | 9 espécies, incluindo Golias e Orc |
| Antecedentes | 1 (Acólito) | 4 (Acólito, Criminoso, Sábio, Soldado) |
| Talentos | 1 (Agarrador) | 17 (Alerta, Iniciado em Magia, Atacante Selvagem, Habilidoso, Melhoria de Atributo, Agarrador, estilos de luta, Dádivas Épicas) |
| Magias | 319 | mais que a 5.1, incluindo Bruxaria (*Hex*), Orbe Cromático, Destruição Lancinante (*Searing Smite*) e Golpe Constritor (*Ensnaring Strike*) |
| Monstros | ~320 | revisados pelas regras de 2024 |

**Atribuição obrigatória (texto exato do SRD 5.1):**

> This work includes material taken from the System Reference Document 5.1
> ("SRD 5.1") by Wizards of the Coast LLC and available at
> https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is
> licensed under the Creative Commons Attribution 4.0 International License
> available at https://creativecommons.org/licenses/by/4.0/legalcode.

O PDF continua: *"Please do not include any other attribution regarding Wizards
other than that provided above. You may, however, include a statement on your
work that it is 'compatible with fifth edition' or '5E compatible.'"*

Na prática:
1. **Pode:** "compatível com a 5ª edição" ou "5E".
2. **Não pode:** "D&D", "Dungeons & Dragons", logo, "oficial", "Wizards" fora da
   frase de atribuição.
3. **Atribuição:** precisa estar visível para quem usa o app, não só no repositório.
4. **Alterações:** o CC BY exige dizer que o material foi alterado. Uma tradução
   própria é uma alteração ("traduzido e adaptado do original em inglês").

### 1.2 O que o SRD **não** libera

- **Marcas:** Dungeons & Dragons, D&D, o logo, Dungeon Master, nomes de cenário
  (Forgotten Realms/Reinos Esquecidos, Faerûn, Greyhawk, Eberron, Ravenloft…),
  personagens (Drizzt, Elminster…), nomes de livros e aventuras (Player's
  Handbook, Curse of Strahd…).
- **Product Identity:** monstros que a Wizards nunca abriu, como Observador
  (Beholder), Devorador de Mentes (Mind Flayer), Githyanki, Githzerai, Yuan-ti,
  Kuo-toa, Slaad, Pantera Deslocadora (Displacer Beast) e Verme da Carniça
  (Carrion Crawler).
- **Tudo dos livros fechados:** as outras subclasses, antecedentes, raças,
  talentos e magias do Livro do Jogador, Xanathar, Tasha, Volo, Guia do Mestre e
  Manual dos Monstros.
- **A tradução da Galápagos.** O CC BY cobre o texto **em inglês**. A tradução
  oficial em português é obra protegida da Galápagos/Wizards. Mesmo conteúdo do
  SRD precisa de **tradução própria** a partir do inglês.

---

## 2. O que a auditoria encontrou

### 2.1 Resumo

| Área | Total | Liberado (SRD 5.1) | Fora do SRD | Texto copiado da tradução |
|---|---|---|---|---|
| Classes | 12 | 12 | 0 | **descrição de todas as 12 é literal**; flavor e equipamento inicial em parte |
| Subclasses | 41 | 12 | **29** | — |
| Características de subclasse | 205 | 58 | **147** | — |
| Patrulheiro (base) | — | — | **4 características vêm do UA "Revised Ranger"**, não do SRD | — |
| Manobras / Disciplinas / Totens | 20 | 0 | **20** | — |
| Estilos de luta, Metamágica, Pactos | 17 | 17 | 0 | — |
| Raças | 9 | 9 | 0 | baixo |
| Sub-raças | 10 | 5 | **5** (Anão da Montanha, Elfo da Floresta, Drow, Halfling Robusto, Gnomo da Floresta) + Magia Drow | — |
| Listas de nomes por raça | 9 | 0 | **9** (todas do Livro do Jogador; incluem "Bruenor Battlehammer" e as etnias de Faerûn) | cópia integral |
| Antecedentes | 13 | 1 | **12** | **34% das entradas idênticas, 69% quase literais**, incluindo o Acólito |
| Magias | 206 | 192 | **14** (4 delas estão no SRD 5.2.1) | ~0% (resumos próprios) |
| Magias com classe errada | 8 | — | — | — |
| Monstros | 217 | 146 | **69** + 2 dúvidas | **~40% da prosa de traços/ações reproduz a tradução, total ou parcialmente** |
| Monstros SRD com número errado | 14 | — | — | — |
| Itens, armas, armaduras, equipamento | ~150 | todos | 0 | baixo |
| Condições | 15 | 15 | 0 | 0% |
| Área do Mestre | — | maioria | regras de clima/altitude (Guia do Mestre), exemplo "A Maldição de Strahd", Aasimar no gerador de NPC | 0% |
| Nomes de divindades | — | Panteões do SRD ok | Torm, Tempus, Helm, Tymora, Talos, Umberlee, Gruumsh, Garl Glittergold, Obad-Hai, Tharizdun (vêm com as subclasses fechadas) | — |

**Sem problema:**
- Imagens: geradas, sem logo nem arte oficial.
- Texturas do Mapa: procedurais.
- Fontes: Inter e Cinzel, ambas OFL.
- Dependências: todas permissivas (MIT, ISC, Apache, BSD).
- Testes: nenhum depende de conteúdo fora do SRD.

### 2.2 Marca e marketing (gravidade alta)

| Onde | Problema |
|---|---|
| `src/app/system/[id]/page.tsx` (página pública `/system/dnd`) | h1 "Dungeons & Dragons", "Publicado por: Wizards of the Coast", Dungeon Master, lista de cenários, personagens, aventuras e produtos (Forgotten Realms, Drizzt, Baldur's Gate 3, Curse of Strahd, D&D Beyond…). Página inteira a reescrever. |
| `src/components/ui/systemArt.ts:23` | `SYSTEM_NAME.dnd = "Dungeons & Dragons"`. Propaga para home, rodapé, IA, criação, Mapa e bandeja de dados. |
| `src/app/layout.tsx:22` | Metadata de SEO de todas as páginas com "D&D 5e". |
| `src/components/home/HomeClient.tsx` | "D&D 5e" nos destaques; frase "O Dungeon Master sorri"; ficha de vitrine com "O Grande Antigo" e "Círculo da Lua" (subclasses fechadas). |
| `src/app/dashboard/page.tsx`, `dashboard/dnd/**` | Rótulos "Dungeons & Dragons · 5ª Edição", "Dungeon Master", "ficha de D&D 5e". |
| `DndPrintSheet.tsx:161` | "Ficha Forge · D&D 5e" sai no PDF exportado. |
| `PlayMode.tsx:809`, `SpellbookPanel.tsx:312` | "consulte o Livro do Jogador". |
| `CampaignGuide.tsx` | Título "Guia do Mestre", cita capítulo do Livro do Jogador, regras de clima do Guia do Mestre. |
| `prisma/seed.ts:12` | `name: "Dungeons & Dragons"` no banco. |
| `src/lib/ia/prompts.ts:20` | Prompt cita "Dungeons & Dragons" (não aparece na tela). |
| `SiteFooter.tsx` | Não tem a atribuição do SRD, e ainda diz "Projeto acadêmico de TCC". |

Rotas e ids internos (`/dashboard/dnd`, `DndSheet`, `dndSheet`) não aparecem
como marca para o usuário e podem ficar. Trocar exigiria migração de banco sem ganho.

---

## 3. O que fazer para vender

### Decisão 1: qual SRD usar

**Recomendado: SRD 5.1.** O motor do Ficha Forge segue as regras de 2014. Misturar
com 5.2.1 junta duas edições com mecânicas diferentes: o *Hex* de 2024 não é o
de 2014, e os antecedentes de 2024 dão atributos e talento. Uma ficha "5E 2024"
pode vir depois como modo separado, com a atribuição do 5.2.1.

### Decisão 2: nome do sistema no produto

Trocar "Dungeons & Dragons" por um nome próprio com a frase permitida, por
exemplo **"Fantasia 5E — compatível com a 5ª edição"**.

### Lista de trabalho

**Remover, porque não está no SRD 5.1:**
1. 29 subclasses e suas 147 características, manobras, disciplinas e totens.
2. As 4 características de Patrulheiro do UA, trocadas pelas do SRD 5.1.
3. 5 sub-raças e a Magia Drow.
4. 12 antecedentes. Em troca, oferecer **antecedente personalizado** (o jogador
   monta o seu), o que mantém a variedade sem conteúdo fechado.
5. 10 magias (Amizade, Palavra de Radiância, Toque da Morte, Chicote de
   Espinhos, Armadura de Agathys, Absorver Elementos, Chuva de Espinhos, Raio da
   Bruxa, Golpe Trovejante, Golpe da Ira). As outras 4 também saem enquanto o
   produto ficar no 5.1: Maldição, Golpe Ardente, Orbe Cromático e Golpe Enredante.
6. 69 monstros e as 2 dúvidas, prioridade para os Product Identity.
7. Regras de clima e altitude do Guia do Mestre, o exemplo "A Maldição de
   Strahd" e o Aasimar no gerador de NPC.

**Reescrever com tradução própria, do inglês do SRD:**
1. Descrições, flavor e equipamento inicial das 12 classes, e as características
   das 12 subclasses que ficam.
2. O antecedente Acólito, com suas tabelas.
3. Cerca de 33 textos de monstros com sobreposição alta com a tradução.
4. As 9 listas de nomes por raça: listas próprias, sem nomes dos Reinos Esquecidos.
5. Termos criados pela Galápagos, como Abocanhador Matraqueante, Inumano e
   Brunea. Nome curto de regra tem proteção fraca, mas usar termo próprio tira a dúvida.

**Corrigir dados:**
1. 14 monstros com CA, PV ou ND divergentes do SRD.
2. 8 magias com classe a mais.
3. "Beste Leve", o custo do Apito, "Lobосinza" com caracteres cirílicos, e
   "Reflexo"/"círculo" usados no D&D.

**Marca e atribuição:**
1. Reescrever `/system/dnd` sem cenários, produtos nem marca.
2. Trocar `SYSTEM_NAME`, a metadata, a home, os rótulos do dashboard, a ficha
   impressa, os textos de "Livro do Jogador"/"Guia do Mestre"/"Dungeon Master"
   (usar "Mestre"), o seed e o prompt da IA.
3. Criar a página **/licencas**, com o texto exato da atribuição do SRD 5.1, a
   nota "traduzido e adaptado do original em inglês" e o link no rodapé.
4. Tirar "Projeto acadêmico de TCC" do rodapé.

**Proteção contra regressão:**
1. Teste automático (`tests/`) com a lista de nomes do SRD 5.1 permitidos. Falha
   se alguém adicionar magia, subclasse, raça ou monstro fora dela.
2. Script local que compara o texto do catálogo com os livros de `basement/`
   (que nunca vai para o repositório) e acusa sequências longas iguais.

**Fichas já salvas no banco.** A criação grava nome e descrição de subclasse,
antecedente e magia na ficha, então fichas antigas guardam texto do Livro do
Jogador. Opções: limpar as descrições fora do SRD com um script de migração, ou
manter, já que são dados do próprio usuário. Decidir com o advogado.

### Conteúdo do próprio usuário (homebrew)

O app já tem itens personalizados. Estender isso para subclasse, antecedente e
magia personalizados permite ao jogador cadastrar, para uso próprio, o que tem
nos livros que comprou. É o modelo dos concorrentes. Os **Termos de Uso** precisam
dizer que o usuário responde pelo que cadastra, e não pode haver compartilhamento
público desse conteúdo sem moderação e um canal de remoção.

---

## 4. Fontes

- SRD 5.1 (CC BY 4.0), página "Legal Information": https://media.wizards.com/2023/downloads/dnd/SRD_CC_v5.1.pdf
- SRD 5.2.1 (CC BY 4.0), página "Legal Information" e sumário: https://media.dndbeyond.com/compendium-images/srd/5.2/SRD_CC_v5.2.1.pdf
- Listas do SRD 5.1 usadas na comparação: API Open5e, `document__slug=wotc-srd` (https://api.open5e.com)
- Política de conteúdo de fã da Wizards, que proíbe marcas e logos sem autorização escrita: https://company.wizards.com/en/legal/fancontentpolicy
