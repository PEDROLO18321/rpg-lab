"use client";

import { GeneratorsPanel, rand, type Table } from "@/components/mesa/GeneratorsPanel";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

const FIRST = ["Herbert", "Agatha", "Randolph", "Mildred", "Edward", "Florence", "Charles", "Dorothea", "Walter", "Beatrice", "Howard", "Constance", "George", "Harriet"];
const LAST = ["Whateley", "Marsh", "Armitage", "Pickman", "Carter", "Gilman", "Peaslee", "Ward", "Derby", "Wilmarth"];
const TRAITS = ["cético", "supersticioso", "nervoso", "estoico", "ganancioso", "fanático", "curioso", "paranoico", "gentil", "manipulador"];
const MOTIVES = ["esconder um segredo", "proteger a família", "ganância", "fé num culto", "conhecimento proibido", "vingança", "sobreviver", "fama acadêmica", "curar uma doença", "redenção"];
const SECRETS = ["é membro de um culto", "testemunhou um ritual", "possui um tomo proibido", "está sendo chantageado", "não é totalmente humano", "matou alguém", "vê coisas que não existem", "fez um pacto"];
const HOOKS = ["Um desaparecimento inexplicável numa cidade litorânea.", "Uma herança com cláusulas estranhas.", "Pesadelos compartilhados por desconhecidos.", "Um culto realiza encontros à meia-noite.", "Um professor enlouqueceu após uma expedição.", "Cartas de um parente morto continuam chegando.", "Animais fogem em pânico de uma fazenda.", "Um livro antigo foi roubado da biblioteca."];
const PHENOMENA = ["Cheiro de peixe podre sem fonte.", "Sussurros numa língua desconhecida.", "Sombras que se movem sozinhas.", "A temperatura cai de repente.", "Símbolos aparecem nas paredes.", "Relógios param na mesma hora.", "Um zumbido grave abaixo do limiar da audição.", "Reflexos atrasados nos espelhos."];
const ITEMS = ["Diário manchado de sangue", "Amuleto de pedra esverdeada", "Fotografia adulterada", "Frasco com líquido viscoso", "Mapa de um lugar inexistente", "Estatueta repugnante", "Carta com selo de cera negra", "Chave sem fechadura conhecida"];

const name = () => `${rand(FIRST)} ${rand(LAST)}`;
const TABLES: Table[] = [
  { label: "Nome", make: name },
  { label: "Gancho", make: () => rand(HOOKS) },
  { label: "Fenômeno", make: () => rand(PHENOMENA) },
  { label: "Objeto", make: () => rand(ITEMS) },
];

export function CthulhuGenerators({ api }: { api: CthulhuApi }) {
  return (
    <GeneratorsPanel
      lead="Falta um nome, um gancho ou um arrepio para a cena? Sorteie e siga em frente."
      tables={TABLES}
      make={() => ({ name: name(), trait: rand(TRAITS), motive: rand(MOTIVES), secret: rand(SECRETS) })}
      lines={(n) => [{ label: "Traço", value: n.trait }, { label: "Motivação", value: n.motive }, { label: "Segredo", value: n.secret }]}
      save={async (n) => {
        await api.addChild("npcs", { name: n.name, personality: n.trait, mythosTies: `Segredo: ${n.secret}`, notes: `Motivação: ${n.motive}.`, attacks: [] });
      }}
    />
  );
}
