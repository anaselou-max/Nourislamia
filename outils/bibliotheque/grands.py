"""Les grands livres de Wikisource, en plusieurs tomes : ordre des pages, repères stables, lacunes et versets cités. Appelé par importer.py.

Un repère est « tome:page » quand la transcription porte la page imprimée, « tome:passage » sinon, ou le numéro du hadith.
Le rang d'un tome vient du sommaire entier, absents compris : combler une lacune ne déplacera aucun repère.
Rien n'est écrit ni complété : une page absente reste absente, une page donnée deux fois par le site n'est gardée qu'une fois, et tout est compté."""
import collections, html, json, re, sqlite3

LIEN = re.compile(r'\[\[([^\]|]+)(?:\|([^\]]*))?\]\]')
FORMULES = {'صل': 'ﷺ', 'ص': 'ﷺ', 'صلل': 'ﷺ', 'صلى': 'ﷺ', 'صلى الله عليه وسلم': 'ﷺ', 'عنه': 'رضي الله عنه', 'عنها': 'رضي الله عنها', 'عنهما': 'رضي الله عنهما', 'عنهم': 'رضي الله عنهم',
            'عز وجل': 'عز وجل', 'جل وعلا': 'جل وعلا', 'تبارك وتعالى': 'تبارك وتعالى', 'عليه السلام': 'عليه السلام', 'بسملة': 'بسم الله الرحمن الرحيم'}
HORS = ('تصنيف', 'ملف', 'مؤلف', 'w:', 'ويكي', 'ميديا', ':')
VOYELLES = re.compile('[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed\u200b-\u200f]')


def norme(t):
    t = VOYELLES.sub('', re.sub(r'\{\{(?:ص|صل)\}\}', 'صلى الله عليه وسلم', t)).translate(str.maketrans('أإآىة', 'ااايه'))
    return re.sub(r'[\s_،.:]', '', t)


def resoudre(l, ici):
    l = l.split('#')[0].replace('_', ' ').strip()
    if l.startswith('/'):
        return (ici + l).rstrip('/')
    p = ici.split('/')
    n = len(p)
    while l.startswith('../'):
        p, l = p[:-1], l[3:]
    return '/'.join(p + [l]).rstrip('/') if len(p) < n else l


def ordonner(d, racine):
    """L'ordre du sommaire, page par page ; une page hors sommaire se place après celle qu'elle nomme « précédente »."""
    P = {t for t in d if d[t] and not t.startswith('قالب:')} | {racine}
    N = {norme(t): t for t in sorted(P, reverse=True)}      # trié : deux titres presque identiques donnent toujours le même résultat
    texte = lambda t: (d.get(t) or {}).get('texte', '')
    ordre, S = [], set()

    def trouver(l, ici):
        r = resoudre(re.sub(r'\{\{\{1\}\}\}', ici, l).strip(), ici)
        return next((c for c in (r, l) if c in P), None) or next((N[norme(c)] for c in (r, l, l.lstrip('/')) if norme(c) in N), None)

    def visiter(t):
        S.add(t); ordre.append(t)
        for x in (re.sub(r'\|\s*(?:سابق|لاحق|تالي|عنوان|مؤلف)[^\n]*', '', texte(t)), texte('قالب:' + t)):
            for l, _ in LIEN.findall(x):
                c = None if l.startswith(HORS) else trouver(l, t)
                if c and c not in S and (c.startswith(t + '/') or t == racine):
                    visiter(c)
    visiter(racine)
    reste, bouge = [t for t in d if t in P and t not in S], True
    while bouge and reste:
        bouge = False
        for t in list(reste):
            m = re.search(r'\|\s*سابق\s*=([^\n]*)', texte(t)[:3000])
            m = m and LIEN.search(m[1])
            p = m and trouver(m[1], t)
            if p in S:
                ordre.insert(ordre.index(p) + 1, t); S.add(t); reste.remove(t); bouge = True
    return [t for t in ordre if texte(t)], reste


