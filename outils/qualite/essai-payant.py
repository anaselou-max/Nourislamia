"""Essai payant, seulement avec l'accord du propriétaire : python3 outils/qualite/essai-payant.py <adresse de la version d'essai> <sortie.json> <plafond en dollars> [R10,R11 : questions à refaire]
Une question à la fois. Le serveur refuse tout appel dont le coût maximal ne tient plus dans le reste ; si le coût d'une question n'est pas rendu, tout s'arrête.
L'accès temporaire reste en mémoire, n'est jamais écrit ni affiché, et il est révoqué à la fin, même en cas d'échec."""
import json, signal, sys, time, urllib.error, urllib.request

def api(methode, chemin, corps=None):
    r = urllib.request.Request('https://api.vercel.com' + chemin, data=json.dumps(corps).encode() if corps else None, method=methode, headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=60))
def acces(): return set((api('GET', '/v9/projects/nimax').get('protectionBypass') or {}).keys())
def poser(base, cle, q, reste, c):
    r = urllib.request.Request(base + '/api/chat', method='POST', data=json.dumps({'mode': 'chat', 'lang': q['lang'], 'versets': 1, 'essai': reste, **({'plan': q['plan']} if q.get('plan') else {}), 'messages': [{'role': 'user', 'content': q['q']}]}).encode(), headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json', 'Origin': base, 'x-vercel-protection-bypass': cle, 'Cookie': c})
    debut, d = time.time(), {'reponse': '', 'essai': None, 'preuves': None, 'faute': ''}
    for l in urllib.request.urlopen(r, timeout=290).read().decode().split('\n'):
        if not l.startswith('data:'): continue
        e = json.loads(l[5:]); t = e['type']
        if t == 'content_block_delta': d['reponse'] += e['delta'].get('text', '')
        elif t == 'nour_essai': d['essai'] = e
        elif t == 'nour_preuves': d['preuves'] = e
        elif t == 'nour_erreur': d['faute'] = e['message']
    return {**q, **d, 'secondes': round(time.time() - debut, 1)}
UNE = 1.0      # une question ne peut pas engager plus : le serveur refuse l'appel qui dépasserait
class Reste(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *_): return None
def temoin(base, cle):
    # Le serveur d'essai relit ses propres livres (tafsirs) avec le témoin du visiteur : sans lui, l'essai se fait sans tafsir
    o = urllib.request.build_opener(Reste)
    try: r = o.open(urllib.request.Request(base + '/', headers={'x-vercel-protection-bypass': cle, 'x-vercel-set-bypass-cookie': 'true', 'User-Agent': 'curl/8'}), timeout=30)
    except urllib.error.HTTPError as e: r = e
    c = next((x.split(';')[0] for x in r.headers.get_all('Set-Cookie') or [] if x.startswith('_vercel_jwt=')), '')
    try: ok = o.open(urllib.request.Request(base + '/assets/livres/registre.json', headers={'Cookie': c, 'User-Agent': 'curl/8'}), timeout=30).status == 200
    except urllib.error.HTTPError: ok = False
    print('livres lisibles par le serveur :', ok); assert ok, 'arrêt avant tout appel payant'
    return c
def prealable(base, cle, c, sortie):
    # Contrôle gratuit, sans IA, fait par la version d'essai elle-même : un texte manquant arrête tout avant la première dépense
    r = urllib.request.Request(base + '/api/chat', method='POST', data=b'{"mode":"prealable"}', headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json', 'Origin': base, 'x-vercel-protection-bypass': cle, 'Cookie': c})
    e = json.load(urllib.request.urlopen(r, timeout=120)); [print(x['etat'], x['nom'], x.get('raison') or x.get('douteux') or '') for x in e['composants']]; json.dump(e, open(sortie + '.prealable.json', 'w'), ensure_ascii=False, indent=1); v = e['version']; print({k: v[k] for k in v if k != 'empreintes'}); assert e['pret'], 'arrêt avant tout appel payant : un texte manque'
def coupe(*_): raise KeyboardInterrupt      # une coupure passe quand même par la révocation
def revoquer(base, cle, anciens):
    for k in range(5):
        try: api('PATCH', '/v1/projects/nimax/protection-bypass', {'revoke': {'secret': cle, 'regenerate': False}})
        except Exception as e: print('révocation, essai', k + 1, type(e).__name__)
        if cle not in acces(): break
        time.sleep(3)
    for k in range(12):      # la clé révoquée reste acceptée quelques secondes, le temps que tous les serveurs l'apprennent
        try: code = 'ENCORE ACCEPTÉE' if b'nour-apercu' in urllib.request.urlopen(urllib.request.Request(base + f'/?{time.time()}', headers={'x-vercel-protection-bypass': cle, 'User-Agent': 'curl/8'}), timeout=30).read() else 'refusée'
        except urllib.error.HTTPError as e: code = f'refusée ({e.code})'
        except Exception as e: code = type(e).__name__
        if code != 'ENCORE ACCEPTÉE': break
        time.sleep(10)
    print('accès révoqué :', cle not in acces(), '· accès restants :', len(acces()), '(avant :', str(len(anciens)) + ')', '· ancienne clé :', code)
def main():
    signal.signal(signal.SIGTERM, coupe); signal.signal(signal.SIGHUP, coupe)
    base, sortie, plafond = sys.argv[1].rstrip('/'), sys.argv[2], float(sys.argv[3]); assert plafond <= 4      # phase 4C : 4 $ accordés pour toute la mission
    try: faits = json.load(open(sortie))
    except FileNotFoundError: faits = []
    depense = sum(x['essai']['engage'] for x in faits); refaire = sys.argv[4].split(',') if len(sys.argv) > 4 and sys.argv[4][0] != '-' else []; vus = {x['id'] for x in faits}; anciens = acces(); cle = None
    try:
        cle = next(iter(set(api('PATCH', '/v1/projects/nimax/protection-bypass', {'generate': {}})['protectionBypass']) - anciens)); time.sleep(5); c = temoin(base, cle); prealable(base, cle, c, sortie)
        if '--controle' in sys.argv: return print('contrôle seul : aucun appel payant')
        Q = json.load(open(next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--questions=')), 'docs/qualite/v2/essai-14.json')))['questions']; Q = [x for i in refaire for x in Q if x['id'] == i] or Q      # l'ordre demandé : les questions critiques d'abord
        for q in Q:
            if refaire and q['id'] not in refaire or not refaire and q['id'] in vus: continue
            if refaire and q['id'] in vus: continue
            if plafond - depense < .45: print('arrêt : le reste ne couvre plus un appel'); break
            try: r = poser(base, cle, q, round(min(UNE, plafond - depense), 4), c)
            except urllib.error.HTTPError as e: print(q['id'], 'HTTP', e.code, e.read()[:200]); break      # refusée avant l'IA : on ne continue pas
            except Exception as e: r = {**q, 'essai': None, 'faute': 'réponse perdue : ' + type(e).__name__}
            if not r['essai']:      # coût non rendu : on compte le plus que cette question pouvait dépenser, et tout s'arrête
                r['essai'] = {'engage': min(UNE, plafond - depense), 'appels': [], 'faute': 'coût inconnu, maximum compté'}; faits.append(r); json.dump(faits, open(sortie, 'w'), ensure_ascii=False, indent=1); print(q['id'], 'coût inconnu : arrêt', r['faute']); break
            depense += r['essai']['engage']; faits.append(r); json.dump(faits, open(sortie, 'w'), ensure_ascii=False, indent=1)
            print(q['id'], len(r['essai']['appels']), 'appels', f"{r['essai']['engage']:.4f} $, total {depense:.4f} $", r['secondes'], 's', r['faute'], r['essai'].get('faute', ''), flush=True)
            if 'invalid_request_error' in r['essai'].get('faute', ''): print('arrêt : le fournisseur refuse les appels (crédit ou limite du compte à vérifier)'); break
    finally:
        if cle: revoquer(base, cle, anciens)
if __name__ == '__main__': main()
