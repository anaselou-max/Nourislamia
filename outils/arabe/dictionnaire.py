#!/usr/bin/env python3
"""Construit le dictionnaire arabe (assets/arabe/dico/) à partir du Wiktionnaire. Rien n'est inventé : un mot, un sens, une
traduction ou une racine absents des sources restent absents.

Sources, sous licence CC BY-SA 4.0 (voir assets/arabe/LISEZMOI.md) :
  1. Wiktionnaire anglais, extrait brut de wiktextract (jsonl.gz, un objet par ligne) : entrées arabes et tables de traduction ;
  2. Wiktionnaire français, extrait en 4096 morceaux : entrées arabes et tables de traduction.

  curl -sL <extrait anglais> | gzip -dc | python3 -I outils/arabe/dictionnaire.py trier-en <travail>
  python3 -I outils/arabe/dictionnaire.py construire <travail> <dépôt>
où <travail>/fr/*.jsonl contient les lignes arabes du Wiktionnaire français, et ses lignes françaises qui ont une traduction arabe.
"""
import sys, json, re, glob, os, hashlib, unicodedata, collections

LANGUES = {'es': 'es', 'pt': 'pt', 'id': 'id', 'ur': 'ur', 'bn': 'bn', 'ms': 'ms', 'ha': 'ha', 'hi': 'hi', 'tr': 'tr', 'fa': 'fa', 'sw': 'sw', 'cmn': 'zh', 'zh': 'zh', 'ru': 'ru', 'de': 'de', 'nl': 'nl', 'it': 'it', 'fr': 'fr'}
DIALECTES = re.compile(r'Egypt|Hijazi|Morocc|Levant|Gulf|Tunis|Alger|Libya|Iraq|Yemen|Sudan|Syria|Leban|Palest|Najdi|Andalus|Maghreb|Hassan|Chad|Juba|colloquial|dialect|regional|vulgar|slur|nonstandard|proscribed|misspelling')
CRU = {'vulgar', 'slur', 'offensive', 'ethnic-slur', 'derogatory', 'sexuality', 'LGBT', 'BDSM', 'pornography', 'taboo'}
CRU_MOTS = re.compile(r"\b(sex\w*|coit\w*|copulat\w*|fuck\w*|cunt|pussy|penis\w*|vagin\w*|vulva|clitoris|orgasm\w*|masturbat\w*|whore\w*|prostitut\w*|slut|bitch|anus|anal|semen|sperm\w*|erotic\w*|porn\w*|homosexual\w*|lesbian|pederast\w*|sodom\w*|buttocks|shit\w*|coït|coit|pénis|verge|vulve|orgasme|putain|pute|prostitu\w*|copul\w*|s'accoupl\w*|jouir d'une femme|parties génitales|parties naturelles|sexuel\w*|sodomi\w*|derrière|fesses|merde|excrément\w*)\b", re.I)
MARQUES = {'obsolete': 'vieux', 'archaic': 'vieux', 'dated': 'vieux', 'historical': 'vieux', 'Classical': 'classique', 'Modern': 'moderne', 'neologism': 'moderne', 'Islam': 'islam', 'Quran': 'coran', 'Quranic': 'coran', 'figuratively': 'figure', 'Christianity': 'christianisme', 'Judaism': 'judaisme'}
POS = {'noun': 'n', 'verb': 'v', 'adj': 'a', 'name': 'np', 'adv': 'adv', 'prep': 'prep', 'conj': 'conj', 'pron': 'pron', 'num': 'num', 'intj': 'intj', 'particle': 'part', 'det': 'det', 'phrase': 'expr', 'proverb': 'expr', 'prep_phrase': 'expr'}

SIGNES = '\u064b-\u0652\u0670\u0653-\u0655\u0656-\u065f'
ARABE = re.compile(r'^[\u0621-\u063a\u0641-\u0652\u0670\u0671 ]+$')
def propre(s):
    s = unicodedata.normalize('NFC', s.replace('\u0640', '').replace('\u200e', '').replace('\u200f', '')).strip()
    return re.sub(r'([\u064b-\u0650\u0652])(\u0651)', r'\2\1', s)                       # la chadda s'écrit avant la voyelle
