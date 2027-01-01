"""CORAN 04 — étape 6 : les anciennes réponses. python3 outils/coran-citations/anciennes.py <registre.json> <src.json> <sortie.json> [branche]
Traces réelles, lues dans l'historique git : ce que l'IA a reçu, ce qu'elle a rendu. Quatre niveaux jamais confondus : accessible, transmis, cité, a pu influencer.
Un passage est dit transmis seulement si ses mots, dans le même ordre, se lisent dans un texte envoyé à l'IA."""
import json, subprocess, sys
sys.dont_write_bytecode = True
from commun import *
def main(reg, src, o, br='origin/claude/ia-4f2-comprehension'):
    git = lambda *a: subprocess.run(['git', '-C', R, *a], capture_output=True, text=True).stdout
    fs = [f for f in git('ls-tree', '-r', '--name-only', br, 'docs/qualite').split('\n') if re.search(r'(essai|reponses|envois|rejeu).*\.json$', f)]
    plat = lambda t: ' ' + ' '.join(filter(None, (lettres(m[0]) for m in mots(t)))) + ' '
    T, REP = [], {}
    def voir(x, f, p, q, rep=False):
        if isinstance(x, dict):
            q = next((x[k] for k in ('id', 'question', 'q') if isinstance(x.get(k), str)), q)
            for k, v in x.items():
                r = rep or k in ('reponse', 'final', 'brut') or f.endswith('reponses-2026-12-26.json') and k == 't'
                if k in ('reponse', 'final') or f.endswith('reponses-2026-12-26.json') and k == 't':
                    if isinstance(v, str) and len(v) > 40: REP.setdefault(hashlib.sha256(v.encode()).hexdigest(), [f, str(q)[:70]])
                voir(v, f, p + '.' + k, q, r)
        elif isinstance(x, list): [voir(v, f, p, q, rep) for v in x]
        elif isinstance(x, str) and len(x) > 15 and re.search('[\u0621-\u064a]{2}', x): T.append((f, p, str(q)[:70], rep, plat(x)))
    for f in fs:
        try: voir(json.loads(git('show', f'{br}:{f}')), f, '', '')
        except ValueError: pass
    vu, U = set(), []
    for t in T:
        k = (t[0], t[2], t[3], t[4])
        if k not in vu: vu.add(k); U.append(t)
    C = {z['identifiant']: z['categorie'] for z in json.load(open(reg, encoding='utf8'))}; S = {}
    for b in json.load(open(src, encoding='utf8')):
        x = plat(b['brut']); 
        if len(x.split()) < 4: continue
        l = [(f, p, q, rep) for f, p, q, rep, t in U if x in t]
        # le contexte juste avant doit aussi s'y trouver : sinon c'est peut-être un autre livre qui cite le même verset
        ctx = ' '.join(plat(b['avant']).split()[-3:]); m = [(f, p, q, rep) for f, p, q, rep, t in U if f' {ctx}{x}' in t]
        if l: S[b['id']] = dict(livre=b['livre'], categorie=C[b['id']], memes_mots=len(l), meme_passage=[dict(fichier=f, ou=p, question=q, dans='réponse' if rep else 'texte envoyé') for f, p, q, rep in m])
    json.dump(dict(reponses=len(REP), essais=collections.Counter(v[0] for v in REP.values()), textes=len(U), passages=S), open(o, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print('réponses distinctes', len(REP), collections.Counter(v[0] for v in REP.values())); print('textes envoyés ou rendus', len(U)); print('passages retrouvés', len(S), 'même passage', sum(bool(v['meme_passage']) for v in S.values()))
    for k, v in S.items():
        if v['categorie'] != 15: print(k, v['livre'], v['categorie'], v['memes_mots'], sorted({(z['fichier'].split('/')[2] + '/' + z['fichier'].split('/')[-1], z['question'][:40], z['dans']) for z in v['meme_passage']}))
import hashlib
if __name__ == '__main__': main(*sys.argv[1:])
