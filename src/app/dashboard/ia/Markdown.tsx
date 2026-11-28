import { Fragment, type ReactNode } from "react";

// Markdown mínimo para a resposta da IA: ##/### títulos, listas (- e 1.),
// **negrito** e *itálico*. Sem dangerouslySetInnerHTML: o texto vem de fora e
// vira só nós de texto do React, então não há como injetar HTML.

function inline(texto: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) out.push(texto.slice(ultimo, m.index));
    const t = m[0];
    out.push(t.startsWith("**") ? <strong key={k++}>{t.slice(2, -2)}</strong> : <em key={k++}>{t.slice(1, -1)}</em>);
    ultimo = m.index + t.length;
  }
  if (ultimo < texto.length) out.push(texto.slice(ultimo));
  return out;
}

export function Markdown({ texto }: { texto: string }) {
  const blocos: ReactNode[] = [];
  let lista: { ordenada: boolean; itens: string[] } | null = null;
  let k = 0;

  const fechaLista = () => {
    if (!lista) return;
    const Tag = lista.ordenada ? "ol" : "ul";
    blocos.push(<Tag key={k++}>{lista.itens.map((i, n) => <li key={n}>{inline(i)}</li>)}</Tag>);
    lista = null;
  };

  for (const linha of texto.split("\n")) {
    const l = linha.trimEnd();
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    const ul = /^\s*[-*]\s+(.*)$/.exec(l);
    const ol = /^\s*\d+[.)]\s+(.*)$/.exec(l);
    if (h) {
      fechaLista();
      blocos.push(h[1].length <= 2 ? <h3 key={k++}>{inline(h[2])}</h3> : <h4 key={k++}>{inline(h[2])}</h4>);
    } else if (ul || ol) {
      const ordenada = !!ol;
      if (lista && lista.ordenada !== ordenada) fechaLista();
      lista ??= { ordenada, itens: [] };
      lista.itens.push((ul ?? ol)![1]);
    } else if (!l.trim()) {
      fechaLista();
    } else {
      fechaLista();
      blocos.push(<p key={k++}>{inline(l)}</p>);
    }
  }
  fechaLista();
  return <Fragment>{blocos}</Fragment>;
}