def squelette(s):                                             # pour chercher seulement : jamais affiché
    s = re.sub('[' + SIGNES + ']', '', propre(s))
    return re.sub(' +', ' ', s.translate(str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي', 'ء': None})))
VOY = '[\u064b-\u0650]'
def voyelle(s): return bool(re.search(VOY, s))
def cle(s, p):                                                # même mot écrit avec ou sans voyelle finale, avec ou sans sukun
    s = propre(s).replace('ٱ', 'ا').replace('\u0652', '')
    if p != 'v': s = re.sub('[\u064b-\u0650]+$', '', re.sub('\u064bا$', 'ا', s))
    s = re.sub('\u064e(?=[اى])', '', s); s = re.sub('\u0650(?=ي(?![' + SIGNES + ']))', '', s); s = re.sub('\u064f(?=و(?![' + SIGNES + ']))', '', s)
    return re.sub('^ا[\u064e-\u0650]', 'ا', s)
def bien_voyelle(s, p):                                       # chaque consonne porte son signe, sauf la dernière et les lettres longues : condition pour donner une voix
    s = propre(s)
    if not voyelle(s): return False
    for m in s.split(' '):
        L = re.findall('([\u0621-\u063a\u0641-\u064a\u0671])([' + SIGNES + ']*)', m)
        for i, (c, d) in enumerate(L):
            if d or i == len(L) - 1 or c in 'اآىٱ' or (c in 'وي' and i): continue
            if i == 1 and L[0][0] in 'اٱ' and c == 'ل': continue                          # article
            if L[i + 1][0] in 'ة' : continue
            return False
    return True

def trier_en(T):
    ar = open(T + '/en_ar.jsonl', 'w'); tab = open(T + '/tab_en.jsonl', 'w')
    for l in sys.stdin.buffer:
        if b'"lang_code": "ar"' not in l: continue
        try: d = json.loads(l)
        except ValueError: continue
        if d.get('lang_code') == 'ar': ar.write(json.dumps(d, ensure_ascii=False) + '\n')
        elif d.get('lang_code') == 'en':
            g = {}
            for s in [d] + d.get('senses', []):
                for t in s.get('translations', []):
                    c, w = t.get('lang_code') or t.get('code'), t.get('word')
                    if w and (c in LANGUES or c == 'ar'): g.setdefault(t.get('sense') or '', []).append([c, w, t.get('tags', []), t.get('roman'), t.get('note') or t.get('alt')])
            for s, L in g.items():
                if any(x[0] == 'ar' for x in L): tab.write(json.dumps([d['word'], d['pos'], s, L], ensure_ascii=False) + '\n')

class Dico:
    def __init__(s): s.e = {}; s.sq = collections.defaultdict(set); s.formes = collections.defaultdict(set)
    def fiche(s, mot, p, creer=True):
        k = (cle(mot, p), p)
        if k not in s.e:
            if not creer: return None
            s.e[k] = {'w': propre(mot), 'p': p, 'en': [], 'fr': [], 't': {}, 'x': [], 'c': [], 'f': {}, 'r': None, 'src': set(), 'poids': 0}
            s.sq[squelette(mot)].add(k)
        return s.e[k]
def nette(g):
    g = re.sub(r'\s+', ' ', g).strip(' ;:,.')
    return re.sub(r"\s*\((?=[^)]*[âîûãĩũ²³@°3VTDSHX])[^)]*\)", '', g) if g else g

def entrees_en(D, T):
    n = 0
    for l in open(T + '/en_ar.jsonl'):
        d = json.loads(l)
        if d.get('lang_code') != 'ar' or d['pos'] not in POS: continue
        p = POS[d['pos']]; F = d.get('forms', [])
        can = [propre(f['form']) for f in F if 'canonical' in f.get('tags', []) and ARABE.match(propre(f['form']))]
        mot = can[0] if can else propre(d['word'])
        if not ARABE.match(mot) or squelette(mot) != squelette(d['word']): 
            mot = propre(d['word'])
            if not ARABE.match(mot): continue
        sens = []
        for s in d['senses']:
            tg = set(s.get('tags', [])) | set(s.get('topics', []))
            if 'no-gloss' in tg or not s.get('glosses') or tg & CRU or DIALECTES.search(' '.join(tg)): continue
            if 'alt-of' in tg or ('form-of' in tg and 'noun-from-verb' not in tg): 
                for k in ('form_of', 'alt_of'):
                    for f in s.get(k, []):
                        if ARABE.match(propre(f['word'])): D.formes[squelette(d['word'])].add((cle(f['word'], p), p))
                continue
            if 'noun-from-verb' in tg: continue
            g = nette(s['glosses'][-1])
            if not g or len(g) > 220: continue
            sens.append((g, sorted({MARQUES[t] for t in tg if t in MARQUES}), s))
        if not sens or any(CRU_MOTS.search(g) for g, *_ in sens[:2]): continue
        e = D.fiche(mot, p); e['src'].add('en'); e['w'] = mot if voyelle(mot) or not voyelle(e['w']) else e['w']; n += 1
        for g, m, s in sens:
            if CRU_MOTS.search(g) or any(g == a for a, _ in e['en']): continue
            e['en'].append((g, m))
            for x in s.get('examples', []):
                t = propre(x.get('text', '')); ref = x.get('ref', '')
                v = re.search(r"Qur'?[aʾ]?a?n[^0-9]{0,12}(\d{1,3}):(\d{1,3})", ref)
                if v: e['c'].append(f'{v[1]}:{v[2]}')
                elif x.get('type') == 'example' and x.get('translation') and voyelle(t) and 6 < len(t) < 110 and re.match(r'^[\u0600-\u06ff\s.،؟!؛:]+$', t) and not CRU_MOTS.search(x['translation']) and not re.search(r'قال|رسول|الله', t): e['x'].append((t, 'en', nette(x['translation'])))
        r = [c.rsplit('root ', 1)[1] for c in d.get('categories', []) if 'belonging to the root' in c]
        if r and not e['r']: e['r'] = r[0]
        rom = [f['form'] for f in F if 'romanization' in f.get('tags', [])]
        if rom and 'l' not in e: e['l'] = rom[0]
        for f in F:
            tg = f.get('tags', []); w = propre(f.get('form', ''))
            if not ARABE.match(w): continue
            if not f.get('source') and not DIALECTES.search(' '.join(tg)):
                for t, k in (('plural', 'pl'), ('non-past', 'pr'), ('noun-from-verb', 'md'), ('feminine', 'fem'), ('singulative', 'un'), ('dual', 'du')):
                    if t in tg and 'canonical' not in tg and voyelle(w) and w not in e['f'].setdefault(k, []): e['f'][k].append(w)
            q = squelette(w)
            if q != squelette(mot) and ' ' not in q: D.formes[q].add((cle(mot, p), p))
    return n

def entrees_fr(D, T):
    n = 0
    for f in sorted(glob.glob(T + '/fr/*.jsonl')):
        for l in open(f):
            d = json.loads(l)
            if d['lang_code'] != 'ar' or d['pos'] not in POS or 'form-of' in d.get('tags', []): continue
            p = POS[d['pos']]; mot = propre(d['word'])
            for x in d['forms']:
                if 'canonical' in x['tags'] and voyelle(x['form']) and not voyelle(mot): mot = propre(x['form'])
            if not ARABE.match(mot): continue
            G = []
            for s in d['senses']:
                tg = set(s['tags']) | set(s['topics'])
                if not s['glosses'] or tg & CRU or 'form-of' in tg or DIALECTES.search(' '.join(tg)): continue
                if re.match(r"(Pluriel|Féminin|Duel|Singulier|Nom d['’]action|Variante|Forme|écriture|Participe|Masdar|Autre orthographe)", s['glosses'][-1], re.I): continue
                g = nette(s['glosses'][-1])
                if g and len(g) < 220 and not CRU_MOTS.search(g) and g not in [a for a, _ in G]: G.append((g[0].upper() + g[1:], sorted({MARQUES[t] for t in tg if t in MARQUES})))
            if not G: continue
            if not voyelle(mot):
                k = [k for k in D.sq.get(squelette(mot), ()) if k[1] == p]
                if len(k) == 1: e = D.e[k[0]]
                elif k: continue
                else: e = D.fiche(mot, p)
            else: e = D.fiche(mot, p)
            e['src'].add('fr'); n += 1
            e['fr'] += [x for x in G if x[0] not in [a for a, _ in e['fr']]]
    return n

HAN = '[\u3007\u3400-\u9fff\U00020000-\U0003ffff]'
def mandarin(L):                                              # [(mot, étiquettes)] -> (simplifié, traditionnel). « 詞典 /词典 » porte les deux écritures.
    s, t = [], []
    for w, g in L:
        if set(g) - {'Mandarin', 'Traditional-Chinese', 'Simplified-Chinese', 'Traditional', 'Simplified'}: continue   # hokkien, cantonais, dungan…
        P = [x.strip() for x in w.split('/')]
        if len(P) > 2 or not all(re.fullmatch(HAN + '[，、·…]?(?:' + HAN + '|[，、·…])*', x) for x in P): continue
        if not any('Simplified' in x for x in g): t.append(P[0])
        if not any('Traditional' in x for x in g): s.append(P[-1])
    return s, t
# Une traduction s'affiche dans l'écriture courante de sa langue, sans les accents d'étude des dictionnaires
ECRITURE = {'ms': r'[^\u0600-\u06ff]+', 'id': r'[^\u0600-\u06ff]+', 'ha': r'[^\u0600-\u06ff]+', 'sw': r'[^\u0600-\u06ff]+', 'tr': r'[^\u0600-\u06ff\u0400-\u04ff]+', 'fa': r'[\u0600-\u06ff\u200c\s!؟،()/-]+', 'ur': r'[\u0600-\u06ff\u200c\s!؟،()/-]+', 'hi': r'[\u0900-\u097f\u200c\u200d\s!?,()/-]+', 'bn': r'[\u0980-\u09ff\u200c\u200d\s!?,()/।-]+', 'ru': r'[\u0300-\u04ff\s!?,()/.«»-]+'}
def usuel(a, m):
    m = re.sub(r'\s+', ' ', m).strip()
    if a in ECRITURE and not re.fullmatch(ECRITURE[a], m): return ''
    if a in ('fa', 'ur'): m = re.sub('[\u064b-\u0652\u0658]', '', m)
    if a in ('ha', 'ru', 'sw'): m = unicodedata.normalize('NFC', re.sub('[\u0300\u0301\u0302\u0303\u0304]', '', unicodedata.normalize('NFD', m)))
    return m
def tables(D, T):
    G = [('en',) + tuple(json.loads(l)) for l in open(T + '/tab_en.jsonl')]
    for f in sorted(glob.glob(T + '/fr/*.jsonl')):
        for l in open(f):
            d = json.loads(l)
            if d['lang_code'] != 'fr': continue
            g = {}
            for t in d['translations']:
                if t.get('word') and (t['lang_code'] in LANGUES or t['lang_code'] in ('ar', 'en')): g.setdefault(t.get('sense') or '', []).append([t['lang_code'], t['word'], t.get('tags') or [], t.get('roman'), t.get('note')])
            G += [('fr', d['word'], d['pos'], s, L) for s, L in g.items() if any(x[0] == 'ar' for x in L)]
    n = 0
    for passe in (1, 2):                                      # les mots voyellés d'abord : ils disent quels homographes existent
        for src, tete, pos, sens, L in G:
            if pos not in POS or CRU_MOTS.search(tete + ' ' + sens): continue
            p = POS[pos]; autres = collections.defaultdict(list)
            for c, w, tg, *_ in L:
                if c != 'ar' and not DIALECTES.search(' '.join(tg)) and len(w) < 60: autres[LANGUES.get(c, c)].append((w, tg))
            if 'zh' in autres:
                s, t = mandarin(autres.pop('zh'))
                if s: autres['zh-Hans'] = [(x, ()) for x in s]
                if t: autres['zh-Hant'] = [(x, ()) for x in t]
            autres[src] = [(tete, ())]
            vus = set()
            for c, w, tg, *_ in L:
                w = propre(w)
                if c != 'ar' or not ARABE.match(w) or DIALECTES.search(' '.join(tg)) or 'plural' in tg and p != 'n': continue
                if voyelle(w) != (passe == 1) or w.count(' ') > 3: continue
                if voyelle(w):
                    e = D.fiche(w, p, False)
                    if not e:
                        if not bien_voyelle(w, p): continue
                        e = D.fiche(w, p)
                else:
                    k = [k for k in D.sq.get(squelette(w), ()) if k[1] == p]
                    if len(k) > 1: continue                   # homographes : impossible de savoir lequel, on ne devine pas
                    e = D.e[k[0]] if k else D.fiche(w, p)
                if id(e) in vus: continue
                vus.add(id(e)); e['src'].add('t' + src); e['poids'] += 1; n += 1
                for a, M in autres.items():
                    # une seule ligne par sens : les mots de cette langue pour ce sens-là
                    mots = [m for m in dict.fromkeys(usuel(a, m) for m, _ in M) if m][:4]
                    if not mots: continue
                    if CRU_MOTS.search(' '.join(mots)): continue
                    e['t'].setdefault(a, []).append((mots, sens))
    return n

def minuscule(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not (unicodedata.combining(c) and ord(c) < 0x370)).replace('ı', 'i').replace('’', "'")
VIDES = {'en': set('to a an the of or and in on for with by be from at as etc is that it one something someone somebody'.split()), 'fr': set("le la les un une des de du d' l' et ou à au aux en se s' qui que par pour avec sur dans quelqu'un quelque chose être avoir etc est ce".split())}

def affiche(e):                                               # « بَاب », la forme qu'on dit seule ; l'orthographe de la source est gardée
    w = e['w']
    return re.sub('[\u064c\u064d]$', '', w) if e['p'] != 'v' else w
def ranger(e):                                                # les traductions les plus partagées d'abord, puis celles du sens premier
    out = {}; d = [minuscule(g) for g, _ in e['en'][:2]]
    for a, L in e['t'].items():
        n = collections.Counter(minuscule(m) for M, _ in L for m in M); tete = {id(x): 0 for x in L}
        def note(M, sens):
            r = max(n[minuscule(m)] for m in M)
            for i, g in enumerate(d):
                if re.search(r'\b' + re.escape(minuscule(tetes.get((id(e), sens), '\0'))) + r'\b', g): r += 4 - 2 * i
            return -r
        vus, R = set(), []
        for M, sens in sorted(L, key=lambda x: note(*x)):
            M = [m for m in M if minuscule(m) not in vus]
            if M: vus |= {minuscule(m) for m in M}; R.append(' / '.join(M))
        out[a] = R[:8]
    return out
tetes = {}

def seau(q):                                                  # FNV-1a : la même répartition est refaite dans arabe.js
    h = 0x811c9dc5
    for c in q: h = ((h ^ ord(c)) * 0x01000193) & 0xffffffff
    return h
def fichier_fiches(q): return f'{seau(q) % 512:x}'
def fichier_formes(q): return f"{seau(q) % 256:x}"

def construire(T, depot):
    D = Dico(); print('entrées anglaises', entrees_en(D, T)); print('entrées françaises', entrees_fr(D, T)); print('tables', tables(D, T))
    for e in D.e.values():
        for M, sens in e['t'].get('en', []): tetes[(id(e), sens)] = M[0]
    lecons = json.load(open(depot + '/outils/arabe/mots-lecons.json')) if os.path.exists(depot + '/outils/arabe/mots-lecons.json') else {}
    voix = json.load(open(depot + '/assets/arabe/voix/liste.json')) if os.path.exists(depot + '/assets/arabe/voix/liste.json') else {}
    fiches, index, formes, mots, ids = collections.defaultdict(dict), collections.defaultdict(list), collections.defaultdict(dict), collections.defaultdict(lambda: collections.defaultdict(list)), {}
    compte = collections.Counter()
    for k, e in sorted(D.e.items(), key=lambda x: (-x[1]['poids'] - len(x[1]['src']), x[0])):
        w = affiche(e); i = w + '~' + e['p']; q = squelette(w); s = ranger(e)
        if not (s or e['en'] or e['fr']) or not q or i in fiches[fichier_fiches(q)]: continue
        ids[k] = i; o = {}
        if e['r']: o['r'] = e['r']
        f = {a: b[:3] for a, b in e['f'].items() if b}
        if f: o['f'] = f
        for a in ('en', 'fr'):
            if e[a]: o[a] = [[g] + ([m] if m else []) for g, m in e[a][:9]]
        for a, t in lecons.get(i, {}).items():                # le sens montré dans les leçons : celui des sources d'abord, sinon rédigé et signalé comme tel
            tous = [m for L in s.get(a, []) for m in L.split(' / ')]
            if t in tous: s[a] = [t] + [x for x in (' / '.join(m for m in L.split(' / ') if m != t) for L in s[a]) if x]
            else: o.setdefault('n', {})[a] = t
        if s: o['s'] = s
        if e['x']: o['x'] = e['x'][:2]
        if e['c']: o['c'] = list(dict.fromkeys(e['c']))[:3]
        o['o'] = ''.join(sorted({x[-2] for x in e['src']}))   # e : Wiktionnaire anglais, f : français
        if w in voix and e['p'] != 'np' or i in voix: o['v'] = voix.get(i) or voix[w]; compte['voix'] += 1
        fiches[fichier_fiches(q)][i] = o; compte['mots'] += 1; compte['voyelles'] += voyelle(w)
        index[q[0]].append((q, i))
        for a in set(s) | {a for a in ('en', 'fr') if a in o} | set(o.get('n', {})):
            compte[a] += 1; cles = {}
            for r, L in enumerate(s.get(a, []) + o.get('n', {}).get(a, '').split(' / ')):
                for m in L.split(' / '):
                    m = re.sub(r'\s*\(.*?\)', '', minuscule(m)).strip()
                    if 0 < len(m) < 40: cles[m] = min(cles.get(m, 9), r)
            if a in VIDES:                                    # les définitions : leurs premiers mots servent aussi à chercher
                for r, (g, *_) in enumerate(e[a][:9]):
                    for m in re.split(r'[,;/]| or | ou ', re.sub(r'\(.*?\)', '', minuscule(g))):
                        m = re.sub(r"^(to|the|an?|un|une|le|la|les|l'|des|du|se|s') ?", '', m.strip()).strip(' .!?')
                        if 1 < len(m) < 28 and m.count(' ') < 3 and m not in VIDES[a]: cles[m] = min(cles.get(m, 99), r + 1)
            for m, r in cles.items(): mots[a][m].append((r, -e['poids'], i))
    for q, K in D.formes.items():
        L = sorted({ids[k] for k in K if k in ids and squelette(ids[k].split('~')[0]) != q})
        if L and len(q) > 1: formes[fichier_formes(q)][q] = L[:6]
    R = depot + '/assets/arabe/dico'
    import shutil; shutil.rmtree(R, ignore_errors=True)
    marque = hashlib.sha256()                                 # la version suit tout le contenu : un fichier changé n'est jamais lu dans le cache
    def ecrire(f, o):
        os.makedirs(os.path.dirname(f'{R}/{f}'), exist_ok=True); t = json.dumps(o, ensure_ascii=False, separators=(',', ':')); marque.update(t.encode()); open(f'{R}/{f}.json', 'w').write(t)
    for f, o in fiches.items(): ecrire('fiches/' + f, o)
    for f, o in formes.items(): ecrire('formes/' + f, dict(sorted(o.items())))
    for c, L in index.items(): ecrire(f'arabe/{ord(c):x}', [i for q, i in sorted(L, key=lambda x: x[0])])
    for a, M in mots.items():
        g = collections.defaultdict(dict)
        for m, L in sorted(M.items()): g['0' if a.startswith('zh') else f'{ord(m[0]):x}'][m] = [i for *_, i in sorted(L)[:24]]
        for c, o in g.items(): ecrire(f'mots/{a}/{c}', o)
    ecrire('bilan', {'version': marque.hexdigest()[:8], 'sources': {'en': '2026-10-01', 'fr': 'extrait de 2026'}, 'formes': sum(map(len, formes.values())), **dict(compte)})
    print(dict(compte))
    json.dump([[i, D.e[k]['poids'], bien_voyelle(i.split('~')[0], k[1])] for k, i in ids.items()], open(T + '/ids.json', 'w'), ensure_ascii=False)
if __name__ == '__main__':
    if sys.argv[1] == 'trier-en': trier_en(sys.argv[2])
    else: construire(sys.argv[2], sys.argv[3])
