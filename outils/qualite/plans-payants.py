"""Plans de recherche écrits par la vraie IA, seulement avec l'accord du propriétaire : python3 outils/qualite/plans-payants.py <adresse de la version d'essai> <jeu.json> <sortie.json> <plafond en dollars> [nombre de questions]
Un appel par question, l'un après l'autre. Avant chacun, le serveur refuse si son coût maximal ne tient plus dans le reste. Un coût non rendu compte pour ce maximum, et tout s'arrête.
L'accès temporaire reste en mémoire et il est révoqué à la fin, même en cas d'échec. Reprendre : relancer la même commande, les questions déjà faites sont passées."""
import json, os, signal, sys, time, urllib.error, urllib.request
sys.argv, ARG = [sys.argv[0]], sys.argv[1:]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'essai-payant.py'), encoding='utf-8').read().rsplit('\nmain()', 1)[0]; E = {}; exec(compile(src, 'essai-payant.py', 'exec'), E)      # mêmes gestes, éprouvés : accès, révocation
NEUF = os.environ.get('PLAN') == '4f2'; MAX = .04 if NEUF else .03      # 4F.2 : 2 000 jetons écrits, 0,036 $ au plus ; plus que le coût maximal d'un appel : 1 500 jetons écrits et la consigne entière

def poser(base, cle, q, reste):
    r = urllib.request.Request(base + '/api/chat', method='POST', data=json.dumps({'mode': 'plan', 'version': '4f2' if NEUF else '', 'lang': 'fr', 'essai': reste, 'messages': [{'role': 'user', 'content': q['q']}]}).encode(), headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json', 'Origin': base, 'x-vercel-protection-bypass': cle})
    d = time.time(); e = json.load(urllib.request.urlopen(r, timeout=80)); return {'id': q['id'], **e, 'secondes': round(time.time() - d, 1)}
def main():
    signal.signal(signal.SIGTERM, E['coupe']); base, jeu, sortie, plafond = ARG[0].rstrip('/'), ARG[1], ARG[2], float(ARG[3]); assert plafond <= 1.4; n = int(ARG[4]) if len(ARG) > 4 else 1000
    faits = json.load(open(sortie)) if os.path.exists(sortie) else []; vus = {x['id'] for x in faits}; depense = sum(x['engage'] for x in faits); anciens = E['acces'](); cle = None
    try:
        cle = next(iter(set(E['api']('PATCH', '/v1/projects/nimax/protection-bypass', {'generate': {}})['protectionBypass']) - anciens)); time.sleep(5)
        for q in [q for q in json.load(open(jeu))['questions'] if q['id'] not in vus][:n]:
            if plafond - depense < MAX: print('arrêt : le reste ne couvre plus un appel'); break
            try: r = poser(base, cle, q, round(plafond - depense, 4))
            except urllib.error.HTTPError as e: print(q['id'], 'HTTP', e.code, e.read()[:200]); break
            except Exception as e: r = {'id': q['id'], 'engage': MAX, 'appels': [], 'faute': 'coût inconnu, maximum compté : ' + type(e).__name__}
            depense += r['engage']; faits.append(r); json.dump(faits, open(sortie, 'w'), ensure_ascii=False, indent=1); a = (r['appels'] or [{}])[0]
            print(q['id'], f"{r['engage']:.4f} $, total {depense:.4f} $", a.get('entree'), a.get('sortie'), r.get('secondes'), 's', r.get('faute', ''), flush=True)
            if not r['appels'] and 'plan' not in r: break
    finally:
        if cle:
            for k in range(5):
                try: E['api']('PATCH', '/v1/projects/nimax/protection-bypass', {'revoke': {'secret': cle, 'regenerate': False}})
                except Exception as e: print('révocation, essai', k + 1, type(e).__name__)
                if cle not in E['acces'](): break
                time.sleep(3)
            print('accès révoqué :', cle not in E['acces'](), '· accès restants :', len(E['acces']()), '(avant :', str(len(anciens)) + ')')
main()
