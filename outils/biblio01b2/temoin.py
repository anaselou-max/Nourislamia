"""Mesure le lot figé (tests/attributions/lot-01b2.json) contre un témoin qui n'a servi à aucune correction : les jugements d'al-Albani relevés par Dorar (dorar.net), relayés par l'API publique de hdith.com.
Usage : python3 -I outils/biblio01b2/temoin.py <dossier de travail> <sortie.csv> [références]. Lecture seule ; aucun texte de ce site n'est copié dans l'app."""
import csv, gzip, glob, json, pathlib, re, subprocess, sys, threading, time, urllib.parse
from concurrent.futures import ThreadPoolExecutor
RAC = pathlib.Path(__file__).resolve().parents[2]; sys.dont_write_bytecode = True; sys.path.insert(0, str(RAC / 'outils/bibliotheque')); sys.path.insert(0, str(RAC / 'outils/biblio01b2')); import garde_degres as G
D = pathlib.Path(sys.argv[1]); D.mkdir(exist_ok=True); VERROU = threading.Lock(); API = 'https://hdith.com/api/v1/'; LIVRE = {'abudawud': 'داود', 'tirmidhi': 'ترمذي', 'nasai': 'نسائي', 'ibnmajah': 'ماجه'}
def lire(chemin):
    f = D / (re.sub(r'\W+', '_', urllib.parse.unquote(chemin))[:120] + '.json')
    if not f.exists():
        for essai in range(8):      # 120 demandes par minute au plus, règle du site
            with VERROU: time.sleep(.56)
            x = subprocess.run(['curl', '-s', '-m', '20', API + chemin], capture_output=True).stdout
            if b'"data"' in x: f.write_bytes(x); break
            time.sleep(5)
    return json.loads(f.read_bytes()) if f.exists() else {}
T = {f'{b}:{s[0]}': s for b in LIVRE for f in glob.glob(str(RAC / f'assets/livres/{b}/ar/*.gz')) for s in json.loads(gzip.open(f).read()) if s[1] == 'h'}
mots = lambda s: G.plat(s).split(); from relecture import ar, en, FA, OK
sens = lambda t: 'faible' if t & FA else 'accepté' if t & OK else ''
def un(x):
    b = x['ref'].split(':')[0]; s = T[x['ref']]; corps = set(mots(' '.join(s[2:5]))); m = mots(s[3]) if len(mots(s[3])) > 3 else mots(' '.join(s[2:5]))[-10:]; V = []
    for q in (m[:9], m[3:12], m[-8:]):
        for v in lire(f'hadiths/check?q={urllib.parse.quote(" ".join(q))}').get('data') or []:
            t = set(mots(v.get('text', ''))); part = len(t & corps) / max(1, len(t))
            if 'لباني' in v.get('scholar', '') and part > .6: V.append((LIVRE[b] in G.plat(v['book']).replace('ة', 'ه') and bool(re.match('صحيح|ضعيف', G.plat(v['book']))), part, v['verdict'], v['book'], v['page_or_number']))
        if any(v[0] for v in V): break
    V.sort(reverse=True); return x, (V[0] if V and V[0][0] else None), V[1:3] if V and V[0][0] else V[:3]
if __name__ == '__main__':
    L = [{'ref': r, 'groupe': 'cas', 'valeur': next((v for q, v, *_ in T[r][5] if q == 'Al-Albani'), '')} for r in sys.argv[3].split(',')] if len(sys.argv) > 3 else json.loads((RAC / 'tests/attributions/lot-01b2.json').read_text())
    with ThreadPoolExecutor(6) as p: R = list(p.map(un, L))
    O = []; m = __import__('collections').Counter()
    for x, v, autres in R:
        k = 'non trouvé' if not v else 'même sens' if sens(ar(v[2])) == sens(en(x['valeur'])) else 'sens contraire' if sens(ar(v[2])) and sens(en(x['valeur'])) else 'à lire'; m[x['groupe'], k] += 1
        O.append({'reference': x['ref'], 'groupe': x['groupe'], 'valeur_base': x['valeur'], 'verdict_dorar': v[2] if v else '', 'livre': v[3] if v else '', 'numero_dans_ce_livre': v[4] if v else '', 'ressemblance': round(v[1], 2) if v else '', 'constat': k, 'autres_livres': ' ; '.join(f'{a[3]} : {a[2]}' for a in autres)[:160]})
    with open(sys.argv[2], 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(O[0])); w.writeheader(); w.writerows(O)
    [print(*k, n) for k, n in sorted(m.items())]; [print(o['reference'], o['groupe'], '|', o['valeur_base'], '|', o['verdict_dorar'][:80], '|', o['livre'], o['numero_dans_ce_livre'], '|', o['ressemblance'], o['constat']) for o in O if o['constat'] in ('sens contraire', 'à lire') or o['groupe'] == 'cas' or o['groupe'] != 'certain' and o['verdict_dorar']]
