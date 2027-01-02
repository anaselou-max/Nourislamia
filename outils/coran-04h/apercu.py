"""Version d'essai privée de CORAN 04H : python3 outils/coran-04h/apercu.py dossier <sortie> | publier
Le dernier commit, l'IA payante coupée, et une page « avant / après » (/essai/) calculée par le moteur en ligne (acbadc6) et par l'hybride. Jamais en production."""
import io, os, subprocess, sys, tarfile, tempfile
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(os.path.dirname(ICI)); sys.path[:0] = [RACINE + '/outils', RACINE + '/outils/coran-protection']; import apercu as A; deployer = A.deployer
EN_LIGNE = 'acbadc6'

def construire():
    os.chdir(RACINE)
    if subprocess.check_output(['git', 'status', '--porcelain', '-uno']).strip(): sys.exit('Des changements ne sont pas enregistrés : la version d’essai doit correspondre à un commit.')
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(); a = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', commit, *deployer.FICHIERS]))); c = {m.name: a.extractfile(m).read() for m in a if m.isfile()}
    os.environ['NOUR_CORAN_REFERENCE'] = RACINE + '/docs/science/coran-04h/reference'; deployer.controler_coran(c, False); origine = dict(c)
    for n in A.COUPE: c[n] += b"\n// Version d'essai privee : l'IA payante est coupee\ndelete process.env.ANTHROPIC_API_KEY;\n"
    with tempfile.TemporaryDirectory() as t:
        tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', EN_LIGNE]))).extractall(t, filter='data')
        if os.path.isdir(RACINE + '/node_modules'): os.symlink(RACINE + '/node_modules', t + '/node_modules')
        subprocess.run(['node', ICI + '/apercu/page.mjs', t, RACINE, t + '/essai.html'], check=True); c['essai/index.html'] = open(t + '/essai.html', 'rb').read()
    ecarts = sorted(n for n in c if origine.get(n) != c[n]); assert ecarts == sorted([*A.COUPE, 'essai/index.html'])
    return commit, c, ecarts

if __name__ == '__main__':
    if sys.argv[1:2] not in (['dossier'], ['publier']): sys.exit(__doc__)
    commit, c, ecarts = construire(); print('commit', commit, '·', len(c), 'fichiers · écarts :', ', '.join(ecarts))
    if sys.argv[1] == 'publier': A.publier(commit, c, '04h')
    else:
        for n, o in c.items(): p = os.path.join(sys.argv[2], n); os.makedirs(os.path.dirname(p) or '.', exist_ok=True); open(p, 'wb').write(o)
