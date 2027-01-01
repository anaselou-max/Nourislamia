"""Version d'essai privée : python3 outils/coran-protection/apercu.py dossier <sortie> [A|B] | publier [A|B]
Le dernier commit, plus un menu de vérification, et l'IA coupée. Jamais en production : ni « target », ni changement des réglages du projet.
Écarts avec le commit, tous listés : index.html (deux lignes), quatre fonctions et _ia.js (la clé de l'IA est effacée au démarrage), essai-coran/ (menu)."""
import concurrent.futures, hashlib, io, json, os, subprocess, sys, tarfile, time
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(ICI)); import deployer
COUPE = ['api/chat.js', 'api/imam.js', 'api/savants.js', 'api/livres.js', 'api/_ia.js']


def construire(version):
    if subprocess.check_output(['git', 'status', '--porcelain']).strip(): sys.exit('Des changements ne sont pas enregistrés : la version d’essai doit correspondre à un commit.')
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip()
    a = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', commit, *deployer.FICHIERS]))); c = {m.name: a.extractfile(m).read() for m in a if m.isfile()}
    deployer.controler_coran(c, False); origine = dict(c)
    for n in COUPE: c[n] += b"\n// Version d'essai privee : l'IA payante est coupee\ndelete process.env.ANTHROPIC_API_KEY;\n"
    c['essai-coran/menu.js'] = open(ICI + '/apercu/menu.js', 'rb').read().replace(b'@@COMMIT@@', commit[:7].encode()).replace(b'@@VERSION@@', version.encode())
    plus = ['essai-coran/menu.js'] + (['essai-coran/reponse-structuree.js'] if version == 'B' else [])      # prototype : dans la version d'essai seulement
    if version == 'B': c[plus[1]] = subprocess.check_output(['git', 'show', commit + ':outils/coran-protection/reponse-structuree.js'])
    tete, fin = b'<meta charset="UTF-8">', b'</body>'
    assert c['index.html'].count(tete) == 1 and c['index.html'].count(fin) == 1
    c['index.html'] = c['index.html'].replace(tete, tete + b'\n<meta name="nour-apercu" content="1">').replace(fin, b'<script type="module" src="/essai-coran/menu.js"></script>\n' + fin)
    ecarts = sorted(n for n in c if origine.get(n) != c[n]); assert ecarts == sorted([*COUPE, 'index.html', *plus]) and not set(origine) - set(c)
    return commit, c, ecarts


def publier(commit, c, version):
    projet = deployer.appel('GET', '/v9/projects/nimax')['id']; par = {hashlib.sha1(o).hexdigest(): o for o in c.values()}
    corps = {'name': 'nimax', 'project': projet, 'files': [{'file': n, 'sha': hashlib.sha1(o).hexdigest(), 'size': len(o)} for n, o in c.items()], 'meta': {'essai': 'coran-03c-' + version, 'commit': commit}}
    d, manque = deployer.creer(corps)
    if manque:
        print(len(manque), 'fichiers à envoyer')
        with concurrent.futures.ThreadPoolExecutor(8) as p: list(p.map(lambda s: deployer.envoyer(par[s]), manque))
        d, manque = deployer.creer(corps)
        if manque: sys.exit('des fichiers manquent encore')
    for _ in range(45):
        d = deployer.appel('GET', '/v13/deployments/' + d['id'])
        if d['readyState'] in ('READY', 'ERROR', 'CANCELED'): break
        time.sleep(2)
    if d.get('target') == 'production': sys.exit('ANOMALIE : la publication est marquée production')
    print(d['id'], d['readyState'], 'https://' + d['url'])


if __name__ == '__main__':
    if sys.argv[1:2] not in (['dossier'], ['publier']): sys.exit(__doc__)
    version = next((x for x in sys.argv[2:] if x in ('A', 'B')), 'A'); commit, c, ecarts = construire(version); print('commit', commit, '·', len(c), 'fichiers · écarts :', ', '.join(ecarts))
    if sys.argv[1] == 'publier': publier(commit, c, version)
    else:
        for n, o in c.items(): p = os.path.join(sys.argv[2], n); os.makedirs(os.path.dirname(p) or '.', exist_ok=True); open(p, 'wb').write(o)
