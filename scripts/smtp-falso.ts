// ─── Servidor de e-mail falso para os testes ─────────────────────────────────
// Fala o mínimo do SMTP para o nodemailer entregar a mensagem e guarda tudo na
// memória. Nada sai da máquina. Use com EMAIL_HOST=127.0.0.1 e EMAIL_PORT=<porta>.
import net from "node:net";

export interface Carta { para: string; assunto: string; corpo: string }

/** Decodifica um cabeçalho =?UTF-8?Q?...?= ou =?UTF-8?B?...?=. */
function decodifica(valor: string): string {
  // Partes codificadas seguidas: o espaço entre elas não faz parte do texto.
  return valor.replace(/\?=\s+=\?/g, "?==?").replace(/=\?utf-8\?([qb])\?([^?]*)\?=/gi, (_, tipo: string, txt: string) =>
    tipo.toLowerCase() === "b"
      ? Buffer.from(txt, "base64").toString("utf8")
      : Buffer.from(txt.replace(/_/g, " ").replace(/=([0-9a-f]{2})/gi, (_m, h: string) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8"),
  );
}

export function smtpFalso(porta: number) {
  const caixa: Carta[] = [];
  const server = net.createServer((sock) => {
    let buf = "";
    let para = "";
    let lendo = false;
    let dados: string[] = [];
    sock.write("220 smtp-falso\r\n");
    sock.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      let i: number;
      while ((i = buf.indexOf("\r\n")) >= 0) {
        const linha = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (lendo) {
          if (linha === ".") {
            lendo = false;
            const texto = dados.join("\n");
            const fim = texto.indexOf("\n\n");
            const cab = texto.slice(0, fim).replace(/\n[ \t]+/g, " ");
            const assunto = decodifica(/^Subject: (.*)$/im.exec(cab)?.[1] ?? "");
            caixa.push({ para, assunto, corpo: texto.slice(fim + 2) });
            dados = [];
            sock.write("250 OK\r\n");
          } else dados.push(linha.startsWith("..") ? linha.slice(1) : linha);
          continue;
        }
        const cmd = linha.slice(0, 4).toUpperCase();
        if (cmd === "EHLO") sock.write("250-smtp-falso\r\n250-AUTH PLAIN\r\n250 8BITMIME\r\n");
        else if (cmd === "HELO") sock.write("250 smtp-falso\r\n");
        else if (cmd === "AUTH") sock.write("235 OK\r\n");
        else if (cmd === "RCPT") { para = /<([^>]+)>/.exec(linha)?.[1]?.toLowerCase() ?? ""; sock.write("250 OK\r\n"); }
        else if (cmd === "DATA") { lendo = true; sock.write("354 pode mandar\r\n"); }
        else if (cmd === "QUIT") { sock.write("221 tchau\r\n"); sock.end(); }
        else sock.write("250 OK\r\n");
      }
    });
    sock.on("error", () => {});
  });

  return {
    caixa,
    abre: () => new Promise<void>((ok) => server.listen(porta, "127.0.0.1", ok)),
    fecha: () => new Promise<void>((ok) => server.close(() => ok())),
    /** Espera chegar uma carta nova para `para` (contando a partir de `desde`). */
    async espera(para: string, desde: number, ms = 15_000): Promise<Carta> {
      const ate = Date.now() + ms;
      while (Date.now() < ate) {
        const c = caixa.slice(desde).find((x) => x.para === para);
        if (c) return c;
        await new Promise((r) => setTimeout(r, 100));
      }
      throw new Error(`nenhum e-mail chegou para ${para}`);
    },
  };
}

/** Os 6 dígitos do assunto ("123456 é o seu código do Ficha Forge"). */
export const codigoDe = (c: Carta) => /^(\d{6}) /.exec(c.assunto)?.[1] ?? "";
