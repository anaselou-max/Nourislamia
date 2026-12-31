"""Un livre est-il déjà dans un autre ? Part des suites de huit mots du petit livre qu'on retrouve dans le grand.
Usage : python3 outils/biblio01/contenance.py     (sans réseau, lecture seule)"""
from commun import *
PAIRES = [('tibb', 'zadmaad'), ('qisas', 'bidaya'), ('shamail', 'tirmidhi'), ('nawawi', 'bulugh'), ('riyad', 'bukhari'), ('bulugh', 'riyad'), ('risalashafii', 'umm'), ('luma', 'fatawa'), ('wasitiyya', 'fatawa'), ('bidayamujtahid', 'mughni'), ('tawhid', 'fatawa')]


def suites(b, pas=1):
    m = ' '.join(norme(texte(u)) for u in unites(b) if u[1] != 'k').split()
    return {hash(tuple(m[i:i + 8])) for i in range(0, len(m) - 8, pas)}


def main():
    out, memo = [], {}
    for a, b in PAIRES:
        A = suites(a, 3); B = memo.setdefault(b, suites(b)); out.append({'petit': a, 'grand': b, 'part_retrouvee_%': round(100 * len(A & B) / len(A), 1)}); print(out[-1], flush=True)
    ecrire_csv('contenance.csv', out)


if __name__ == '__main__': main()
