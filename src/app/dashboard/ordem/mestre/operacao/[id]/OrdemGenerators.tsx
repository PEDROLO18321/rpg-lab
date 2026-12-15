"use client";

import { GeneratorsPanel, rand, type Table } from "@/components/mesa/GeneratorsPanel";
import { ELEMENT_LABEL, type Element } from "@/lib/ordem/data";
import { randomOrdemName } from "@/lib/ordem/names";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

const TRAITS = ["desconfiado", "tagarela", "assustado", "frio e calculista", "ingênuo", "agressivo", "melancólico", "fanático", "pragmático", "evasivo"];
const MOTIVES = ["proteger a família", "dinheiro fácil", "vingança pessoal", "esconder um segredo", "poder paranormal", "fé numa entidade", "curiosidade mórbida", "sobreviver mais um dia", "ascensão social", "redenção"];
const SECRETS = ["testemunhou um ritual", "deve favores a um culto", "carrega um item amaldiçoado", "matou alguém e encobriu", "é um agente infiltrado", "está possuído parcialmente", "viu o rosto da entidade", "não é quem diz ser"];
const ELEMENTS: Element[] = ["conhecimento", "energia", "morte", "sangue", "medo"];
const COMPLICATIONS = ["A polícia chega antes do esperado.", "Um civil inocente entra na cena.", "Um equipamento essencial falha.", "Uma testemunha começa a gritar.", "A membrana enfraquece de repente.", "Um aliado some sem deixar rastro.", "Uma pista crucial foi destruída.", "Outro grupo paranormal disputa o objetivo.", "Um agente reconhece alguém da cena.", "O tempo começa a se distorcer.", "Um cheiro de sangue toma o ambiente.", "As luzes piscam e apagam."];
const PHENOMENA = ["Relógios param na mesma hora.", "Sangue escorre das paredes.", "Vozes sussurram nomes em latim.", "Sombras se movem sem dono.", "Animais fogem em pânico do local.", "Espelhos mostram reflexos diferentes.", "Um frio impossível domina a sala.", "Plantas apodrecem instantaneamente.", "Eletrônicos exibem mensagens distorcidas.", "O ar fica denso e difícil de respirar."];
const LOOT = ["Munição (1 pacote)", "Kit médico básico", "Dinheiro em espécie", "Celular com pistas", "Documento confidencial", "Frasco de Lodo", "Amuleto de origem duvidosa", "Chave sem fechadura aparente", "Caderno de anotações de um cultista", "Arma branca improvisada", "Dose de adrenalina", "Pen drive criptografado"];

const TABLES: Table[] = [
  { label: "Nome", make: randomOrdemName },
  { label: "Complicação", make: () => rand(COMPLICATIONS) },
  { label: "Fenômeno", make: () => rand(PHENOMENA) },
  { label: "Saque", make: () => rand(LOOT) },
];

export function OrdemGenerators({ api }: { api: OperacaoApi }) {
  return (
    <GeneratorsPanel
      lead="Precisa de um nome, uma complicação ou um fenômeno agora? Sorteie e siga com a cena."
      tables={TABLES}
      make={() => ({ name: randomOrdemName(), trait: rand(TRAITS), motive: rand(MOTIVES), secret: rand(SECRETS), element: rand(ELEMENTS) })}
      lines={(n) => [{ label: "Traço", value: n.trait }, { label: "Motivação", value: n.motive }, { label: "Segredo", value: n.secret }, { label: "Elemento", value: ELEMENT_LABEL[n.element] }]}
      save={async (n) => {
        await api.addChild("npcs", {
          name: n.name, role: "", personality: n.trait, paranormalTies: `Segredo: ${n.secret}`,
          notes: `Motivação: ${n.motive}. Elemento associado: ${ELEMENT_LABEL[n.element]}.`, attacks: [],
        });
      }}
    />
  );
}
