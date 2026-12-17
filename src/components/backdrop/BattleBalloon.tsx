"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import "./balloon.css";

const BattleMini = dynamic(() => import("./BattleMini"), { ssr: false });

const FANTASY = [
  "Segura esse dragão, sua ficha já vem!",
  "Rolando iniciativa…",
  "O taverneiro está anotando o pedido.",
  "Afiando a espada e conferindo a mochila.",
  "Alguém trouxe poção de cura?",
];
const LINES: Record<PlaySystem, string[]> = {
  dnd: FANTASY,
  dnd5: FANTASY,
  tormenta: ["Segura esse dragão, o herói está chegando!", "O mundo não espera. Só mais um instante.", "Polindo a armadura para a batalha.", "Os deuses estão lendo a sua ficha.", "Contando as moedas da bolsa."],
  cthulhu: ["Não olhe para trás. A ficha já vem.", "Acendendo o lampião…", "Conferindo o que sobrou da sanidade.", "Há algo escrito na margem do dossiê.", "Que barulho foi esse no porão?"],
  ordem: ["Segura a criatura, o dossiê está chegando!", "Riscando o símbolo no chão.", "A Ordem está conferindo a sua credencial.", "O Outro Lado está ouvindo. Fale baixo.", "Acendendo as velas, uma por uma."],
  starwars: ["Segura o bicho, estamos saltando!", "Calculando a rota pelas estrelas.", "O droide jura que falta só um minuto.", "Aquecendo os motores.", "Sinto uma ficha se aproximando."],
  cyberpunk: ["Segura a fera, tô puxando seus dados!", "Furando o gelo do servidor…", "Sincronizando os implantes.", "O contato disse que vem. Confia.", "Recarregando. Cobre a porta!"],
};
const TABLE_FANTASY = [
  "Segura esse dragão, a mesa está quase pronta!",
  "O mestre está arrumando o escudo.",
  "Espalhando os mapas sobre a mesa…",
  "Contando os dados. Falta um d20.",
  "Os jogadores estão puxando as cadeiras.",
];
const TABLE_LINES: Record<PlaySystem, string[]> = {
  dnd: TABLE_FANTASY,
  dnd5: TABLE_FANTASY,
  tormenta: ["Segura esse dragão, a mesa está quase pronta!", "Abrindo o mapa do reino…", "O mestre está consultando os deuses.", "Os heróis estão chegando à taverna."],
  cthulhu: ["Espalhando as pistas sobre a mesa…", "O Guardião está apagando as luzes.", "Alguém trancou a porta por fora.", "Conferindo os recortes de jornal."],
  ordem: ["Reunindo a equipe na sala de operações…", "Pendurando as fotos no quadro.", "Conferindo quem voltou da última missão.", "Acendendo as velas, uma por uma."],
  starwars: ["Segura o bicho, a nave está pousando!", "Abrindo o mapa da galáxia…", "Reunindo a tripulação na ponte.", "O droide está conferindo a lista de presença."],
  cyberpunk: ["Segura a fera, a equipe está chegando!", "Reservando a mesa dos fundos…", "Checando se o lugar está grampeado.", "O contato já está a caminho."],
};
const STAY = 2600;

/**
 * Espera em forma de balão de fala: a batalha em miniatura e alguém comentando no tom
 * do sistema. `float` cobre a tela enquanto a ficha é salva; sem ele, entra no lugar em
 * que for posto. `table` troca as falas pelas de quem está abrindo uma mesa.
 */
export function BattleBalloon({ system, float = false, table = false }: { system: PlaySystem; float?: boolean; table?: boolean }) {
  const lines = (table ? TABLE_LINES : LINES)[system];
  const [line, setLine] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setLine((n) => (n + 1) % lines.length), STAY);
    return () => clearInterval(id);
  }, [lines.length]);

  const balloon = (
    <div className="bb" style={systemVars(system)} aria-hidden>
      <div className="bb__window"><BattleMini /></div>
      <p key={line} className="bb__line">{lines[line]}</p>
      <span className="bb__bar" />
    </div>
  );
  if (!float) return balloon;
  if (typeof document === "undefined") return null;
  return createPortal(<div className="bb-cover"><span role="status" className="sr-only">Criando a ficha…</span>{balloon}</div>, document.body);
}

/** O mesmo balão para a abertura da ficha ou da mesa, com o sistema tirado do endereço. */
export function SheetBalloon({ table }: { table?: boolean }) {
  const system = usePathname().match(/^\/dashboard\/([a-z0-9]+)\//)?.[1];
  return system && system in LINES ? <BattleBalloon system={system as PlaySystem} table={table} /> : null;
}
