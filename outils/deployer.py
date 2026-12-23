"""Publie la branche main sur Vercel : python3 outils/deployer.py production
Version de prévisualisation, à une adresse à part : python3 outils/deployer.py preview [branche]
Elle propose aussi les langues qui attendent une relecture, avec leur état ; le site en ligne ne montre que les langues publiées.
L'accès à api.vercel.com est fourni par l'environnement ; aucune clé ici."""
import concurrent.futures, hashlib, io, json, subprocess, sys, tarfile, time, urllib.error, urllib.request

FICHIERS = ['index.html', 'account.js', 'bibliotheque.js', 'theme.css', 'theme.js', 'export.js', 'export.css',
            'coran.js', 'coran-page.js', 'coran.css', 'hajj.js', 'hajj.css', 'priere.js',
            'langues.js', 'langues', 'contenus.js', 'contenus',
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
    cible, branche = sys.argv[1] if len(sys.argv) > 1 else '', sys.argv[2] if len(sys.argv) > 2 else 'main'
    if len(sys.argv) > 3 or cible not in ('production', 'preview', 'verifier') or (cible == 'production' and branche != 'main'):
        sys.exit(__doc__)
    projet = appel('GET', '/v9/projects/nimax')['id']
    archive = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', branche, *FICHIERS])))
    contenus = {m.name: archive.extractfile(m).read() for m in archive if m.isfile()}
    if cible == 'preview':
        tete = b'<meta charset="UTF-8">'
        assert contenus['index.html'].count(tete) == 1
        contenus['index.html'] = contenus['index.html'].replace(tete, tete + b'\n<meta name="nour-apercu" content="1">')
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
