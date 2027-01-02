"""Contrôle de publication essayé sur des copies EN MÉMOIRE. Aucun fichier du projet n'est modifié."""
import hashlib, json, os, subprocess, sys, tempfile
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, R + '/outils/coran-protection')
import controle as C
C.REFERENCE = os.environ.get('NOUR_CORAN_REFERENCE') or C.REFERENCE      # un fichier de contrôle candidat s'essaie sans remplacer celui qui est publié
B = {}
for d in ['assets/coran/texte']: B.update({f'{d}/{n}': open(f'{R}/{d}/{n}', 'rb').read() for n in os.listdir(f'{R}/{d}')})
ref = os.path.join(R, C.REFERENCE); K = json.load(open(ref + '/corpus.json')), json.load(open(ref + '/code.json'))
for n in [*K[0]['figes'], 'assets/coran/index.json', *K[1]['fichiers'], *C.PORTES]: B[n] = open(f'{R}/{n}', 'rb').read()
sceaux = {'NOUR_CORAN_SCEAU': C.sha(open(ref + '/corpus.json', 'rb').read()), 'NOUR_CORAN_SCEAU_CODE': C.sha(open(ref + '/code.json', 'rb').read())}
avant = {n: C.sha(o) for n, o in B.items()}; T = lambda i: f'assets/coran/texte/{i:02d}.json'; r = {}
def essai(nom, f=None, env=sceaux, reference=None, production=True):
    x = dict(B); f and f(x); r[nom] = C.verifier(C.Source(fichiers=x), reference, production, env)
def mot(i, a, b):
    def f(x):
        o = x[T(i)].decode(); assert a in o, 'altération sans effet : ' + repr(a)
        x[T(i)] = o.replace(a, b, 1).encode()
    return f
essai('intact')
essai('lettre', mot(3, 'ق', 'ف')); essai('voyelle', mot(12, 'َ', 'ِ')); essai('octet', lambda x: x.__setitem__(T(31), x[T(31)] + b' ')); essai('invisible', mot(8, 'م', 'م\u200d')); essai('mot supprimé', mot(5, ' مِن ', ' '))
essai('fichier supprimé', lambda x: x.pop(T(9))); essai('fichier ajouté', lambda x: x.__setitem__('assets/coran/texte/32.json', b'[]'))
essai('versets échangés', lambda x: x.update({T(4): x[T(5)], T(5): x[T(4)]})); essai('police', lambda x: x.__setitem__(C.FIGES[0], x[C.FIGES[0]] + b'0')); essai('police absente', lambda x: x.pop(C.FIGES[0]))
essai('rendu', lambda x: x.__setitem__('coran-page.js', x['coran-page.js'] + b'//')); essai('garde retirée', lambda x: x.__setitem__('api/chat.js', x['api/chat.js'].replace(b'porte.ajouter(await filtre.ajouter(', b'(await (')))
def index(x): j = json.loads(x['assets/coran/index.json']); j['premiers'][5] += 1; x['assets/coran/index.json'] = json.dumps(j).encode()
essai('rangement', index)
# Le texte, l'empreinte de l'app ET la référence du dépôt changés ensemble
def complice(x, d):
    mot(3, 'َ', 'ِ')(x); n = T(3); a, b = C.sha(B[n]), C.sha(x[n]); x['coran-empreintes.js'] = x['coran-empreintes.js'].replace(a.encode(), b.encode())
    j = json.loads(x['assets/coran/index.json']); j['empreintes']['texte'][2] = b; x['assets/coran/index.json'] = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode()
    c = json.load(open(ref + '/corpus.json')); v = C.empreintes([x[T(i)] for i in range(1, 32)]); c.update({k: v[k] for k in ('corpus', 'versets', 'sourates', 'verset')}); c['fichiers'][n] = {'taille': len(x[n]), 'sha256': b}; open(d + '/corpus.json', 'w').write(json.dumps(c, ensure_ascii=False))
    k = json.load(open(ref + '/code.json')); k['fichiers']['coran-empreintes.js']['sha256'] = C.sha(x['coran-empreintes.js']); open(d + '/code.json', 'w').write(json.dumps(k))
with tempfile.TemporaryDirectory() as d:
    essai('tout changé ensemble', lambda x: complice(x, d), reference=d)
    # … et les empreintes annoncées dans le contrôle lui-même : seul le sceau gardé dehors le voit encore
    x = dict(B); complice(x, d); c = json.load(open(d + '/corpus.json')); garde, C.ANNONCE = C.ANNONCE, {**C.ANNONCE, 'corpus': c['corpus'], 'versets': c['versets']}
    r['contrôle changé aussi, sceau dehors'] = C.verifier(C.Source(fichiers=x), d, True, sceaux); r['contrôle changé aussi, sans sceau, essai'] = C.verifier(C.Source(fichiers=x), d, False, {}); r['contrôle changé aussi, sans sceau, production'] = C.verifier(C.Source(fichiers=x), d, True, {}); C.ANNONCE = garde
essai('sceaux absents', env={}); essai('sceaux absents, version d’essai', env={}, production=False); essai('référence absente', reference='/nulle/part')
assert avant == {n: C.sha(o) for n, o in B.items()}; print(json.dumps(r, ensure_ascii=False))
