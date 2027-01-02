"""Publie la branche main sur Vercel : python3 outils/deployer.py production
Version de prévisualisation, à une adresse à part : python3 outils/deployer.py preview [branche]
Elle propose aussi les langues qui attendent une relecture, avec leur état ; le site en ligne ne montre que les langues publiées.
L'accès à api.vercel.com est fourni par l'environnement ; aucune clé ici."""
import concurrent.futures, hashlib, io, json, os, subprocess, sys, tarfile, tempfile, time, urllib.error, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coran-protection'))
import masque; masque.activer()      # aucune clé dans ce qui est affiché, même dans une erreur

FICHIERS = ['index.html', 'account.js', 'bibliotheque.js', 'theme.css', 'theme.js', 'export.js', 'export.css',
            'coran.js', 'coran-garde.js', 'coran-empreintes.js', 'coran-citations.js', 'coran-hybride.js', 'coran-voix.js', 'coran-page.js', 'coran.css', 'hajj.js', 'hajj.css', 'relief.js', 'visite.js', 'arabe.js', 'arabe.css', 'memoire.js', 'memoire.css', 'memoire-calcul.js', 'memoire-garde.js', 'imam.js', 'imam.css', 'imam-garde.js', 'imam-document.js', 'imam-plus.js', 'salle.js', 'sw.js', 'manifest.webmanifest', 'priere.js', 'boussole.js', 'magnetisme.js',
            'livres.js', 'livres-fiche.js', 'attributions-hadith.js', 'attributions-donnees.js', 'livres.css', 'livres-donnees.js', 'livres-garde.js', 'livres-signes.js', 'langues.js', 'langues', 'contenus.js', 'contenus',
            'assets', 'api', 'middleware.js', 'vercel.json', 'package.json', 'package-lock.json']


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


def envoyer(octets):
    appel('POST', '/v2/files', octets, {'Content-Type': 'application/octet-stream', 'x-vercel-digest': hashlib.sha1(octets).hexdigest()})


def creer(corps):
    """Crée la publication, ou rend les empreintes des fichiers que Vercel n'a pas encore."""
    r = urllib.request.Request('https://api.vercel.com/v13/deployments', data=json.dumps(corps).encode(), method='POST', headers={'User-Agent': 'curl/8', 'Content-Type': 'application/json'})
    try:
        return json.load(urllib.request.urlopen(r, timeout=60)), []
    except urllib.error.HTTPError as e:
        texte = e.read()
        try:
            erreur = json.loads(texte).get('error', {})
        except ValueError:
            erreur = {}
        if erreur.get('code') == 'missing_files':
            return None, erreur['missing']
        sys.exit(f'/v13/deployments {e.code} {texte[:500]}')


def controler_coran(contenus, production):
    """Rien ne part si le Coran, sa police ou ses protections diffèrent de la référence. NOUR_CORAN_REFERENCE : un dossier gardé hors du dépôt."""
    import controle
    ecarts = controle.verifier(controle.Source(fichiers=contenus), os.environ.get('NOUR_CORAN_REFERENCE'), production)
    if ecarts:
        sys.exit('PUBLICATION ARRÊTÉE, Coran : rien n\'est corrigé automatiquement.\n' + '\n'.join('✗ ' + x for x in ecarts[:40]))
    print('Coran conforme : 31 fichiers, 6 236 versets, police et protections.')


def main():
    cible, branche = sys.argv[1] if len(sys.argv) > 1 else '', sys.argv[2] if len(sys.argv) > 2 else 'main'
    if len(sys.argv) > 3 or cible not in ('production', 'preview', 'verifier') or (cible == 'production' and branche != 'main'):
        sys.exit(__doc__)
    archive = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', branche, *FICHIERS])))
    contenus = {m.name: archive.extractfile(m).read() for m in archive if m.isfile()}
    controler_coran(contenus, cible == 'production')
    projet = appel('GET', '/v9/projects/nimax')['id']
    # La branche elle-même est contrôlée, pas les fichiers en cours : un degré remis par erreur dans un fichier public arrête la publication
    with tempfile.TemporaryDirectory() as d:
        tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', branche]))).extractall(d, filter='data')
        subprocess.run(['node', d + '/outils/bibliotheque/publier-degres.mjs', '--verifier'], check=True)
    if cible == 'preview':
        tete = b'<meta charset="UTF-8">'
        assert contenus['index.html'].count(tete) == 1
        contenus['index.html'] = contenus['index.html'].replace(tete, tete + b'\n<meta name="nour-apercu" content="1">')
    if cible == 'verifier':
        return print(f'Accès Vercel correct, {len(contenus)} fichiers prêts, rien de publié.')
    par_sha = {hashlib.sha1(o).hexdigest(): o for o in contenus.values()}
    fichiers = [{'file': n, 'sha': hashlib.sha1(o).hexdigest(), 'size': len(o)} for n, o in contenus.items()]
    corps = {'name': 'nimax', 'project': projet, 'files': fichiers}
    if cible == 'production':
        corps['target'] = 'production'
    # Seuls les fichiers absents de Vercel sont envoyés : le nombre d'envois par jour est limité
    d, manquants = creer(corps)
    if manquants:
        print(len(manquants), 'fichiers à envoyer')
        with concurrent.futures.ThreadPoolExecutor(8) as p:
            list(p.map(lambda sha: envoyer(par_sha[sha]), manquants))
        d, manquants = creer(corps)
        if manquants:
            sys.exit(f'{len(manquants)} fichiers manquent encore chez Vercel')
    for _ in range(45):
        d = appel('GET', '/v13/deployments/' + d['id'])
        if d['readyState'] in ('READY', 'ERROR', 'CANCELED'):
            break
        time.sleep(2)
    print(d['id'], d['readyState'], d['url'], d.get('errorMessage') or '')
    sys.exit(d['readyState'] != 'READY')


if __name__ == '__main__':
    main()
