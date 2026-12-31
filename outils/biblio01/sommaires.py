"""Compare nos sommaires à ceux que hdith.com annonce, chapitre par chapitre (nombres seulement, aucun texte repris).
Usage : python3 outils/biblio01/sommaires.py          (réseau, environ 60 requêtes, lecture seule)
Un écart n'est pas un manque prouvé : les deux comptes n'ont pas la même manière de compter."""
import sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from commun import *
REF = dict(bukhari=1, muslim=2, abudawud=3, tirmidhi=4, nasai=5, ibnmajah=6, malik=7, ahmad=8, darimi=9, ibnhibban=10, ibnkhuzayma=11, abdrazzaq=16, shamail=33, adab=2534, lalikai=2314, riyad=2121, bulugh=2701)


def lire_page(u):
    for k in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json'}), timeout=30))
        except Exception as e: err = e; time.sleep(3 * (k + 1))
    raise err


def sommaire(i):
    out, p = [], 1
    while p:
        d = lire_page(f'https://hdith.com/api/v1/books/{i}/toc?per_page=100&page={p}'); out += d['data']; p = d['meta'].get('next_page')
    return [(x['title'], x['hadith_count']) for x in out]


def cle(t):
    t = re.sub(r'\b(كتاب|ابواب|باب|كتب|مسند|حديث|رضي الله|تعالي|عنه|عنها|عنهم|عنهما|عن رسول الله|عن النبي|ﷺ|و?سننها|والسنه فيها)\b', ' ', norme(t))
    return ' '.join(re.sub(r'^(ال|و)', '', m) for m in t.split())


def ici(livre):
    """Nombre de passages (hors titres) par section de premier niveau."""
    x = lire(f'assets/livres/{livre}/index.json.gz'); toc = x['toc']; ids = x['ids'].split(); bornes = [t[1] for t in toc] + [len(ids)]
    genre = [u[1] for u in unites(livre)]
    return [(t[0], sum(g != 'k' for g in genre[a:b])) for t, a, b in zip(toc, bornes, bornes[1:])]


def main():
    with ThreadPoolExecutor(3) as P: R = dict(zip(REF, P.map(sommaire, REF.values())))
    out = {}
    for livre, i in REF.items():
        A, B = ici(livre), R[livre]; reste = list(B); ecarts, absents_ref, apparies = [], [], 0
        for t, n in A:
            c = cle(t); q = [b for b in reste if cle(b[0]) == c] or [b for b in reste if c and set(cle(b[0]).split()) and len(set(c.split()) & set(cle(b[0]).split())) / len(set(c.split()) | set(cle(b[0]).split())) >= .6]
            if not q: absents_ref.append([t, n]); continue
            reste.remove(q[0]); apparies += 1
            if abs(n - q[0][1]) > max(5, .1 * max(n, q[0][1])): ecarts.append({'chapitre': t, 'ici': n, 'reference': q[0][1]})
        out[livre] = {'reference': f'https://hdith.com/encyclopedia/book/b-{i}', 'sections_ici': len(A), 'sections_reference': len(B), 'passages_ici': sum(n for _, n in A), 'textes_reference': sum(n for _, n in B),
                      'apparies': apparies, 'ecarts_plus_de_10_pour_cent': ecarts, 'titres_ici_non_apparies': absents_ref, 'titres_reference_non_apparies': [list(b) for b in reste]}
        o = out[livre]; print(livre, o['sections_ici'], o['sections_reference'], o['passages_ici'], o['textes_reference'], 'appariés', apparies, 'écarts', len(ecarts), 'sans pendant ici', len(absents_ref), 'réf', len(reste))
    ecrire('sommaires.json', out)


if __name__ == '__main__': main()