def clair(t, faits):
    """Retire la mise en page du site, jamais un mot du livre"""
    def note(m):
        """La référence d'un verset reste dans le texte, entre crochets ; la note d'un éditeur moderne est mise de côté et comptée"""
        x = m[1].strip().strip('[]').strip()
        if re.fullmatch(r'[\u0621-\u064a ]{1,24}:\s*[\d٠-٩ ،,–-]+', x):
            return f' [{x}] '
        faits['notes_retirees'] += 1
        return ' '
    t = re.sub(r'<!--.*?-->', '', t, flags=re.S)
    t = re.sub(r'\[\[(?:تصنيف|ملف):(?:\[\[[^\]]*\]\]|[^\[\]])*\]\]', '', t)
    t = re.sub(r'<ref[^>/]*/>', '', t)
    t = re.sub(r'<ref[^>]*>(.*?)</ref>', note, t, flags=re.S)
    t = re.sub(r'\{\{\s*أبيات\s*\|(.*?)\}\}', lambda m: '\n' + m[1].replace('\\\\', ' … ') + '\n', t, flags=re.S)
    t = re.sub(r'\{{1,2}صل\}{1,2}', '{{صل}}', t)
    t = re.sub(r'\{\{\s*([^{}|]+?)\s*\}\}', lambda m: FORMULES.get(m[1], m[0]), t)
    while re.search(r'\{\{[^{}]*\}\}', t):
        t = re.sub(r'\{\{[^{}]*\}\}', '', t)
    t = re.sub(r'(?m)^\s*[*#:]*\s*(?:\[\[[^\]]*\]\]\s*[|،·]?\s*)+$', '', t)            # une ligne qui n'est que des liens : le sommaire du site
    t = re.sub(r'\[https?:\S+ ?([^\]]*)\]', r'\1', LIEN.sub(lambda m: m[2] or m[1], t))
    t = re.sub(r'(?m)^\s*\{\|.*$|^\s*\|[-}].*$', '', t)                                    # tableau : la mise en forme part, le texte des cases reste
    t = re.sub(r'(?m)^\s*[|!]\s*(?:[a-z-]+\s*=\s*"[^"]*"\s*)+\|?', '', t)
    t = re.sub(r"</?[a-zA-Z][^>]*>|__\S+?__|'{2,}", '', t)
    return html.unescape(t)


class Coran:
    """Reconnaît un verset cité dont l'écriture s'écarte du mushaf : tout y est, sauf un mot."""
    def __init__(self, src):
        c = sqlite3.connect(f'file:{src / "quran.db"}?mode=ro', uri=True)
        self.mots, self.ou, self.trois = [], [], collections.defaultdict(list)
        for s, a, t in c.execute('select surahNo,ayahNo,text_normalized from ayah_fts order by surahNo,ayahNo'):
            for m in self.os(t.replace('/', '')):
                self.mots.append(m); self.ou.append((s, a))
        for i in range(len(self.mots) - 2):
            self.trois[tuple(self.mots[i:i + 3])].append(i)
        self.tout = ' ' + ' '.join(self.mots) + ' '

    @staticmethod
    def os(t):
        """L'ossature : les lettres que l'écriture du mushaf et l'écriture courante partagent"""
        t = VOYELLES.sub('', t).translate(str.maketrans('ةىؤئ', 'هييي'))
        t = re.sub(r'\b(يا|ها)\s+(?=[أاآ])', r'\1', re.sub('[^ء-ي ]', ' ', t))
        return [m for m in (re.sub('[ءأإآٱاوي]', '', m) or re.sub('[أإآٱ]', 'ا', m) for m in t.split())]

    def ecarts(self, t):
        """Les passages où trois mots d'un verset, un mot différent, puis trois mots du même verset se suivent ; et les citations entre accolades"""
        m, r = self.os(t), {}
        for i in range(len(m) - 6):
            for k in self.trois.get(tuple(m[i:i + 3]), ())[:60]:
                if self.mots[k + 4:k + 7] == m[i + 4:i + 7] and m[i + 3] != self.mots[k + 3] and self.ou[k][0] == self.ou[min(k + 6, len(self.ou) - 1)][0]:
                    if m[i + 3].rstrip('ته') != self.mots[k + 3].rstrip('ته') and sum(len(x) for x in m[i:i + 3] + m[i + 4:i + 7]) > 11 and ' ' + ' '.join(m[i:i + 7]) + ' ' not in self.tout:
                        r['%d:%d' % self.ou[k + 3]] = (m[i + 3], self.mots[k + 3])
        return r


def signature(t):
    m = re.sub('[^ء-ي ]', ' ', VOYELLES.sub('', t)).split()
    return {hash(' '.join(m[i:i + 10])) for i in range(len(m) - 9)}


