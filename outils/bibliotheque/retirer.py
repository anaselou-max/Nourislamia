#!/usr/bin/env python3
"""Retire tout de suite un livre ou un passage de la bibliothèque, après un signalement confirmé, ou le remet.

    python3 outils/bibliotheque/retirer.py sadi              le livre entier (le serveur refuse ses fichiers)
    python3 outils/bibliotheque/retirer.py sadi/14:7         un passage : son texte est effacé des blocs, dans toutes les langues
    python3 outils/bibliotheque/retirer.py --remettre sadi   un livre ; un passage se remet en relançant importer.py

Puis valider le changement et publier. Le catalogue, la recherche, le lecteur et Nour l'oublient en même temps."""
import gzip
import hashlib
import json
import pathlib
import sys

L = pathlib.Path(__file__).resolve().parents[2] / 'assets/livres'
args = [a for a in sys.argv[1:] if a != '--remettre']
if len(args) != 1:
    sys.exit(__doc__)
quoi, remettre = args[0], '--remettre' in sys.argv
f = L / 'retraits.json'
R = json.loads(f.read_text())
registre = json.loads((L / 'registre.json').read_text())
livre, _, ref = quoi.partition('/')
assert livre in registre['editions'], 'livre inconnu'
if remettre:
    assert not ref, 'un passage se remet en relançant importer.py'
    R['retires'] = [x for x in R['retires'] if x != quoi]
else:
    if ref:
        fi = L / livre / 'index.json.gz'
        index = json.loads(gzip.decompress(fi.read_bytes()))
        i = index['ids'].split(' ').index(ref)
        n = max(k for k, c in enumerate(index['coupes']) if c <= i)
        for l, h in index['blocs'].items():
            b = L / livre / l / f'{n:03d}.json.gz'
            seg = json.loads(gzip.decompress(b.read_bytes()))
            assert seg[i - index['coupes'][n]][0] == ref
            seg[i - index['coupes'][n]] = [ref, 'r']
            o = json.dumps(seg, ensure_ascii=False, separators=(',', ':')).encode()
            b.write_bytes(gzip.compress(o, 9, mtime=0))
            h[n] = hashlib.sha256(o).hexdigest()[:12]
        o = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
        fi.write_bytes(gzip.compress(o, 9, mtime=0))
        registre['editions'][livre]['h'] = hashlib.sha256(o).hexdigest()[:12]
        (L / 'registre.json').write_text(json.dumps(registre, ensure_ascii=False, separators=(',', ':')))
    R['retires'] = sorted({*R['retires'], quoi})
f.write_text(json.dumps(R, ensure_ascii=False) + '\n')
print(quoi, 'remis' if remettre else 'retiré', '; il reste à valider et à publier')
