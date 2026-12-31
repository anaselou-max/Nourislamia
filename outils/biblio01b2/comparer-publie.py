"""Compare, fichier par fichier et par empreinte, une version hébergée et une branche. Lecture seule, par l'API de Vercel.
Usage : python3 outils/biblio01b2/comparer-publie.py <dpl_…> <branche ou commit>"""
import hashlib, io, json, subprocess, sys, tarfile, urllib.request
EQ = 'teamId=team_1OR4XVCQCs2X6E6EMjtcXIUd'; lire = lambda c: json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.vercel.com{c}{"&" if "?" in c else "?"}{EQ}', headers={'User-Agent': 'curl/8'}), timeout=60))
def plat(l, d=''):
    for x in l:
        if x['type'] == 'directory': yield from plat(x.get('children', []), d + x['name'] + '/')
        elif x['type'] == 'file': yield d + x['name'], x.get('uid')
D, B = sys.argv[1:3]; T = lire(f'/v6/deployments/{D}/files'); src = next((x for x in T if x['name'] == 'src'), None); H = dict(plat(src['children'] if src else T))
G = {m.name: hashlib.sha1(a.extractfile(m).read()).hexdigest() for a in [tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', B])))] for m in a if m.isfile()}
dif = [f for f in H if f in G and H[f] != G[f]]; print(D, '|', len(H), 'fichiers hébergés ; identiques', sum(G.get(f) == u for f, u in H.items()), '; différents', dif, '; inconnus de la branche', [f for f in H if f not in G][:5])
print('dossiers non servis présents :', sorted({f.split('/')[0] for f in H} & {'docs', 'tests', 'outils', 'supabase', 'CLAUDE.md', '.claude'}), '; expérimental :', [f for f in H if f.startswith('api/') and f not in {x for x in G if x.startswith('api/')}])