def couper_long(x, pas=900):
    """Un paragraphe interminable se coupe à une fin de phrase, sans perdre un signe"""
    r = []
    while len(x) > pas * 1.7:
        k = max(x.rfind(c, 0, pas * 3 // 2) for c in ('. ', '؟ ', '؛ '))
        k = k + 1 if k > pas // 2 else x.rfind(' ', 0, pas * 3 // 2)
        if k <= 0:
            break
        r.append(x[:k].strip()); x = x[k:].strip()
    return r + [x]


def lire(cle, e, src, propre):
    g, d = e['grand'], json.loads((src / 'wikisource-grands' / f'{cle}.json').read_text())
    faits, racine, hors = collections.Counter(), g['racine'], set(g.get("hors", []))
    # 1. Les tomes attendus, et les pages de chacun
    tomes, manquants = [], []
    if g['mode'] == 'liste':
        noms = g.get('pages') or [m.strip() for m in re.findall(r'^\s*[*#]+\s*\[\[([^\]|]+)', d[racine]['texte'], re.M)]
        if g.get('paires'):                                  # une seconde moitié oubliée par le sommaire du site suit la première
            noms = [x for t in noms for x in ([t, t + '2'] if d.get(t + '2') and t + '2' not in noms else [t])]
        faits['pages_non_lues'] = sorted(t for t, x in d.items() if x and x['texte'].strip() and t not in noms and t not in hors and t != racine and not t.startswith('قالب:'))
        for t in noms:
            if t in hors:
                continue
            nom = re.sub(g.get('nom', r'^.*[-/]\s*'), '', t).strip()
            if g.get('paires') and re.search(r'\D2$', nom) and tomes:
                tomes[-1][1].append((None, t))
            else:
                tomes.append([nom, [(None, t)]])
    else:
        ordre, reste = ordonner(d, racine)
        faits['pages_hors_sommaire'], faits['pages_non_lues'] = len(reste), reste
        seules = {t[:-len('/صفحة واحدة')] for t in ordre if t.endswith('/صفحة واحدة')}
        for t in ordre:
            if t in hors or t in g.get('ignorer', []) or any(t.startswith(h + '/') for h in hors):
                continue
            q = [x for x in re.sub(g.get('coupe', r'$^'), '', t[len(racine):] if t.startswith(racine) else t).split('/') if x]
            if t.endswith('/صفحة واحدة') or (g.get('entiere') and any(t.startswith(s + '/') for s in seules)):
                if not (g.get('entiere') and t.endswith('/صفحة واحدة')):
                    continue
                q = q[:-1]
            nom = q[0] if q else g.get('ouverture', 'المقدمة')
            if not g.get('plat') and tomes and tomes[-1][0] == nom:
                tomes[-1][1].append((q[-1] if len(q) > 1 else None, t))
            elif not g.get('plat') and any(x[0] == nom for x in tomes):
                next(x for x in tomes if x[0] == nom)[1].append((q[-1] if len(q) > 1 else None, t))
            else:
                tomes.append([nom, [(None, t)]])
    tomes += [[x, []] for x in g.get('ajouts', [])]          # ce que l'ouvrage annonce lui-même et que le sommaire du site oublie
    lettres = lambda t: d.get(t) and re.search(r'[\u0621-\u064a]', propre(re.sub(r'(?m)^\s*=+.*?=+\s*$', '', clair(d[t]['texte'], collections.Counter()))))
    tomes = [x for x in tomes if not (x[1] and all(t == racine for _, t in x[1]) and not lettres(racine))]      # la page d'accueil du livre n'est pas un tome
    # 2. Le texte
    seg, toc, sous, vus, ids, doubles, revisions = [], [], [], set(), collections.Counter(), [], {}
    mushaf, ecarts = Coran(src), {}
    pages_vues, sauts, dernier = collections.defaultdict(list), [], 0
    for rang, (nom, L) in enumerate(tomes, 1):
        if not any(lettres(t) for _, t in L):
            manquants.append([rang, nom]); continue
        debut, n, k, page, numero, tas = len(seg), 0, 0, None, None, []
        if len(tomes) > 1:
            toc.append([propre(nom), debut]); seg.append([f'c{rang}', 'k', propre(nom)])

        lettre = 'n' if g.get('page') else ''            # hors des pages imprimées connues : « 30:n12 », jamais une page devinée

        def poser():
            nonlocal tas, n
            if tas and (page or numero):
                r = numero or f'{rang}:{page}'
                ids[r] += 1
                seg.append([r if ids[r] == 1 else f'{r}~{ids[r]}', 'p', *(y for x in tas for y in couper_long(x))])
            elif tas:
                for x in couper_long(' '.join(tas)):
                    n += 1; seg.append([f'{rang}:{lettre}{n}', 'p', x])
            tas = []

        def titre(x):
            nonlocal k, numero
            poser(); k += 1; numero = None
            if len(tomes) > 1:
                sous.append([x, len(seg)])
            else:
                toc.append([x, len(seg)])
            seg.append([f'c{rang}-{k}', 'k', x])
        for nom_page, t in L:
            if not d.get(t):
                manquants.append([rang, nom + (' / ' + nom_page if nom_page else '')]); continue
            x = clair(d[t]['texte'], faits)
            s = signature(x)
            if len(s) > 15 and len(s & vus) >= .98 * len(s):
                doubles.append(t); continue
            vus |= s; revisions[t] = d[t]['revision']; numero = None
            if g.get('soustitre'):
                m = re.search(g['soustitre'], d[t]['texte'])
                nom_page = m and propre(clair(m[1], faits)) or nom_page
            if nom_page and re.search(r'[\u0621-\u064a]', x):
                titre(propre(nom_page))
            lignes = x.split('\n')
            if g.get('sommaire_site'):                       # le sommaire que le site recopie en tête de page, avant le premier vrai paragraphe
                pleins = [i for i, l in enumerate(lignes) if len(propre(l)) > 220]
                fin = max((i for i in range(pleins[0] if pleins else 0) if re.match(g['sommaire_site'], propre(lignes[i]))), default=-1)
                faits['lignes_de_sommaire'] += sum(bool(l.strip()) for l in lignes[:fin + 1]); lignes = lignes[fin + 1:]
            for brute in lignes:
                m = re.fullmatch(r'\s*(=+)(.+?)=+\s*', brute)
                l = propre(re.sub(r'^[*#:;@•o\t -]+(?=[\u0600-\u06ff(])', '', m[2] if m else brute))
                if g.get('page'):
                    p = re.match(g['page'], brute)
                    if p and int(p[1]) >= (page or 0):
                        poser(); page = int(p[1]); recu = 0; pages_vues[rang].append(page); l = propre(brute[p.end():])
                if m and re.fullmatch(r'\s*\d+\s*', m[2]):
                    poser(); numero = m[2].strip(); continue
                if g.get('hadith') and not m:
                    p = re.match(g['hadith'], l)
                    if p and dernier < int(p[1]) <= dernier + 400:
                        poser(); numero = p[1]; l = l[p.end():]
                        if int(p[1]) != dernier + 1:
                            sauts.append([dernier + 1, int(p[1]) - 1])
                        dernier = int(p[1])
                if not re.search(r'[\u0621-\u064a]', l) or re.fullmatch(g.get('jeter', r'$^'), l):
                    continue
                if m or (g.get('titre') and len(l) < 160 and re.match(g['titre'], brute if g.get('brut') else l)):
                    l = re.sub(r'^\*\d+\*', '', l)
                    if norme(l) not in (norme(nom), norme(nom_page or ''), 'هامش', 'هوامش', 'الهوامش'):
                        titre(re.fullmatch(r'\[([^\[\]]*)\]', l)[1].strip() if re.fullmatch(r'\[[^\[\]]*\]', l) else l)
                    continue
                if page:
                    recu += len(l)
                    if recu > g.get('page_max', 4500):                     # la transcription ne note plus les pages : on n'en invente pas
                        poser(); faits['pages_perdues'] += 1; page = None
                tas.append(l)
                if not page and not numero and sum(map(len, tas)) >= 500:
                    poser()
                elif page and sum(map(len, tas)) >= 2500:
                    poser()
            poser()
    # 3. Les versets cités
    for s in seg:
        if s[1] == 'k':
            continue
        v = mushaf.ecarts(' '.join(x for x in s[2:] if isinstance(x, str)))
        if v:
            ecarts[s[0]] = {k: list(w) for k, w in v.items()}
            s.append({'m': ' '.join(v)})
    if g.get('page'):
        for r, P in pages_vues.items():
            vu = set(P); sauts += [[f'{r}:{i}'] for i in range(min(P), max(P)) if i not in vu]
    if not toc or toc[0][1]:
        toc.insert(0, [e['ar'], 0])
    corps = norme(' '.join(x for s in seg for x in s[2:] if isinstance(x, str)))
    for borne in ('debut', 'fin'):
        assert not e.get(borne) or norme(e[borne]) in corps, (cle, borne)
    return {'ar': seg}, toc, sous, {'trous': [], 'tomes': len(tomes), 'noms': [[r, propre(n)] for r, (n, _) in enumerate(tomes, 1)], 'tomes_absents': [[r, propre(n)] for r, n in manquants], 'doubles': doubles, 'sauts': sauts, 'versets_ecarts': ecarts, 'revisions': revisions, **faits}
