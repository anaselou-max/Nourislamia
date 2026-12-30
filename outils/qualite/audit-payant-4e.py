"""Essai payant 4E, seulement avec l'accord du propriétaire (1 $ au plus, tout compris) : python3 outils/qualite/audit-payant-4e.py <adresse de la version d'essai> <sortie.json> <nombre d'envois au plus> [passes, ex. B,C]
Avant chaque appel, sa borne la plus haute (un jeton par octet envoyé, toute la sortie permise) est réservée ; si dépensé + réservé dépasse le plafond, l'appel ne part pas. Un coût non rendu compte pour sa borne.
Trois appels à la fois au plus. L'accès temporaire reste en mémoire et il est révoqué à la fin, même en cas d'échec. Un envoi déjà fait n'est jamais refait."""
import concurrent.futures as F, json, os, signal, sys, time, urllib.error, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
E = {'__name__': 'essai'}; exec(compile(open(os.path.join(sys.path[0], 'essai-payant.py'), encoding='utf-8').read(), 'essai-payant.py', 'exec'), E)      # mêmes gestes, éprouvés : accès, révocation
PLAFOND, D = 1.0, 'docs/qualite/v14/'

def poser(base, cle, x, borne):
    d = time.time(); r = urllib.request.Request(base + '/api/chat', method='POST', data=json.dumps({'mode': 'audit', 'lang': 'fr', 'essai': borne, 'entree': x['entree']}).encode(), headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json', 'Origin': base, 'x-vercel-protection-bypass': cle})
    try: e = json.load(urllib.request.urlopen(r, timeout=200))
    except urllib.error.HTTPError as h: e = {'engage': borne, 'appels': [], 'faute': f'HTTP {h.code} {h.read()[:160]!r}', 'arret': True}
    except Exception as h: e = {'engage': borne, 'appels': [], 'faute': 'coût inconnu, borne comptée : ' + type(h).__name__, 'arret': True}
    return {'id': x['id'], 'passe': x['passe'], 'jeu': x['jeu'], 'borne': borne, **e, 'secondes': round(time.time() - d, 1)}
def main():
    signal.signal(signal.SIGTERM, E['coupe']); signal.signal(signal.SIGHUP, E['coupe']); base, sortie, n = sys.argv[1].rstrip('/'), sys.argv[2], int(sys.argv[3]); passes = sys.argv[4].split(',') if len(sys.argv) > 4 else ['B', 'C', 'B2']
    faits = json.load(open(sortie)) if os.path.exists(sortie) else []; vus, depense, bornes = {x['id'] for x in faits}, sum(x['engage'] for x in faits), json.load(open(D + 'bornes.json')); file = [x for x in json.load(open(D + 'envois.json')) if x['id'] not in vus and x['passe'] in passes][:n]; anciens, cle, cours, stop = E['acces'](), None, {}, ''
    try:
        cle = next(iter(set(E['api']('PATCH', '/v1/projects/nimax/protection-bypass', {'generate': {}})['protectionBypass']) - anciens)); time.sleep(8)
        with F.ThreadPoolExecutor(3) as P:
            while file and not stop or cours:
                while file and not stop and len(cours) < 3 and depense + sum(cours.values()) + bornes[file[0]['id']] <= PLAFOND: x = file.pop(0); cours[P.submit(poser, base, cle, x, bornes[x['id']])] = bornes[x['id']]
                if not cours: print('arrêt : le reste ne couvre plus la borne d’un appel'); break
                for f in F.wait(cours, return_when=F.FIRST_COMPLETED)[0]:
                    del cours[f]; r = f.result(); depense += r['engage']; stop = stop or r.pop('arret', ''); faits.append(r); json.dump(faits, open(sortie, 'w'), ensure_ascii=False, indent=1); a = (r['appels'] or [{}])[0]
                    print(r['id'], r['passe'], r['jeu'], f"{r['engage']:.4f} $ (borne {r['borne']:.4f}), total {depense:.4f} $", a.get('entree'), a.get('sortie'), r['secondes'], 's', r.get('faute', ''), flush=True)
    finally:
        if cle: E['revoquer'](base, cle, anciens)
main()
