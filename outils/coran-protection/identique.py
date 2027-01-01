"""python3 outils/coran-protection/identique.py <dpl_…> <commit> — Compare, fichier par fichier, ce que Vercel a reçu et le commit (empreintes SHA-1 de Vercel). Lecture seule."""
import hashlib, io, os, subprocess, sys, tarfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import deployer
d, commit = sys.argv[1:]; a = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', commit, *deployer.FICHIERS]))); ici = {m.name: hashlib.sha1(a.extractfile(m).read()).hexdigest() for m in a if m.isfile()}; la = {}
def lire(l, p=''):
    for x in l: lire(x['children'], p + x['name'] + '/') if x['type'] == 'directory' else la.__setitem__(p + x['name'], x.get('uid'))
lire(deployer.appel('GET', f'/v6/deployments/{d}/files')); la = {n[4:] if n.startswith('src/') else n: u for n, u in la.items() if not n.startswith('out/')}
print(len(ici), 'fichiers du commit ;', sum(la.get(n) == h for n, h in ici.items()), 'identiques chez Vercel'); print('différents :', sorted(n for n in ici if n in la and la[n] != ici[n])); print('absents :', sorted(set(ici) - set(la))[:9], '· en plus :', sorted(set(la) - set(ici))[:9])
print('31 fichiers du Coran :', sum(la.get(f'assets/coran/texte/{i:02d}.json') == ici[f'assets/coran/texte/{i:02d}.json'] for i in range(1, 32)))
