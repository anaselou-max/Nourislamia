"""Publie la branche main sur Vercel : python3 outils/deployer.py production (ou preview).
L'accès à api.vercel.com est fourni par l'environnement ; aucune clé ici."""
import hashlib, io, json, subprocess, sys, tarfile, time, urllib.error, urllib.request

FICHIERS = ['index.html', 'account.js', 'bibliotheque.js', 'theme.css', 'theme.js', 'export.js', 'export.css',
            'assets', 'api', 'vercel.json', 'package.json', 'package-lock.json']


def appel(methode, chemin, corps=None, entetes={}):
    r = urllib.request.Request('https://api.vercel.com' + chemin, data=corps, method=methode, headers={'User-Agent': 'curl/8', **entetes})
    try:
        return json.load(urllib.request.urlopen(r, timeout=60))
    except urllib.error.HTTPError as e:
        sys.exit(f'{chemin} {e.code} {e.read()[:500]}')


def main():
    cible = sys.argv[1] if len(sys.argv) == 2 else ''
    if cible not in ('production', 'preview', 'verifier'):
        sys.exit(__doc__)
    projet = appel('GET', '/v9/projects/nimax')['id']
    archive = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', 'main', *FICHIERS])))
    contenus = {m.name: archive.extractfile(m).read() for m in archive if m.isfile()}
    if cible == 'verifier':
        return print(f'Accès Vercel correct, {len(contenus)} fichiers prêts, rien de publié.')
    fichiers = []
    for nom, octets in contenus.items():
        sha = hashlib.sha1(octets).hexdigest()
        appel('POST', '/v2/files', octets, {'Content-Type': 'application/octet-stream', 'x-vercel-digest': sha})
        fichiers.append({'file': nom, 'sha': sha, 'size': len(octets)})
    corps = {'name': 'nimax', 'project': projet, 'files': fichiers}
    if cible == 'production':
        corps['target'] = 'production'
    d = appel('POST', '/v13/deployments', json.dumps(corps).encode(), {'Content-Type': 'application/json'})
    for _ in range(45):
        d = appel('GET', '/v13/deployments/' + d['id'])
        if d['readyState'] in ('READY', 'ERROR', 'CANCELED'):
            break
        time.sleep(2)
    print(d['id'], d['readyState'], d['url'], d.get('errorMessage') or '')
    sys.exit(d['readyState'] != 'READY')


main()
