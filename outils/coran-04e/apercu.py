"""Version d'essai privée du correctif : python3 outils/coran-04e/apercu.py dossier <sortie> | publier
Le dernier commit, l'IA payante coupée, et une page de liens (/essai/). Jamais en production. Le contrôle du Coran se fait avec le fichier candidat, nommé ici et nulle part ailleurs."""
import io, os, subprocess, sys, tarfile
ICI = os.path.dirname(os.path.abspath(__file__)); RACINE = os.path.dirname(os.path.dirname(ICI)); sys.path[:0] = [RACINE + '/outils', RACINE + '/outils/coran-protection']; import apercu as A; deployer = A.deployer

def construire():
    os.chdir(RACINE)
    if subprocess.check_output(['git', 'status', '--porcelain', '-uno']).strip(): sys.exit('Des changements ne sont pas enregistrés : la version d’essai doit correspondre à un commit.')
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(); a = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', commit, *deployer.FICHIERS]))); c = {m.name: a.extractfile(m).read() for m in a if m.isfile()}
    os.environ['NOUR_CORAN_REFERENCE'] = RACINE + '/docs/science/coran-04e/reference'; deployer.controler_coran(c, False); origine = dict(c)
    for n in A.COUPE: c[n] += b"\n// Version d'essai privee : l'IA payante est coupee\ndelete process.env.ANTHROPIC_API_KEY;\n"
    c['essai/index.html'] = open(ICI + '/apercu/index.html', 'rb').read(); ecarts = sorted(n for n in c if origine.get(n) != c[n]); assert ecarts == sorted([*A.COUPE, 'essai/index.html'])
    return commit, c, ecarts

if __name__ == '__main__':
    if sys.argv[1:2] not in (['dossier'], ['publier']): sys.exit(__doc__)
    commit, c, ecarts = construire(); print('commit', commit, '·', len(c), 'fichiers · écarts :', ', '.join(ecarts))
    if sys.argv[1] == 'publier': A.publier(commit, c, '04e')
    else:
        for n, o in c.items(): p = os.path.join(sys.argv[2], n); os.makedirs(os.path.dirname(p) or '.', exist_ok=True); open(p, 'wb').write(o)
