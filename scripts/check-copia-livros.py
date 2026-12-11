"""Acusa texto do catálogo parecido demais com os livros oficiais em português.

O conteúdo do SRD é livre em inglês; a tradução oficial (Galápagos) não é. Este
script compara cada string dos arquivos indicados com os livros guardados em
basement/ (fora do git) e lista as que repetem sequências longas de palavras.

Uso:
    python scripts/check-copia-livros.py src/lib/dnd/*.ts
    python scripts/check-copia-livros.py --livros "basement/D&D" --n 7 --limite 0.25 arquivo.ts

Sai com código 1 se alguma string passar do limite. Sem a pasta de livros, avisa
e sai com 0: a checagem só roda na máquina de quem tem os livros.
"""
import argparse
import glob
import os
import re
import sys
import unicodedata

WORD = re.compile(r"[0-9a-zà-ÿ]+")
STRING = re.compile(r'"((?:[^"\\\n]|\\.){20,})"|`((?:[^`\\]|\\.){20,})`')


def norm(texto: str) -> list[str]:
    texto = unicodedata.normalize("NFC", texto.lower())
    return WORD.findall(texto)


def shingles(palavras: list[str], n: int) -> set[tuple[str, ...]]:
    return {tuple(palavras[i : i + n]) for i in range(len(palavras) - n + 1)}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("arquivos", nargs="+")
    ap.add_argument("--livros", default="basement/D&D")
    ap.add_argument("--n", type=int, default=7, help="tamanho da sequência de palavras")
    ap.add_argument("--limite", type=float, default=0.25, help="fração de sequências iguais que reprova")
    args = ap.parse_args()

    livros = sorted(glob.glob(os.path.join(args.livros, "*.md")))
    if not livros:
        print(f"[aviso] nenhum livro em {args.livros}; checagem pulada")
        return 0

    indice: set[tuple[str, ...]] = set()
    for caminho in livros:
        with open(caminho, encoding="utf-8", errors="ignore") as f:
            indice |= shingles(norm(f.read()), args.n)

    reprovadas = 0
    for padrao in args.arquivos:
        for caminho in sorted(glob.glob(padrao)):
            with open(caminho, encoding="utf-8") as f:
                linhas = f.read().split("\n")
            for nl, linha in enumerate(linhas, 1):
                for m in STRING.finditer(linha):
                    texto = m.group(1) or m.group(2)
                    sh = shingles(norm(texto), args.n)
                    if not sh:
                        continue
                    iguais = len(sh & indice) / len(sh)
                    if iguais >= args.limite:
                        reprovadas += 1
                        print(f"{caminho}:{nl}: {iguais:.0%} igual ao livro — {texto[:90]}")
    print(f"{reprovadas} string(s) acima de {args.limite:.0%} (sequências de {args.n} palavras)")
    return 1 if reprovadas else 0


if __name__ == "__main__":
    sys.exit(main())
