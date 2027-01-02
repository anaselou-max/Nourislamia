"""Version d'essai privée de CORAN 04D : python3 outils/coran-04d/apercu.py dossier <sortie> | publier
Le dernier commit, plus le menu « Essai » et les 87 signes, et l'IA coupée. Jamais en production. Reprend les contrôles de outils/coran-protection/apercu.py."""
import importlib.util, json, os, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(os.path.dirname(ICI))
s = importlib.util.spec_from_file_location('apercu_coran', RACINE + '/outils/coran-protection/apercu.py'); A = importlib.util.module_from_spec(s); s.loader.exec_module(A)
MODULES = ['outils/coran-04b/strategies.mjs', 'outils/coran-04b/graphe.mjs', 'outils/coran-04b/negations.mjs', 'outils/coran-04b/mots.mjs', 'outils/coran-citations/prototype/coherence.mjs'] + ['outils/coran-04c/' + f + '.mjs' for f in ('situations', 'logique', 'portee', 'dependances', 'structure', 'fidelite')] + ['outils/coran-04d/structure.mjs', 'outils/coran-04d/consolider.mjs']


def construire():
    commit, c, _ = A.construire('A'); del c['essai-coran/menu.js']; avant = set(c)
    c['index.html'] = c['index.html'].replace(b'/essai-coran/menu.js', b'/essai-sens/menu.js'); lire = lambda f: open(os.path.join(RACINE, f), 'rb').read()
    for f, d in (('menu.js', '04d'), ('avis.js', '04b')): c['essai-sens/' + f] = lire(f'outils/coran-{d}/apercu/' + f).replace(b'@@COMMIT@@', commit[:7].encode())
    c['essai-sens/signaux.json'] = subprocess.check_output(['node', RACINE + '/outils/coran-04c/signaux.mjs'], stderr=subprocess.DEVNULL); assert len(json.loads(c['essai-sens/signaux.json'])) == 87
    for f in MODULES: c[f] = lire(f)
    print('ajoutés :', ', '.join(sorted(set(c) - avant))); return commit, c


if __name__ == '__main__':
    if sys.argv[1:2] not in (['dossier'], ['publier']): sys.exit(__doc__)
    commit, c = construire(); print('commit', commit, '·', len(c), 'fichiers')
    if sys.argv[1] == 'publier': A.publier(commit, c, '04d')
    else:
        for n, o in c.items(): p = os.path.join(sys.argv[2], n); os.makedirs(os.path.dirname(p), exist_ok=True) if os.path.dirname(p) else os.makedirs(sys.argv[2], exist_ok=True); open(p, 'wb').write(o)
