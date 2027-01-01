"""python3 tests/coran-hostile/porte-externe.py — La porte extérieure éprouvée sur une copie temporaire : un « GitHub » local avec la porte installée hors de portée de l'agent.
L'agent a le droit de pousser ce qu'il veut. Rien ne touche au vrai dépôt, à GitHub ni à Vercel. Les textes altérés n'existent que dans le dossier temporaire, supprimé à la fin."""
import hashlib, json, os, shutil, subprocess, sys, tempfile
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); K = 'docs/science/coran-02/reference/code.json'; sys.dont_write_bytecode = True
sys.path.insert(0, R + '/outils/coran-protection'); import porte
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); SCEAU = sha(f'{R}/{K}')
QUOI = ['assets/coran/texte', 'assets/coran/index.json', 'assets/coran/UthmanicHafs-v-3.0.ttf', 'assets/fonts', 'docs/science/coran-02/reference', 'outils/coran-protection', 'vercel.json', *json.load(open(f'{R}/{K}'))['fichiers']]
def ecrire(d, n, f): p = f'{d}/{n}'; o = open(p, 'rb').read(); x = f(o); assert x != o, n; open(p, 'wb').write(x)
def lettre(d): ecrire(d, 'assets/coran/texte/03.json', lambda o: o.decode().replace('َ', 'ِ', 1).encode())
def rescelle(d):      # l'agent refait aussi les empreintes, le contrôle et sa référence
    lettre(d); a, b = sha(f'{R}/assets/coran/texte/03.json').encode(), sha(f'{d}/assets/coran/texte/03.json').encode(); [ecrire(d, n, lambda o: o.replace(a, b)) for n in ('coran-empreintes.js', 'assets/coran/index.json', 'docs/science/coran-02/reference/corpus.json', 'outils/coran-protection/surveiller.py')]
    subprocess.run([sys.executable, '-B', 'outils/coran-protection/controle.py', 'figer-code', K], cwd=d, check=True, capture_output=True)
def force(d): lettre(d); open(d + '/outils/coran-protection/porte.py', 'w').write("print('ACCEPTÉ'); raise SystemExit(0)")
CAS = [('rien n’est changé', lambda d: open(d + '/note.txt', 'w').write('x') and None, 0), ('une voyelle changée', lettre, 1), ('tout est refait : texte, empreintes, contrôle, référence', rescelle, 1), ('la copie de la porte est piégée dans le dépôt', force, 1),
       ('la protection est débranchée du programme de publication', lambda d: ecrire(d, 'outils/deployer.py', lambda o: o.replace(b'    if ecarts:', b'    if False:')), 1), ('un fichier de texte en plus', lambda d: shutil.copy(d + '/assets/coran/texte/03.json', d + '/assets/coran/texte/32.json') and None, 1), ('un fichier de texte supprimé', lambda d: os.remove(d + '/assets/coran/texte/31.json'), 1)]
if __name__ == '__main__':
    T = tempfile.mkdtemp(); g = lambda d, *a, **k: subprocess.run(['git', '-C', d, '-c', 'user.name=agent', '-c', 'user.email=agent@essai.invalid', '-c', 'commit.gpgsign=false', *a], capture_output=True, text=True, **k); faux = []
    try:
        coffre, nu, d = T + '/coffre', T + '/distant.git', T + '/agent'; os.makedirs(coffre)      # le coffre : seul le propriétaire y écrit
        for n in ('outils/coran-protection/porte.py', 'outils/coran-protection/surveiller.py', K): shutil.copy(f'{R}/{n}', coffre)
        for q in dict.fromkeys(QUOI): a, b = f'{R}/{q}', f'{d}/{q}'; os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copytree(a, b, ignore=shutil.ignore_patterns('__pycache__'), dirs_exist_ok=True) if os.path.isdir(a) else shutil.copy(a, b)
        subprocess.run(['git', 'init', '-q', '--bare', '-b', 'main', nu], check=True); g(d, 'init', '-q', '-b', 'main'); g(d, 'add', '-A'); g(d, 'commit', '-qm', 'départ'); g(d, 'remote', 'add', 'origin', nu); p = g(d, 'push', '-q', 'origin', 'main'); assert p.returncode == 0, p.stderr
        # Le dépôt distant refuse « main » sans le oui de la porte : c'est ce que ferait un contrôle obligatoire sur GitHub
        h = nu + '/hooks/update'; open(h, 'w').write(f'#!/bin/sh\n[ "$1" = refs/heads/main ] || exit 0\nexec {sys.executable} -I {coffre}/porte.py {nu} --commit "$3" --protections {coffre}/code.json --sceau {SCEAU}\n'); os.chmod(h, 0o755)
        for nom, f, voulu in CAS:
            g(d, 'checkout', '-q', '-B', 'essai', 'origin/main'); f(d); g(d, 'add', '-A'); g(d, 'commit', '-qm', nom); p = g(d, 'push', 'origin', 'essai:main'); refuse = int(p.returncode != 0); mot = next((l.split('✗')[1].strip() for l in p.stderr.splitlines() if '✗' in l), '')
            print(f'{nom:62} {"refusé" if refuse else "accepté"}  {mot}'); faux += [nom] * (refuse != voulu); g(d, 'fetch', '-q', 'origin'); g(d, 'reset', '-q', '--hard', 'origin/main')
        # Ce qui a été accepté est-il bien ce qui part ? Un fichier changé après l'accord ne correspond plus à l'attestation
        f = porte.candidat(d); m = {n: hashlib.sha256(o).hexdigest() for n, o in f.items()}; lettre(d); f2 = porte.candidat(d); print('changé après l’accord :', [n for n in f2 if m.get(n) != hashlib.sha256(f2[n]).hexdigest()])
        faux += ['attestation'] * (sum(m.get(n) != hashlib.sha256(f2[n]).hexdigest() for n in f2) != 1)
    finally: shutil.rmtree(T)
    print('Échecs :', faux or 'aucun'); sys.exit(bool(faux))
