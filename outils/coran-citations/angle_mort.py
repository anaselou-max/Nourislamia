"""CORAN 04 — balayage complémentaire : python3 outils/coran-citations/angle_mort.py <dossier des sources> <src.json> <sortie.json>
Les 2 422 signalements viennent d'une clé sans alif, hamza, yâ’ ni wâw : une faute sur ces lettres-là passait inaperçue.
Ici, chaque passage entre accolades ou ﴿ ﴾ qui n'est PAS dans les 2 422 est relu avec toutes ses lettres (orthographe courante officielle du Complexe) et ses voyelles. Compté à part, jamais ajouté aux 2 422."""
import multiprocessing as mp, sys
sys.dont_write_bytecode = True
from commun import *
from variantes import Lectures, formes, VS
M = L = None
ORTHO = lambda w: re.sub('يي', 'ي', re.sub('وو', 'و', re.sub('اا+', 'ا', lettres(w).replace('ة', 'ت'))))
FIN = lambda t: re.sub('وا$', 'و', t)
def sons(w):
    """[lettre, voyelles] ; toute hamza, écrite avec ou sans siège, devient « ء ». L'assimilation (petit mîm) ne change pas la voyelle."""
    for a, b in (('َۢ', 'ً'), ('ُۢ', 'ٌ'), ('ِۢ', 'ٍ')): w = w.replace(a, b)
    w = re.sub('ـ?([\u064b-\u0652\u0670\u06e1]*)[\u0654\u0655]', r'ء\1', w); r = []
    for c in w:
        if re.match('[\u0621-\u063a\u0641-\u064a\u0671]', c): r.append(['ء' if c in 'أإؤئآء' else 'ا' if c in 'اٱى' else 'ت' if c == 'ة' else c, ''])
        elif c in VS and r and VS[c] not in r[-1][1]: r[-1][1] += VS[c]
    return [x for x in r if x[0] not in 'اويء' or x[1].replace('0', '')]
def voyelle(lu, vrai):
    """Une voyelle écrite à l'intérieur du mot contredit celle du mushaf. Les lettres doivent se répondre une à une ; la dernière est laissée de côté (arrêt, liaison)."""
    a, b = sons(lu), sons(vrai)
    if [x[0] for x in a] != [x[0] for x in b]: return False
    for (_, x), (_, y) in list(zip(a, b))[:-1]:
        x, y = re.sub('[0w]', '', x), re.sub('[0w]', '', y)
        if x and y and x != y: return True
    return False
def ouvre(d):
    global M, L, PLAT, DEB, VUS, ORT
    M = Mushaf(d); L = Lectures(M, d); PLAT, DEB = '', {}
    p = []; n = 0
    for i, k in enumerate(M.K): DEB[n] = i; p.append(k); n += len(k)
    PLAT = ''.join(p); ORT = [{ORTHO(m[4].replace(' ', ''))} | {ORTHO(x) for x in formes(m[3])} for m in M.M]
def places(ks):
    s = ''.join(ks); r = []; i = PLAT.find(s)
    while i >= 0 and len(r) < 60:
        if i in DEB:
            q = DEB[i]; 
            while q + 1 < len(M.M) and not M.K[q]: q += 1
            vides = next((z for z, k in enumerate(ks) if k), 0)      # « aw », « yâ » : mots sans consonne, invisibles pour la clé
            for z in range(0, vides + 1):
                if q - z >= 0 and all(not M.K[y] for y in range(q - z, q)): r.append(q - z)
        i = PLAT.find(s, i + 1)
    return r
