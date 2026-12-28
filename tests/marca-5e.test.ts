// ─── Marca do sistema 5E fora do texto do app ────────────────────────────────
// O produto chama o sistema de "5ª Edição (SRD)" e só pode se dizer
// "compatível com a 5ª edição". A opção fechada "D&D 5", liberada conta a conta, é
// a única que usa o nome, e só nos dois registros listados em EXCECOES. Este teste lê cada .ts/.tsx de src/ com o
// parser do TypeScript e olha só o que vira texto: strings, templates e texto
// de JSX. Por isso comentários, identificadores (DndSheet, dndNpc) e caminhos de
// import ("@/assets/systems/D&D.webp") nunca contam — não precisam de exceção.

import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const SRC = join(__dirname, "..", "src");

const PROIBIDOS: { term: string; re: RegExp }[] = [
  { term: "Dungeons & Dragons", re: /dungeons\s*(&|and|e)\s*dragons/i },
  { term: "D&D", re: /\bD\s?&\s?D\b/i },
  { term: "DnD", re: /\bDnD\b/ },
  { term: "Dungeon Master", re: /dungeon\s+master/i },
  { term: "Livro do Jogador", re: /livro do jogador/i },
  { term: "Guia do Mestre", re: /guia do mestre/i },
  { term: "Manual dos Monstros", re: /manual dos monstros/i },
  { term: "Wizards", re: /\bwizards\b/i },
  { term: "Reinos Esquecidos", re: /reinos esquecidos/i },
  { term: "Forgotten Realms", re: /forgotten realms/i },
  { term: "Faerûn", re: /faer[uû]n/i },
  { term: "Greyhawk", re: /greyhawk/i },
  { term: "Strahd", re: /strahd/i },
  { term: "Baldur", re: /baldur/i },
];

// Exceções: arquivo (relativo a src/, com "/") → termos permitidos nele.
const EXCECOES: Record<string, { termos: string[]; motivo: string }> = {
  "app/licencas/page.tsx": {
    termos: ["Wizards"],
    motivo: "texto de atribuição do SRD 5.1, que a licença CC BY 4.0 exige sem alteração",
  },
  "app/licencas/ogl/page.tsx": {
    termos: ["Wizards"],
    motivo: "texto integral da Open Game License, que a seção 10 manda reproduzir",
  },
  "components/ui/systemArt.ts": { termos: ["D&D"], motivo: "nome da opção fechada D&D 5, pedido pelo dono do produto" },
  "lib/campaign/registry.ts": { termos: ["D&D"], motivo: "nome da opção fechada D&D 5, pedido pelo dono do produto" },
};

// Pastas fora da varredura: src/generated é o cliente do Prisma, gerado e fora
// do git (está no .gitignore); nada dali aparece na tela.
const PASTAS_IGNORADAS = new Set([join(SRC, "generated")]);

function arquivos(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return PASTAS_IGNORADAS.has(p) ? [] : arquivos(p);
    return /\.tsx?$/.test(e.name) && !e.name.endsWith(".d.ts") ? [p] : [];
  });
}

/** Caminho de módulo: `import x from "..."`, `export … from "..."`, `import("...")`, `require("...")`. */
function ehModulo(node: ts.Node): boolean {
  const pai = node.parent;
  if (!pai) return false;
  if ((ts.isImportDeclaration(pai) || ts.isExportDeclaration(pai)) && pai.moduleSpecifier === node) return true;
  if (ts.isExternalModuleReference(pai) || (ts.isLiteralTypeNode(pai) && ts.isImportTypeNode(pai.parent))) return true;
  if (ts.isCallExpression(pai) && pai.arguments[0] === node) {
    const f = pai.expression;
    return f.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(f) && f.text === "require");
  }
  return false;
}

const decodifica = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&#38;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ");

interface Achado { arquivo: string; linha: number; termo: string; trecho: string }

/** Procura os termos proibidos no texto de um arquivo; `rel` é o caminho relativo a src/. */
function varreFonte(rel: string, fonte: string): Achado[] {
  const permitidos = new Set(EXCECOES[rel]?.termos ?? []);
  // Atalho: sem nenhum termo no arquivo bruto, não há o que parsear.
  const bruto = decodifica(fonte);
  if (!PROIBIDOS.some((p) => !permitidos.has(p.term) && p.re.test(bruto))) return [];
  const sf = ts.createSourceFile(rel, fonte, ts.ScriptTarget.Latest, true,
    rel.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const achados: Achado[] = [];

  const confere = (node: ts.Node, texto: string) => {
    const t = decodifica(texto);
    for (const p of PROIBIDOS) {
      if (permitidos.has(p.term)) continue;
      const m = p.re.exec(t);
      if (!m) continue;
      const linha = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      const ini = Math.max(0, m.index - 30);
      achados.push({ arquivo: rel, linha, termo: p.term, trecho: t.slice(ini, m.index + m[0].length + 30).trim() });
    }
  };

  const visita = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (!ehModulo(node)) confere(node, node.text);
    } else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      confere(node, node.text);
    } else if (ts.isJsxText(node)) {
      confere(node, node.getText(sf));
    }
    ts.forEachChild(node, visita);
  };
  visita(sf);
  return achados;
}

describe("marca do sistema 5E", () => {
  it("nenhum texto do app usa nome de marca, livro, cenário ou personagem fechado", () => {
    const achados = arquivos(SRC).flatMap((f) =>
      varreFonte(relative(SRC, f).split(sep).join("/"), readFileSync(f, "utf8")));
    const relatorio = achados.map((a) => `${a.arquivo}:${a.linha} [${a.termo}] …${a.trecho}…`);
    expect(relatorio).toEqual([]);
    // Lê todo o src: com a bateria inteira rodando em paralelo, passava dos 5 s padrão.
  }, 30_000);

  it("as exceções continuam necessárias (lista pequena e sem sobra)", () => {
    for (const [rel, { termos }] of Object.entries(EXCECOES)) {
      const fonte = readFileSync(join(SRC, ...rel.split("/")), "utf8");
      for (const termo of termos) {
        const p = PROIBIDOS.find((x) => x.term === termo)!;
        expect(p.re.test(fonte), `${rel} não usa mais "${termo}": tire a exceção`).toBe(true);
      }
    }
  });

  it("acha o termo em string, template e JSX, e ignora comentário e import", () => {
    const casos = [
      `import x from "@/assets/D&D.webp"; // D&D no comentário\nconst DndSheet = "ok";`,
      `const a = "Ficha de D&D";`,
      `const a = <p title="Dungeon Master">Dungeons &amp; Dragons</p>;`,
      "const a = `Guia do Mestre ${1}`;",
    ];
    expect(casos.map((c) => varreFonte("teste.tsx", c).map((a) => a.termo))).toEqual([
      [], ["D&D"], ["Dungeon Master", "Dungeons & Dragons"], ["Guia do Mestre"],
    ]);
  });
});
