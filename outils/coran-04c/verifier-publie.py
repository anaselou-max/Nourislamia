"""python3 outils/coran-04c/verifier-publie.py <dpl_…> : compare, empreinte par empreinte, ce que Vercel garde d'un aperçu avec les fichiers de l'aperçu. Ne lit que la liste ; n'ouvre pas le site, ne crée aucune clé."""
import hashlib, importlib.util, os, sys
I = os.path.dirname(os.path.abspath(__file__)); s = importlib.util.spec_from_file_location('ap', I + '/apercu.py'); M = importlib.util.module_from_spec(s); s.loader.exec_module(M); A = M.A.deployer.appel
d = A('GET', '/v13/deployments/' + sys.argv[1]); print(d['readyState'], 'cible :', d.get('target') or 'aperçu'); _, c = M.construire(); V = {}
def parcourir(L, b=''):
    for x in L:
        n = b + x['name']
        if x['type'] == 'directory': parcourir(x.get('children', []), n + '/')
        else: V[n] = x.get('uid')
T = A('GET', '/v6/deployments/' + sys.argv[1] + '/files'); parcourir(next((x['children'] for x in T if x['name'] == 'src'), T)); att = {n: hashlib.sha1(o).hexdigest() for n, o in c.items()}; bon = [n for n in att if V.get(n) == att[n]]
print('fichiers identiques', len(bon), '/', len(att), '; Coran', sum(n.startswith('assets/coran/') for n in bon), '/', sum(n.startswith('assets/coran/') for n in att), '; écarts :', [n for n in att if V.get(n) != att[n]][:5]); P = A('GET', '/v9/projects/nimax'); print('clés d’accès temporaires :', len(P.get('protectionBypass') or {}), '; protection :', P.get('ssoProtection')); print('production :', (P.get('targets') or {}).get('production', {}).get('id'))
