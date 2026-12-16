import { describe, expect, it } from "vitest";
import { attacksOf, draftSheet } from "@/app/dashboard/dnd/_ficha/model";

const bases = { str: 8, dex: 14, con: 14, int: 8, wis: 10, cha: 15 };

describe("ficha ao vivo da 5ª Edição", () => {
  it("começa vazia e preenche só o que já foi escolhido", () => {
    const vazia = draftSheet({}, false);
    expect(vazia.scores).toBeNull();
    expect([vazia.hp, vazia.ac, vazia.race, vazia.className]).toEqual(["", "", "", ""]);

    const comRaca = draftSheet({ raceId: "anao", subraceId: "anao-colina" }, false);
    expect(comRaca.racial).toEqual({ con: 2, wis: 1 });
    expect(comRaca.speed).toBe("7,5 m");
  });

  it("faz as mesmas contas de PV e CA do servidor", () => {
    // Anão da Colina: CON 14+2; d12 + 3 + 1. Bárbaro sem armadura: 10 + DES + CON.
    const barbaro = draftSheet({ raceId: "anao", subraceId: "anao-colina", classId: "barbaro", abilityBases: bases }, true);
    expect([barbaro.hp, barbaro.ac]).toEqual(["16", "15"]);
    // Linhagem Dracônica: +1 PV e CA 13 + DES.
    const draconico = draftSheet({ raceId: "tiefling", classId: "feiticeiro", subclassId: "linhagem-draconica", abilityBases: bases }, true);
    expect([draconico.hp, draconico.ac]).toEqual(["9", "15"]);
  });

  it("acha as armas mesmo dentro de itens compostos e no plural", () => {
    const scores = { ...bases };
    const nomes = attacksOf(["duas machadinhas", "Couro, arco longo e 20 flechas", "2 adagas", "par de espadas curtas", "Pacote de explorador e 4 azagaias"], scores, 2).map((a) => a.name);
    expect(nomes).toEqual(["Machadinha", "Arco Longo", "Adaga", "Espada Curta", "Azagaia"]);
    const [adaga] = attacksOf(["Adaga"], scores, 2);
    expect([adaga.hit, adaga.damage]).toEqual(["+4", "1d4+2"]);
  });
});
