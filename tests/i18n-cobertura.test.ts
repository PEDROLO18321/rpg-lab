import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Todo texto escrito como { pt, en } precisa também das versões em espanhol e chinês.
// Conta as chaves `en:`, `es:` e `zh:` de cada arquivo de src: se um arquivo tem mais
// `en:` que `es:` ou `zh:`, algum texto ficou sem tradução (e cairia no inglês).
const SRC = join(__dirname, "..", "src");

function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nome) => {
    const caminho = join(dir, nome);
    if (statSync(caminho).isDirectory()) return arquivos(caminho);
    return /\.tsx?$/.test(nome) ? [caminho] : [];
  });
}

const conta = (texto: string, chave: string) =>
  (texto.match(new RegExp(`(?<![\\w.$])${chave}:\\s`, "g")) ?? []).length;

describe("tradução para espanhol e chinês", () => {
  it("todo texto com versão em inglês também tem espanhol e chinês", () => {
    const faltando = arquivos(SRC)
      .filter((f) => !f.includes(join("lib", "i18n")))
      .map((f) => {
        const texto = readFileSync(f, "utf8");
        const en = conta(texto, "en");
        const es = conta(texto, "es");
        const zh = conta(texto, "zh");
        return { arquivo: f.slice(SRC.length + 1).replace(/\\/g, "/"), en, es, zh };
      })
      .filter(({ en, es, zh }) => en > es || en > zh)
      .map(({ arquivo, en, es, zh }) => `${arquivo}: ${en} en, ${es} es, ${zh} zh`);
    expect(faltando).toEqual([]);
  });
});
