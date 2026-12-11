import { describe, expect, it } from "vitest";
import { IA_FOCOS, IA_MODES, IA_SYSTEMS, montaPrimeiraMensagem, montaSistema, rolaDado } from "@/lib/ia/prompts";
import { SYSTEM_ORDER } from "@/components/ui/systemArt";

describe("Mestre IA — prompts", () => {
  it("cobre os seis sistemas e os três modos", () => {
    for (const s of SYSTEM_ORDER) expect(IA_SYSTEMS[s]?.regras.length).toBeGreaterThan(20);
    expect(IA_MODES.map((m) => m.id)).toEqual(["campanha", "personagem", "aventura"]);
    for (const m of IA_MODES) expect(IA_FOCOS[m.id].length).toBeGreaterThan(0);
  });

  it("Cthulhu e Cyberpunk (conteúdo de fã) mandam não copiar os livros", () => {
    expect(IA_SYSTEMS.cthulhu.regras).toContain("Não copie texto dos livros da Chaosium");
    expect(IA_SYSTEMS.cyberpunk.regras).toContain("fichas oficiais de NPCs");
  });

  it("a instrução de sistema traz o sistema escolhido e as regras de conduta", () => {
    const s = montaSistema({ mode: "campanha", system: "cyberpunk" });
    expect(s).toContain("Cyberpunk RED");
    expect(s).toContain("português do Brasil");
    expect(s).toContain("Fale apenas de RPG");
    expect(s).toContain("Não transcreva texto dos livros");
  });

  it("cada modo pede uma tarefa diferente", () => {
    const camp = montaSistema({ mode: "campanha", system: "dnd" });
    const pers = montaSistema({ mode: "personagem", system: "dnd" });
    const avent = montaSistema({ mode: "aventura", system: "dnd" });
    expect(camp).toContain("Arco em três atos");
    expect(pers).toContain("Dois segredos");
    expect(avent).toContain("O que você faz?");
    expect(avent).toContain("Nunca decida pelo personagem");
  });

  it("Star Wars usa a regra do site: 18 classes, Caminho no nível 20, máximo 2000", () => {
    const s = montaSistema({ mode: "personagem", system: "starwars" });
    expect(s).toContain("18 classes");
    expect(s).toContain("nível 20");
    expect(s).toContain("2000");
  });

  it("a primeira mensagem leva o que o usuário preencheu", () => {
    const m = montaPrimeiraMensagem({ mode: "campanha", system: "ordem", foco: "Horror", detalhes: "Grupo em São Paulo" });
    expect(m).toContain("Tipo de campanha: Horror.");
    expect(m).toContain("Grupo em São Paulo");
    expect(m).not.toContain("Surpreenda-me");
  });

  it("sem nada preenchido, pede surpresa; na aventura, inclui o personagem", () => {
    expect(montaPrimeiraMensagem({ mode: "personagem", system: "tormenta" })).toContain("Surpreenda-me");
    const a = montaPrimeiraMensagem({ mode: "aventura", system: "cthulhu", jogador: "Dr. Alves, médico" });
    expect(a).toContain("cena de abertura");
    expect(a).toContain("Meu personagem: Dr. Alves, médico.");
  });

  it("o dado vai de 1 ao número de lados", () => {
    expect(rolaDado(20, () => 0)).toBe("[d20: 1]");
    expect(rolaDado(20, () => 0.9999)).toBe("[d20: 20]");
    expect(rolaDado(100, () => 0.5)).toBe("[d100: 51]");
  });

  it("corta texto livre muito longo", () => {
    const m = montaPrimeiraMensagem({ mode: "personagem", system: "dnd", detalhes: "x".repeat(5000) });
    expect(m.length).toBeLessThan(2200);
  });
});
