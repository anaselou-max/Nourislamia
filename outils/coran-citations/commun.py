"""CORAN 04 — lecture des sources et rapprochement d'un passage avec le mushaf. Lecture seule : rien n'est écrit dans assets/.

Sources extérieures, jamais ajoutées au dépôt (dossier donné en argument) :
  officiel/…/*.json        qurancomplex.gov.sa, quran-data-hafs-3.0.zip : texte « unicode » et texte « emlaey » (orthographe courante) de Hafs
  kfgqpc/<lecture>/…json   qurancomplex.gov.sa : Warsh, Qalun, ad-Duri, as-Susi, Shu'ba, al-Bazzi, textes officiels du même Complexe
  hf/quran.db              Centre Tafsir (CC BY 4.0) : table qeraat_info, ce que lit chacun des dix lecteurs, mot par mot
L'écriture simplifiée sert à reconnaître, jamais à afficher ni à corriger."""
import collections, glob, gzip, json, math, os, re, sqlite3
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARQUES = re.compile('[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]')
VOY = re.compile('[\u064b-\u0652\u0670\u06e1\u08f0-\u08f2]')
T1 = str.maketrans('أإآٱؤئىیک', 'ااااوييىك'.replace('ى', 'ي'))
def lettres(w):
    """Mêmes lettres, sans voyelles ; hamza et alif réunis, ة et ه distincts."""
    return re.sub('[^\u0621-\u064a]', '', MARQUES.sub('', w).translate(T1)).replace('ء', '')
def nu(w):
    """La clé de l'ancien registre : sans alif, hamza, ya, waw."""
    return re.sub('ل+', 'ل', re.sub('[اويىؤئأإآٱء]', '', lettres(w)).replace('ة', 'ه'))
def mots(t):
    """[(mot, début, fin)] ; les chiffres, renvois et ponctuations sont laissés de côté."""
    return [(m[0], m.start(), m.end()) for m in re.finditer('[\u0620-\u065f\u0670-\u06d3\u06d6-\u06ed\u08d3-\u08ff\u200b-\u200f]+', t) if re.search('[\u0621-\u064a\u0671]', m[0])]
def verset_hafs():
    C, s, m = {}, 0, []
    for i in range(1, 32):
        for p in json.load(open(f'{R}/assets/coran/texte/{i:02d}.json', encoding='utf8')):
            for l in p:
                if l[0] == '#': s += 1
                elif l != '*':
                    for w in l.split(' '):
                        if re.fullmatch('[٠-٩]+', w): C[s, int(w)] = m; m = []
                        elif w != '۞': m.append(w)
    return C
def ecart(a, b):
    """Distance de lettres entre deux mots."""
    T = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, T[0] = T[0], i
        for j, y in enumerate(b, 1): p, T[j] = T[j], min(T[j] + 1, T[j - 1] + 1, p + (x != y))
    return T[-1]