def compare(W, q):
    """Mots lus contre mots du mushaf à partir de q ; les coupes de mots différentes sont réunies."""
    E, V, i = [], [], 0
    while i < len(W):
        if q >= len(M.M): return None
        a, b, j, r = ORTHO(W[i]), M.K[q], i, q
        if nu(W[i]) == b:
            if FIN(a) not in {FIN(x) for x in ORT[q]} and not (i == 0 and any(x[1:] == a and x[0] == 'و' or x[2:] == a and x[:2] == 'يا' for x in ORT[q])) and not (a[-1:] == 'ي' and a[:-1] in ORT[q]): E.append((i, q))
            elif VOY.search(W[i]):
                if voyelle(W[i], M.M[q][3]) and not L.chercher(q, W[i], True)['textes'] and not L.chercher(q, W[i], True)['lecteurs']: V.append((i, q))
            i += 1; q += 1; continue
        if not b and nu(W[i]): E.append((i, q)); q += 1; continue      # un mot sans consonne du mushaf manque ici
        if not nu(W[i]) and b: 
            if i: E.append((i, q))
            i += 1; continue      # un mot sans consonne en plus
        x, y = nu(W[i]), b
        while x != y and len(x) + len(y) < 80:
            if len(x) < len(y): 
                j += 1
                if j >= len(W): return None
                x += nu(W[j])
            else:
                r += 1
                if r >= len(M.M): return None
                y += M.K[r]
        if x != y: return None
        A = ORTHO(''.join(W[i:j + 1])); fus = lambda t: re.sub('ن(?=[لم])', '', t)
        if fus(A) not in {fus(ORTHO(''.join(m[4].replace(' ', '') for m in M.M[q:r + 1]))), fus(ORTHO(''.join(m[3].replace('ٰ', '') for m in M.M[q:r + 1]))), fus(ORTHO(''.join(m[3].replace('ٰ', 'ا') for m in M.M[q:r + 1])))}: E.append((i, q))
        i, q = j + 1, r + 1
    return E, V
def un(a):
    l, deja = a; R_ = []; n = long = 0
    for f in sorted(glob.glob(f'{R}/assets/livres/{l}/ar/*.json.gz')):
        t = livre(f[len(R) + len('/assets/livres/'):])
        for m in re.finditer(r'[{﴿]([^{}﴿﴾]+)[}﴾]', t):
            W = [w[0] for w in mots(re.sub(r'\\n|\[[^\]]*\]', ' ', m[1]))]
            W = re.sub(r'(?<![^ ])(و?(?:يا|يَا|يَٰٓ|يَآ|ها|هَا|هَٰٓ)) (?=\S)', r'\1', ' '.join(W)).split(' ') if W else W      # « yâ ayyuhâ » : un seul mot dans le mushaf
            if not W or (f.split('/')[-1], m.start(1)) in deja: continue
            n += 1; ks = [nu(w) for w in W]
            if not ''.join(ks) or (len(W) < 2): continue
            long += 1; P = places(ks); best = None
            for q in P:
                c = compare(W, q)
                if c and (best is None or (len(c[0]), len(c[1])) < (len(best[0]), len(best[1]))): best = (*c, q)
                if best and not best[0] and not best[1]: break
            if best and (best[0] or best[1]):
                E, V, q = best
                R_.append(dict(livre=l, fichier=f.split('/')[-1], position=m.start(1), brut=m[1], avant=t[max(0, m.start() - 160):m.start()], apres=t[m.end():m.end() + 80], lieu=M.nom(q), mots=len(W), places=len(P), lettres=[dict(mot=W[i], hafs=M.M[y][3], courant=M.M[y][4], q=y, rang=i, **L.chercher(y, W[i])) for i, y in E], voyelles=[dict(mot=W[i], hafs=M.M[y][3], q=y, rang=i) for i, y in V]))
    return l, n, long, R_
def main(d, src, o):
    ouvre(d); deja = collections.defaultdict(set)
    for b in json.load(open(src, encoding='utf8')):
        for k in range(-2, 3): deja[b['livre']].add((b['fichier'].split('/')[-1], b['position'] + k))
    LV = sorted({x.split('/')[-2] for x in glob.glob(R + '/assets/livres/*/ar')} ); LV.sort(key=lambda l: -sum(os.path.getsize(f) for f in glob.glob(f'{R}/assets/livres/{l}/ar/*')))
    with mp.Pool(min(4, os.cpu_count())) as p: X = list(p.imap_unordered(un, [(l, deja[l]) for l in LV]))
    json.dump(sum((x[3] for x in X), []), open(o, 'w', encoding='utf8'), ensure_ascii=False)
    print('passages', sum(x[1] for x in X), 'de deux mots au moins', sum(x[2] for x in X), 'avec lettre différente', sum(bool(z['lettres']) for x in X for z in x[3]), 'voyelle seule', sum(not z['lettres'] for x in X for z in x[3])); print({x[0]: (sum(bool(z['lettres']) for z in x[3]), sum(not z['lettres'] for z in x[3])) for x in X if x[3]})
if __name__ == '__main__': main(*sys.argv[1:])
