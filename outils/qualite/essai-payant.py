"""Essai payant, seulement avec l'accord du propriétaire : python3 outils/qualite/essai-payant.py <adresse de la version d'essai> <sortie.json> <plafond en dollars>
Une question à la fois. Le serveur refuse tout appel dont le coût maximal ne tient plus dans le reste ; si le coût d'une question n'est pas rendu, tout s'arrête.
L'accès temporaire reste en mémoire, n'est jamais écrit ni affiché, et il est révoqué à la fin, même en cas d'échec."""
import json, sys, time, urllib.error, urllib.request

def api(methode, chemin, corps=None):
    r = urllib.request.Request('https://api.vercel.com' + chemin, data=json.dumps(corps).encode() if corps else None, method=methode, headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=60))
def acces(): return set((api('GET', '/v9/projects/nimax').get('protectionBypass') or {}).keys())
def poser(base, cle, q, reste):
    r = urllib.request.Request(base + '/api/chat', method='POST', data=json.dumps({'mode': 'chat', 'lang': q['lang'], 'versets': 1, 'essai': reste, 'messages': [{'role': 'user', 'content': q['q']}]}).encode(), headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json', 'Origin': base, 'x-vercel-protection-bypass': cle})
    debut, d = time.time(), {'reponse': '', 'essai': None, 'preuves': None, 'faute': ''}
    for l in urllib.request.urlopen(r, timeout=290).read().decode().split('\n'):
        if not l.startswith('data:'): continue
        e = json.loads(l[5:]); t = e['type']
        if t == 'content_block_delta': d['reponse'] += e['delta'].get('text', '')
        elif t == 'nour_essai': d['essai'] = e
        elif t == 'nour_preuves': d['preuves'] = e
        elif t == 'nour_erreur': d['faute'] = e['message']
    return {**q, **d, 'secondes': round(time.time() - debut, 1)}
def main():
    base, sortie, plafond = sys.argv[1].rstrip('/'), sys.argv[2], float(sys.argv[3]); assert plafond <= 3
    try: faits = json.load(open(sortie))
    except FileNotFoundError: faits = []
    depense = sum(x['essai']['engage'] for x in faits); vus = {x['id'] for x in faits}; anciens = acces(); cle = None
    try:
        cle = next(iter(set(api('PATCH', '/v1/projects/nimax/protection-bypass', {'generate': {}})['protectionBypass']) - anciens)); time.sleep(5)
        for q in json.load(open('docs/qualite/v2/essai-14.json'))['questions']:
            if q['id'] in vus: continue
            if plafond - depense < .25: print('arrêt : le reste ne couvre plus un appel'); break
            try: r = poser(base, cle, q, round(plafond - depense, 4))
            except urllib.error.HTTPError as e: print(q['id'], 'HTTP', e.code, e.read()[:200]); break      # refusée avant tout appel, ou inconnue : on ne continue pas
            if not r['essai']: print(q['id'], 'coût inconnu : arrêt', r['faute']); break
            depense += r['essai']['engage']; faits.append(r); json.dump(faits, open(sortie, 'w'), ensure_ascii=False, indent=1)
            print(q['id'], len(r['essai']['appels']), 'appels', f"{r['essai']['engage']:.4f} $, total {depense:.4f} $", r['secondes'], 's', r['faute'], r['essai'].get('faute', ''), flush=True)
    finally:
        if cle:
            for k in range(5):
                try: api('PATCH', '/v1/projects/nimax/protection-bypass', {'revoke': {'secret': cle, 'regenerate': False}})
                except Exception as e: print('révocation, essai', k + 1, type(e).__name__)
                if cle not in acces(): break
                time.sleep(3)
            try: code = urllib.request.urlopen(urllib.request.Request(base + '/', headers={'x-vercel-protection-bypass': cle, 'User-Agent': 'curl/8'}), timeout=30); code = 200 if b'nour-apercu' in code.read() else 'page de connexion'
            except urllib.error.HTTPError as e: code = e.code
            print('accès révoqué :', cle not in acces(), '· accès restants :', len(acces()), '(avant :', str(len(anciens)) + ')', '· ancienne clé :', code)
main()