class Mushaf:
    def __init__(s, dossier):
        s.V = verset_hafs(); s.M = []; s.debut = {}      # M : (sourate, verset, rang du mot dans le verset, mot du mushaf, orthographe courante)
        brut = json.load(open(glob.glob(dossier + '/officiel/**/*.json', recursive=True)[0], encoding='utf8')); E = {(v['sura_no'], v['aya_no']): v['aya_text_emlaey'] for v in brut}
        for (a, b), l in s.V.items():
            s.debut[a, b] = len(s.M); C = s.apparier(l, [m[0] for m in mots(E[a, b])])
            s.M += [(a, b, i + 1, w, c) for i, (w, c) in enumerate(zip(l, C))]
        s.N = [lettres(m[4]) for m in s.M]; s.K = [nu(m[3]) for m in s.M]; s.ou = collections.defaultdict(list)
        for i, n in enumerate(s.N):
            s.ou[n].append(i)
            if s.K[i] and '~' + s.K[i] != n: s.ou['~' + s.K[i]].append(i)
        s.sourates = [x['n'][0] for x in json.load(open(R + '/assets/coran/index.json', encoding='utf8'))['sourates']]
    @staticmethod
    def apparier(uth, eml):
        """Un mot du mushaf peut valoir deux mots courants (« يأيها » : « يا أيها »)."""
        r, j = [], 0
        for i, w in enumerate(uth):
            reste = len(uth) - i - 1; best = min(((abs(len(nu(''.join(eml[j:j + k]))) - len(nu(w))) + 3 * (nu(''.join(eml[j:j + k])) != nu(w)) + .1 * k, k) for k in (1, 2, 3) if j + k <= len(eml) - 0), default=(0, 0))[1]
            if reste == 0: best = len(eml) - j
            r.append(' '.join(eml[j:j + best])); j += best
        return r
    def nom(s, i): return f'{s.M[i][0]}:{s.M[i][1]}'
    def rapprocher(s, texte, voulu=None):
        """Le chemin le moins coûteux d'un passage dans le mushaf. Rend (coût, pas) ; un pas est (rang du mot lu, place dans le mushaf ou None, 'meme'|'graphie'|'autre'|'plus')."""
        W = [m[0] for m in mots(texte)]; w2 = []
        k = 0
        while k < len(W):      # « يا أيها », « ها أنتم » : un seul mot dans le mushaf
            if lettres(W[k]) in ('يا', 'ها') and k + 1 < len(W): w2.append((k, W[k] + W[k + 1])); k += 2
            else: w2.append((k, W[k])); k += 1
        # état : place du dernier mot reconnu → (coût, chemin)
        etats = {None: (0.0, ())}
        for k, w in w2:
            n, c = lettres(w), nu(w); neuf = {}; bas = min(etats.values(), key=lambda x: x[0])
            def poser(q, cout, ch):
                if q not in neuf or cout < neuf[q][0]: neuf[q] = (cout, ch)
            cand = {q: 'meme' for q in s.ou.get(n, ())}
            if len(c) >= 2: cand.update({q: 'graphie' for q in s.ou.get('~' + c, ()) if q not in cand})
            for q, t in cand.items():
                base = .12 if t == 'graphie' else 0; poser(q, bas[0] + 1.15 + base, bas[1] + ((k, q, t),))
                for d in range(1, 9):
                    e = etats.get(q - d)
                    if e and s.M[q - d][0] == s.M[q][0]: poser(q, e[0] + base + (0 if d == 1 else .5 + .1 * d), e[1] + ((k, q, t),))
            for q, (co, ch) in etats.items():
                if q is not None and q + 1 < len(s.M):
                    a, b = n, s.N[q + 1].replace(' ', ''); d = ecart(a, b) / max(len(a), len(b), 1)
                    if d <= .67: poser(q + 1, co + .35 + .8 * d, ch + ((k, q + 1, 'autre'),))
                poser(q, co + 1, ch + ((k, None, 'plus'),))
            if len(neuf) > 1200: neuf = dict(sorted(neuf.items(), key=lambda x: x[1][0])[:1200])
            etats = neuf
        def juste(e):      # à coût égal : le verset nommé par l'ouvrage, sinon le premier
            co, ch = e; p = [q for _, q, _ in ch if q is not None]
            return (round(co - (.3 if voulu and any(s.M[q][:2] in voulu for q in p) else 0), 4), p[0] if p else 9e9)
        co, ch = min(etats.values(), key=juste); ch = list(ch); i = next((j for j, x in enumerate(ch) if x[1] is not None), None)
        while i:      # le début, lu avant tout repère : comparé aux mots qui précèdent dans le mushaf
            k, _, _ = ch[i - 1]; q = ch[i][1] - 1; a = lettres(dict(w2)[k]); b = s.N[q].replace(' ', '') if q >= 0 else ''
            if q < 0 or s.M[q][0] != s.M[q + 1][0] or ecart(a, b) / max(len(a), len(b), 1) > .67: break
            ch[i - 1] = (k, q, 'autre'); i -= 1
        return co, [(k, dict(w2)[k], q, t) for k, q, t in ch]
def lectures(dossier):
    """{lecture: {sourate: [mots]}} — textes officiels du Complexe."""
    L = {}
    for d in sorted(os.listdir(dossier + '/kfgqpc')):
        if d.endswith('.zip'): continue
        j = json.load(open(glob.glob(f'{dossier}/kfgqpc/{d}/**/*.json', recursive=True)[0], encoding='utf8')); S = collections.defaultdict(list)
        for v in j: S[v['sura_no']] += [x for x in re.split(r'\s+', v.get('aya_text_unicode') or v['aya_text']) if re.search('[\u0621-\u064a\u0671\u0870-\u0887\u08a0-\u08c9]', x)]
        L[d.split('-')[0]] = S
    return L
def livre(f, cache={}):
    if f not in cache:
        b = open(f'{R}/assets/livres/{f}', 'rb').read(); cache[f] = (gzip.decompress(b) if f.endswith('.gz') else b).decode('utf8')
    return cache[f]
