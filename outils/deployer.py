"""Publie la branche main sur Vercel : python3 outils/deployer.py production (ou preview).
L'accès à api.vercel.com est fourni par l'environnement ; aucune clé ici."""
import concurrent.futures, hashlib, io, json, subprocess, sys, tarfile, time, urllib.error, urllib.request

FICHIERS = ['index.html', 'account.js', 'bibliotheque.js', 'theme.css', 'theme.js', 'export.js', 'export.css',
            'coran.js', 'coran-page.js', 'coran.css', 'hajj.js', 'hajj.css',
            'assets', 'api', 'vercel.json', 'package.json', 'package-lock.json']


def appel(methode, chemin, corps=None, entetes={}, essais=4):
    r = urllib.request.Request('https://api.vercel.com' + chemin, data=corps, method=methode, headers={'User-Agent': 'curl/8', **entetes})
    for essai in range(essais):
        try:
            return json.load(urllib.request.urlopen(r, timeout=60))
        except urllib.error.HTTPError as e:
            if essai == essais - 1 or e.code not in (429, 500, 502, 503, 504):
                sys.exit(f'{chemin} {e.code} {e.read()[:500]}')
        except OSError as e:
            if essai == essais - 1:
                sys.exit(f'{chemin} {e}')
        time.sleep(2 ** essai)


def envoyer(nom, octets):
    sha = hashlib.sha1(octets).hexdigest()
    appel('POST', '/v2/files', octets, {'Content-Type': 'application/octet-stream', 'x-vercel-digest': sha})
    return {'file': nom, 'sha': sha, 'size': len(octets)}


def main():
    cible = sys.argv[1] if len(sys.argv) == 2 else ''
    if cible not in ('production', 'preview', 'verifier'):
        sys.exit(__doc__)
    projet = appel('GET', '/v9/projects/nimax')['id']
    archive = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', 'main', *FICHIERS])))
    contenus = {m.name: archive.extractfile(m).read() for m in archive if m.isfile()}
    if cible == 'verifier':
        return print(f'Accès Vercel correct, {len(contenus)} fichiers prêts, rien de publié.')
    with concurrent.futures.ThreadPoolExecutor(8) as p:
        fichiers = list(p.map(envoyer, contenus, contenus.values()))
    corps = {'name': 'nimax', 'project': projet, 'files': fichiers}
    if cible == 'production':
        corps['target'] = 'production'
    d = appel('POST', '/v13/deployments', json.dumps(corps).encode(), {'Content-Type': 'application/json'}, essais=1)
    for _ in range(45):
        d = appel('GET', '/v13/deployments/' + d['id'])
        if d['readyState'] in ('READY', 'ERROR', 'CANCELED'):
            break
        time.sleep(2)
    print(d['id'], d['readyState'], d['url'], d.get('errorMessage') or '')
    sys.exit(d['readyState'] != 'READY')


main()
