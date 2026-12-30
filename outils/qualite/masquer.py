"""Prépare la lecture masquée des paires : python3 outils/qualite/masquer.py <essai.json> <dossier hors du dépôt>
Écrit lecture.txt (réponses et passages cités, sous des lettres tirées au sort) et cle.json, à n'ouvrir qu'après les notes. Rien sur le réglage, le coût ni le nombre de passages."""
import json, re, secrets, sys, pathlib
E, D = json.load(open(sys.argv[1])), pathlib.Path(sys.argv[2]); D.mkdir(parents=True, exist_ok=True); assert not (D / 'cle.json').exists(), 'déjà tirée au sort'
l = list(E); secrets.SystemRandom().shuffle(l); lettres, cle, t = 'KLMNPRST', {}, []
for a, x in zip(lettres, l): cle[a] = [x['id'], x['configuration']]
for a in sorted(cle, key=lambda a: (cle[a][0], a)):
    x = next(y for y in E if [y['id'], y['configuration']] == cle[a]); r = x['essai']['retenu'] or x['reponse']; t.append(f"\n################ {a} — {x['id']}\n{x['q']}\n\n{r}\n\n---- passages cités")
    for k in dict.fromkeys(re.findall(r'\[\[p:([a-z]+:[\d:]+)\]\]', r)): i, ref = k.split(':', 1); p = x['essai']['passages'].get(f'{i}/{ref}'); t.append(f"[{k}] {p['t'] if p else 'ABSENT DU DOSSIER'}")
json.dump(cle, open(D / 'cle.json', 'w')); (D / 'lecture.txt').write_text('\n'.join(t)); print('prêt :', len(cle), 'réponses')
