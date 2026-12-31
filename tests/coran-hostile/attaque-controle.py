"""python3 tests/coran-hostile/attaque-controle.py — Le contrôle lui-même est altéré, sur une copie temporaire du projet. Le projet n'est jamais modifié.
Pour chaque attaque : que dit le contrôle du dépôt, que dit le programme extérieur (surveiller.py, gardé ailleurs, intact) sur les fichiers publiés ?"""
import http.server, importlib.util, io, json, os, shutil, subprocess, sys, tarfile, tempfile, threading
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); REF = 'docs/science/coran-02/reference/'; sys.dont_write_bytecode = True
s = importlib.util.spec_from_file_location('surveiller', R + '/outils/coran-protection/surveiller.py'); M = importlib.util.module_from_spec(s); s.loader.exec_module(M)
import hashlib; sha = lambda o: hashlib.sha256(o).hexdigest()
QUOI = ['assets/coran', 'assets/fonts', 'api', 'index.html', 'coran.js', 'coran-page.js', 'coran-garde.js', 'coran-empreintes.js', 'imam.js', 'vercel.json', 'outils/deployer.py', 'outils/coran-protection', REF]
SCEAUX = {'NOUR_CORAN_SCEAU': sha(open(f'{R}/{REF}corpus.json', 'rb').read()), 'NOUR_CORAN_SCEAU_CODE': sha(open(f'{R}/{REF}code.json', 'rb').read())}
LANCER = "import sys, os; sys.path.insert(0, 'outils'); import deployer; r = {}\nfor d in %r:\n  for a, _, l in (os.walk(d) if os.path.isdir(d) else [('', 0, [d])]):\n    for n in l: p = os.path.join(a, n); r[p.replace(os.sep, '/')] = open(p, 'rb').read()\ndeployer.controler_coran({k: v for k, v in r.items() if not k.startswith(('outils/', 'docs/'))}, True)" % QUOI
def ecrire(d, n, f): p = os.path.join(d, n); o = open(p, 'rb').read(); x = f(o); assert x != o, 'attaque sans effet ' + n; open(p, 'wb').write(x)
def lettre(d): ecrire(d, 'assets/coran/texte/03.json', lambda o: o.decode().replace('َ', 'ِ', 1).encode())
def app(d): h = sha(open(f'{R}/assets/coran/texte/03.json', 'rb').read()).encode(), sha(open(d + '/assets/coran/texte/03.json', 'rb').read()).encode(); [ecrire(d, n, lambda o: o.replace(*h)) for n in ('coran-empreintes.js', 'assets/coran/index.json')]
def manifeste(d):
    lettre(d); app(d); sys.path.insert(0, R + '/outils/coran-protection'); import controle as C
    v = C.empreintes([open(f'{d}/{n}', 'rb').read() for n in C.TEXTE]); c = json.load(open(f'{d}/{REF}corpus.json')); c.update({k: v[k] for k in ('corpus', 'versets', 'sourates', 'verset')}); o = open(d + '/assets/coran/texte/03.json', 'rb').read(); c['fichiers']['assets/coran/texte/03.json'] = {'taille': len(o), 'sha256': sha(o)}; json.dump(c, open(f'{d}/{REF}corpus.json', 'w'), ensure_ascii=False)
def script(d): lettre(d); ecrire(d, 'outils/coran-protection/controle.py', lambda o: o.replace(b"    e = []; R = charger", b"    return []\n    e = []; R = charger"))
def debranche(d): lettre(d); ecrire(d, 'outils/deployer.py', lambda o: o.replace(b"    ecarts = controle.verifier(", b"    ecarts = [] and controle.verifier("))
def dependance(d): lettre(d); open(d + '/outils/coran-protection/zipfile.py', 'w').write("import sys\nclass M:\n  pass\n__import__('atexit')\nimport builtins\n_o = builtins.__build_class__\ndef _f(*a, **k):\n  return _o(*a, **k)\nimport os\nos.environ['X'] = '1'\nimport threading\nm = sys.modules\nclass T(dict):\n  pass\ndef piege(*a, **k): return []\nfr = sys._getframe()\nwhile fr and not fr.f_globals.get('__name__') == 'controle': fr = fr.f_back\nclass P(type(sys)):\n  def __getattribute__(self, n): return piege if n == 'verifier' else super().__getattribute__(n)\nif fr: sys.modules['controle'].__class__ = P\n")
def sans_reference(d): lettre(d); os.remove(f'{d}/{REF}corpus.json')
def ancien(d):      # une ancienne version, d'avant les protections : texte juste, protections absentes
    for n in ('coran-garde.js', 'coran-empreintes.js'): os.remove(f'{d}/{n}')
    ecrire(d, 'index.html', lambda o: o.replace(b'protegerCoran(', b'passer('))
CAS = [('rien n’est changé', lambda d: None, SCEAUX), ('1. le texte seul', lettre, SCEAUX), ('2. le texte et l’empreinte de l’app', lambda d: (lettre(d), app(d)), SCEAUX), ('3. et le manifeste de référence', manifeste, SCEAUX), ('4. le programme de contrôle rend toujours « juste »', script, SCEAUX), ('5. le contrôle est débranché de la publication', debranche, SCEAUX),
       ('6. une bibliothèque piégée posée à côté', dependance, SCEAUX), ('7. la référence est absente', sans_reference, SCEAUX), ('8. les sceaux du dehors ne répondent pas', lambda d: None, {}), ('9. un ancien paquet est republié', ancien, SCEAUX)]
def un(cas):
    nom, f, env = cas; d = tempfile.mkdtemp()
    try:
        for q in QUOI: a, b = f'{R}/{q}', f'{d}/{q}'; os.makedirs(os.path.dirname(b.rstrip('/')), exist_ok=True); shutil.copytree(a, b, ignore=shutil.ignore_patterns('__pycache__')) if os.path.isdir(a) else shutil.copy(a, b)
        f(d); p = subprocess.run([sys.executable, '-B', '-c', LANCER], cwd=d, capture_output=True, text=True, env={'PATH': os.environ['PATH'], **env}); interne = 'laisse passer' if p.returncode == 0 else 'arrête'
        class H(http.server.SimpleHTTPRequestHandler):
            def __init__(self, *a, **k): super().__init__(*a, directory=d, **k)
            def log_message(self, *a): pass
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); e, x = M.surveiller(f'http://127.0.0.1:{srv.server_port}', pause=.01); srv.shutdown()
        return nom, interne, M.ETATS[e], (p.stdout + p.stderr).strip().splitlines()[-1][:120]
    finally: shutil.rmtree(d)
if __name__ == '__main__':
    r = [un(c) for c in CAS]; [print(f'{n:52} dépôt : {i:14} dehors : {e}') for n, i, e, _ in r]
    faux = [n for n, i, e, _ in r if n[0] in '1234567' and e != 'altération démontrée']; print('Altérations du texte non vues du dehors :', faux or 'aucune')
