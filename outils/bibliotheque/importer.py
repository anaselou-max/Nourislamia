"""Importe les livres de la bibliothèque dans assets/livres/ : python3 -I outils/bibliotheque/importer.py <dossier> [édition…]

<dossier> contient les originaux, jamais modifiés :
  hadith.db            paquet npm « hadith » 1.3.0, data/hadith.db
  quran.db             huggingface.co/datasets/tafsircenter/tafsir-mcp-data
  quranenc/<nom>.zip   quranenc.com/downloads/sqlite/<nom>_mokhtasar.zip, et <nom>.json (réponse de translations/updates)
  wikisource/<page>.json  ar.wikisource.org, texte et numéro de révision (« / » écrit « __ »)
  wikisource-grands/<édition>.json  ar.wikisource.org, écrit par telecharger.py
  recoupe/<nom>.parquet  huggingface.co/datasets/quranlab/hadith, <nom>-ar : seconde base, pour contrôler et pour les avis des savants

Avec « --simuler », dit ce qui serait fait pour chaque édition, sans rien écrire.
Un import interrompu se relance : une édition n'est remplacée qu'une fois entière, et la relancer donne les mêmes octets.
Seules les espaces, les marques de direction et les balises sont retirées. Aucune lacune n'est comblée : elle est notée."""
import collections, concurrent.futures, gzip, hashlib, html, json, pathlib, re, shutil, sqlite3, sys, zipfile

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))        # « -I » n'y met pas le dossier du script
import grands

RACINE = pathlib.Path(__file__).resolve().parents[2]
SORTIE = RACINE / 'assets/livres'
CONF = json.loads((RACINE / 'outils/bibliotheque/editions.json').read_text())
VERSETS = [s['v'] for s in json.loads((RACINE / 'assets/coran/index.json').read_text())['sourates']]
NOMS = [s['n'] for s in json.loads((RACINE / 'assets/coran/index.json').read_text())['sourates']]
BLOC = 90_000                      # caractères par fichier : une page de téléphone arrive vite, et peu de fichiers en tout
MARQUES = re.compile('[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]')


def propre(s):
    return re.sub(r'\s+([.،؛:!؟])', r'\1', re.sub(r'[ \t\u00a0\r\n]+', ' ', MARQUES.sub('', s or ''))).strip()


def nu(s):
    s = re.sub('[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed]', '', s or '')
    return re.sub(' +', ' ', re.sub('[^\u0621-\u064a ]', ' ', s.translate(str.maketrans('أإآٱى', 'ااااي')))).strip()


def numeros(x):
    """« 5641, 5642 » → {5641, 5642} ; « 8 a » → {8}"""
    r = set()
    for m in re.finditer(r'(\d+)(?:\s*[-–]\s*(\d+))?', str(x)):
        a, b = int(m[1]), int(m[2] or m[1])
        r |= set(range(a, b + 1)) if 0 <= b - a < 60 else {a}
    return r


def reperes(e, src, lignes):
    """Remet le bon numéro là où la base s'est trompée ; le texte n'est jamais touché, sauf coupé en deux là où il porte lui-même un second numéro.
    - corrections : « livre/ordre » → numéro, décidé à la main après lecture des voisins (voir docs/bibliotheque/controles.md) ;
    - renumerote : un livre numéroté autrement que l'édition est aligné, dans l'ordre, sur la seconde base ;
    - decoupe : « … [1] 1032 - وعن جابر … » contient deux hadiths."""
    faits = collections.Counter()
    for l, hs in lignes.items():
        hs.sort(key=lambda h: int(h[2] or 0))
        for i, h in enumerate(hs):
            n = e.get('corrections', {}).get(f'{l:g}/{h[2]}')
            if n:
                hs[i] = (h[0], n, *h[2:]); faits['corriges'] += 1
    for l in e.get('renumerote', []):
        hs = lignes[float(l)]
        import pandas as pd
        q = pd.read_parquet(src / 'recoupe' / f"{e['reference']}.parquet")
        a, b = e['renumerote'][l]
        base = [(int(n), nu(t)) for n, t in zip(q.hadith_number.astype(str), q.text) if n.isdigit() and a <= int(n) <= b]
        ici = [nu(' '.join(x or '' for x in h[3:6])) for h in hs]
        cand = [[n for n, x in base if x[:90] in t or t[:90] in x or (len(x) > 160 and x[60:140] in t)] for t in ici]
        num = [c[0] if len(c) == 1 else None for c in cand]
        sur = [n for n in num if n]
        assert sur == sorted(sur) and len(sur) == len(set(sur)), 'ordre différent : renumérotation refusée'
        i = 0
        while i < len(num):                    # entre deux repères sûrs, l'ordre décide si le compte est exact
            if num[i]:
                i += 1; continue
            j = i
            while j < len(num) and not num[j]:
                j += 1
            av, ap = (num[i - 1] if i else a - 1), (num[j] if j < len(num) else b + 1)
            libres = list(range(av + 1, ap))
            for k in range(i, j):              # sinon les textes partagent les numéros possibles : « 3758,3759 », sans choisir à leur place
                num[k] = libres[k - i] if len(libres) == j - i else ','.join(map(str, libres)) or av
            i = j
        faits['renumerotes'] += len(num)
        lignes[float(l)] = [(h[0], str(n), *h[2:]) for h, n in zip(hs, num)]
    if e.get('decoupe'):
        for l, hs in lignes.items():
            neufs = []
            for h in hs:
                n = str(h[1])
                m = re.match(r'\s*(\d{2,4})(?:\s+(\d{2,4}))?\W*[-ـ:]\W*', MARQUES.sub('', h[4] or '')) if not (h[3] or '').strip() else None
                if m and not (h[5] or '').strip():
                    h = (h[0], ','.join(x for x in m.groups() if x), h[2], h[3], MARQUES.sub('', h[4])[m.end():], h[5], h[6]); faits['corriges'] += 1
                    neufs.append(h); continue
                m = n.isdigit() and re.search(rf'\s{int(n) + 1}\s*-\s*(?=و)', MARQUES.sub('', h[4] or ''))
                if m:
                    t = MARQUES.sub('', h[4])
                    neufs += [(h[0], n, h[2], h[3], t[:m.start()], '', h[6]), (h[0], str(int(n) + 1), h[2], '', t[m.end():], h[5], h[6])]; faits['decoupes'] += 1
                else:
                    neufs.append(h)
            lignes[l] = neufs
    return dict(faits)


def hadiths(cle, e, src):
    """Tout le recueil dans l'ordre : livres, chapitres (même sans hadith), hadiths. Un segment = [id, sorte, …]"""
    c = sqlite3.connect(f'file:{src / "hadith.db"}?mode=ro', uri=True)
    livres = c.execute('select id,title,title_en,intro from book where collection_id=? order by order_in_collection,id', (e['recueil'],)).fetchall()
    chap, lignes = collections.defaultdict(list), collections.defaultdict(list)
    for r in c.execute('select book_id,id,number,title,intro,ending from chapter where collection_id=? order by id', (e['recueil'],)):
        chap[float(r[0])].append(r[1:])
    for r in c.execute('select c2,c3,c4,c5,c6,c7,c8,c13 from hadith_content where c1=?', (e['recueil'],)):
        lignes[float(r[0])].append(r[1:])
    reprises = reperes(e, src, lignes)
    seg, toc, vus, sous = [], [], collections.Counter(), []
    grades = avis(e, src)
    for id_, titre, en, intro in livres:
        if e.get('livre') and id_ != e['livre']:
            continue
        # Le numéro d'ordre du dépôt décide ; un hadith sans chapitre suit celui qui le précède
        hs = lignes[float(id_)]
        toc.append([propre(titre) or e['ar'], len(seg)])
        if propre(intro):
            seg.append([f'l{id_}', 'i', propre(intro)])
        reste, faits = {float(k[0]): k for k in chap[float(id_)]}, set()

        def titre_chapitre(k):
            faits.add(k[0])
            sous.append([propre(k[2]) or '—', len(seg)])
            seg.append([f'c{id_}-{float(k[0]):g}'.replace('.', '_'), 'k', propre(k[2]), propre(k[3])])
        courant, ordre = None, sorted(reste)
        for h in hs:
            ch = float(h[0]) if h[0] not in (None, '') else None
            if ch is not None and ch != courant and ch in reste:
                if courant is not None and propre(reste[courant][4]):
                    seg.append([f'f{id_}-{courant:g}'.replace('.', '_'), 'i', propre(reste[courant][4])])
                for o in ordre:                       # les chapitres sans hadith gardent leur place
                    if o <= ch and o not in faits:
                        titre_chapitre(reste[o])
                courant = ch
            num = re.sub(r'\s', '', str(h[1])) or str(h[2])
            vus[num] += 1
            i = num if vus[num] == 1 else f'{num}~{vus[num]}'
            s = [i, 'h', propre(h[3]), propre(h[4]), propre(h[5])]
            g = grades.get(num)
            seg.append(s + [g] if g else s)
        if courant is not None and propre(reste[courant][4]):
            seg.append([f'f{id_}-{courant:g}'.replace('.', '_'), 'i', propre(reste[courant][4])])
        for o in ordre:
            if o not in faits:
                titre_chapitre(reste[o])
    revisions = {}
    if e.get('introduction'):                          # l'introduction du livre, reprise d'une autre source nommée
        intro, revisions = passages_wiki(src, [e['introduction']], 'l0-')
        toc[:] = [['المقدمة', 0], *([t, i + len(intro)] for t, i in toc)]
        sous[:] = [*([s[2], i] for i, s in enumerate(intro) if s[1] == 'k'), *([t, i + len(intro)] for t, i in sous)]
        seg[:0] = intro
    recus = set().union(*(numeros(s[0].split('~')[0]) for s in seg if s[1] == 'h'), *({int(n) for n in re.findall(r'(?:^| )\[(\d+)\] ', s[2])} for s in seg if s[0].startswith('l0-')))
    trous = [n for n in range(1, e['attendu'] + 1) if n not in recus]
    return {'ar': seg}, toc, sous, {**controle(e, src, seg, trous), 'numeros': reprises, **({'revisions': revisions} if revisions else {})}


def avis(e, src):
    """Jugements nommés, tels que la base les rapporte. Rien n'est fondu ni déduit."""
    f = src / 'recoupe' / f"{e.get('reference')}.parquet"
    if e.get('reference') not in ('abudawud', 'tirmidhi', 'nasai', 'ibnmajah') or not f.exists():
        return {}
    import pandas as pd
    q, r = pd.read_parquet(f), {}
    for n, l in zip(q.hadith_number.astype(str), q.grades):
        if l is not None and len(l):
            r[n] = [[g['grader'], g['grade']] for g in l if g['grade']]
    return r


ORDRE = 'الأول الثاني الثالث الرابع الخامس السادس السابع الثامن التاسع'.split()
def types_ibn_salah():
    """Les 65 catégories, dans l'ordre, telles que Wikisource les nomme"""
    d = {10: 'العاشر', 20: 'العشرون', 30: 'الثلاثون', 40: 'الأربعون', 50: 'الخمسون', 60: 'الستون'}
    for n in range(1, 66):
        u, t = n % 10, n - n % 10
        nom = d.get(n) or (ORDRE[u - 1] if n < 10 else ('الحادي' if u == 1 else ORDRE[u - 1]) + (' عشر' if t == 10 else ' و' + d[t]))
        yield 'النوع ' + nom


def page_wiki(src, titre):
    return json.loads((src / 'wikisource' / (titre.replace('/', '__') + '.json')).read_text())


def sans_wiki(t):
    """Retire la mise en page du wiki, jamais un mot du livre. Les renvois de versets notés <ref>[Sourate: 1]</ref> restent, entre crochets."""
    t = re.sub(r'\[\[(?:تصنيف|ملف):(?:\[\[[^\]]*\]\]|[^\[\]])*\]\]', '', t)
    t = re.sub(r'<ref[^>]*>(.*?)</ref>', lambda m: ' ' + m[1].strip(), t, flags=re.S)
    t = re.sub(r'\{\{\s*(?:صل|ص)\s*\}\}', 'ﷺ', t)
    while re.search(r'\{\{[^{}]*\}\}', t):
        t = re.sub(r'\{\{[^{}]*\}\}', '', t)
    t = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', t)
    t = re.sub(r"</?[a-z][^>]*>|__\S+?__|\'{2,}", '', t)
    return html.unescape(t)


def passages_wiki(src, titres, pre=''):
    """Un titre = un chapitre ; un passage = un ou plusieurs paragraphes entiers, 500 lettres environ, numéroté dans l'ordre"""
    seg, n, k, tas, revisions = [], 0, 0, [], {}

    def poser():
        nonlocal n, tas
        if tas:
            n += 1
            seg.append([f'{pre}{n}', 'i' if pre else 'p', *([' '.join(tas)] if pre else tas)])
            tas = []
    for titre in titres:
        o = page_wiki(src, titre)
        revisions[titre] = o['revision']
        for ligne in sans_wiki(o['texte'].lstrip('<')).split('\n'):
            m = re.fullmatch(r'\s*(=+)(.+?)=+\s*', ligne)
            x = propre(re.sub(r'^[*#:;]+\s*', '', (m[2] if m else ligne)))
            if not re.search(r'[\u0621-\u064a]', x):
                continue
            if m:
                poser()
                k += 1
                seg.append([f'c{pre}{k}', 'k', x.strip('[] ')])
            else:
                tas.append(x)
                if sum(map(len, tas)) >= 500:
                    poser()
        poser()
    return seg, revisions


def corriger_versets(e, seg):
    """Un verset mal saisi reprend les mots du mushaf ; chaque correction est déclarée dans editions.json et publiée dans l'inventaire"""
    for faux, juste, _ in e.get('versets_corriges', []):
        vus = [(s, i) for s in seg for i, x in enumerate(s) if i > 1 and isinstance(x, str) and faux in x]
        assert len(vus) == 1, (faux, len(vus))
        s, i = vus[0]
        s[i] = s[i].replace(faux, juste)


def textes(cle, e, src):
    titres = [e['page']] if 'page' in e else [f"{e['pages']}/{x}" for x in ['المقدمة', *types_ibn_salah()]]
    seg, revisions = passages_wiki(src, titres)
    corriger_versets(e, seg)
    toc = [[s[2], i] for i, s in enumerate(seg) if s[1] == 'k']
    if not toc or toc[0][1]:
        toc.insert(0, [e['ar'], 0])
    # Première et dernière phrases attendues : une page coupée ne passe pas
    corps = ' '.join(nu(x) for s in seg for x in s[2:])
    for borne in (e['debut'], e['fin']):
        assert nu(borne) in corps, (cle, borne)
    return {'ar': seg}, toc, [], {'trous': [], 'revisions': revisions}


def controle(e, src, seg, trous):
    """Compare à la seconde base : un numéro absent est soit regroupé avec un autre, soit vraiment manquant."""
    f = src / 'recoupe' / f"{e.get('reference')}.parquet"
    if not e.get('reference') or not f.exists():
        return {'trous': trous, 'regroupes': 0, 'recoupe': None}
    import pandas as pd
    q = pd.read_parquet(f)
    bloc = ' | '.join(nu(' '.join(x for x in s[2:5])) for s in seg if s[1] == 'h')
    mots = [nu(t) for t in q.text]
    absents, par = [], collections.defaultdict(list)
    for n, t in zip(q.hadith_number.astype(str), mots):
        if len(t) < 25:
            continue
        ici = t in bloc or t[-60:] in bloc or t[:70] in bloc or any(t[i:i + 45] in bloc for i in range(0, len(t) - 45, 40))
        if not ici:
            absents.append(n)
        for x in numeros(n):
            par[x].append(ici)
    vrais = [n for n in trous if not any(par.get(n, [False]))]
    return {'trous': vrais, 'regroupes': len(trous) - len(vrais), 'recoupe': {'base': 'quranlab/hadith ' + e['reference'] + '-ar', 'textes': sum(len(t) >= 25 for t in mots), 'retrouves': sum(len(t) >= 25 for t in mots) - len(absents), 'absents': absents[:40]}}


def paragraphes(x, notes):
    """Sépare le texte du savant et les notes de l'éditeur moderne (entre ¬ et ¥) ; ces notes ne sont pas publiées."""
    x = html.unescape(re.sub(r'<+/?(?:br|p|div)[^>]*>', '\n', x or '', flags=re.I))
    x, n = re.subn(r'¬[^¥¬]*¥', '', x)
    notes['retirees'] += n
    if '¬' in x or '¥' in x:
        notes['mal_fermees'] += 1
        x = re.sub(r'¬[^\n]*', '', x).replace('¥', '')
    return [p for p in (propre(l) for l in x.split('\n')) if p]


def pages_sadi(src, langue):
    """Traductions d'as-Sa'di publiées page par page : quranenc.com/en/browse/<langue>_saadi/<sourate>. Texte repris tel quel ;
    une phrase d'introduction placée hors d'un verset est rattachée au verset qui la suit."""
    r, avec, version = {}, {}, re.search(r'Version V([\d.]+) Last update', re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', (src / 'quranenc' / 'sadi' / f'{langue}.html').read_text())))[1]
    for s in range(1, 115):
        x, entete = (src / 'quranenc' / 'sadi' / f'{langue}-{s:03d}.html').read_text(), []
        for bloc in re.findall(r'(?s)<article class="vrs tfs__card"[^>]*>.*?</article>', x):
            de, a = (int(re.search(rf'data-{k}="(\d+)"', bloc)[1]) for k in ('from', 'to'))
            attente, ici, entete = entete, [], []
            for m in re.finditer(r'(?s)<div class="tfs__item (tfs__item--\w+)"(?: data-aya="(\d+)")?>.*?<div class="tfs__text"[^>]*>(.*?)</div>', bloc):
                if m[1].endswith('note'):
                    attente.append(m[3]); continue
                v = (s, int(m[2])); ici.append(int(m[2]))
                r[v] = '<br>'.join(([r[v]] if v in r else []) + attente + [m[3]]); attente = []
            if attente and ici:
                r[s, ici[-1]] += '<br>' + '<br>'.join(attente)
            elif attente and a:
                r[s, de] = '<br>'.join(attente); ici = [de]
            elif attente:
                entete = attente                       # l'ouverture de la sourate, seule dans sa carte, va avec le premier verset
            for v in range(max(de, 1), a + 1):         # un groupe de versets expliqué d'un seul tenant : le verset sans texte renvoie à celui qui le porte
                if ici and v not in ici:
                    avec[s, v] = f'{s}:{max((i for i in ici if i < v), default=ici[0])}'
    return {**r, **{k: {'v': v} for k, v in avec.items() if k not in r}}, version


def suite(cle, v, court, src):
    """Un passage que le Centre Tafsir livre coupé (32 767 caractères) : la fin vient de Quran.com, si les deux textes se rejoignent mot pour mot."""
    long = json.loads((src / 'quran-com' / f'{cle}-{v.replace(":", "-")}.json').read_text())['tafsir']['text']
    long = [p for p in (propre(l) for l in re.sub(r'<[^>]+>', '', re.sub(r'</?(?:p|br|div)[^>]*>', '\n', html.unescape(long))).split('\n')) if p]
    mots = [(m, i) for i, p in enumerate(long) for m in nu(p).split()]
    tout = ' '.join(m for m, _ in mots)
    fin = nu(' '.join(court)).split()
    for recul in range(0, 60):                 # les derniers mots avant la coupure, au besoin un peu plus haut
        k = ' '.join(fin[len(fin) - recul - 12:len(fin) - recul])
        if tout.count(k) == 1:
            break
    else:
        raise AssertionError(f'{cle} {v} : suite introuvable')
    n = tout[:tout.index(k)].count(' ') + 12       # nombre de mots de la version longue déjà lus
    # On reprend au paragraphe où la coupure tombe : il est redonné en entier, le nôtre s'arrête au précédent
    p = mots[n - 1][1]
    debut = nu(long[p]).split()[:8]
    for q in range(len(court) - 1, -1, -1):
        if ' '.join(debut) in nu(court[q]):
            d = nu(court[q]); i = d.index(' '.join(debut))
            return court[:q] + ([long[p]] if i < 3 else [couper(court[q], d[:i].count(' '))] + [long[p]]) + long[p + 1:]
    raise AssertionError(f'{cle} {v} : raccord introuvable')


def couper(texte, n):
    """Les n premiers mots arabes, sans toucher à l'écriture"""
    vus, r = 0, []
    for m in texte.split(' '):
        if nu(m):
            vus += len(nu(m).split())
        if vus > n:
            break
        r.append(m)
    return ' '.join(r)


def sqlite_quranenc(src, nom):
    with zipfile.ZipFile(src / 'quranenc' / f'{nom}.zip') as z:
        f = next(n for n in z.namelist() if n.endswith(('.sqlite', '.db')))
        tmp = src / 'quranenc' / f'{nom}.sqlite'
        tmp.write_bytes(z.read(f))
    c = sqlite3.connect(f'file:{tmp}?mode=ro', uri=True)
    t = next(n for (n,) in c.execute("select name from sqlite_master where type='table'") if {'sura', 'aya', 'translation'} <= {r[1] for r in c.execute(f'pragma table_info("{n}")')})
    return c.execute(f'select sura,aya,translation from "{t}" order by cast(sura as int),cast(aya as int)').fetchall()


def tafsir(cle, e, src):
    notes, langues, versions, coupes = collections.Counter(), {}, {}, []
    lots, completes = {}, []
    if 'table' in e:
        c = sqlite3.connect(f'file:{src / "quran.db"}?mode=ro', uri=True)
        lots['ar'] = c.execute(f"select sura,aya,tafsir from {e['table']} order by sura,aya").fetchall()
        coupes = [f'{s}:{a}' for s, a, t in lots['ar'] if len(t) == 32767]      # limite d'une case de tableur : passage tronqué chez le fournisseur
        for l, nom in e.get('traductions', {}).items():
            page = src / 'quranenc' / 'sadi' / f'{nom}.html'
            if (src / 'quranenc' / f'{nom}_saadi.zip').exists():
                lots[l] = sqlite_quranenc(src, f'{nom}_saadi')
                versions[l] = re.search(r'Version V([\d.]+)', re.sub(r'\s+', ' ', re.sub('<[^>]+>', ' ', page.read_text())))[1]
            else:
                r, versions[l] = pages_sadi(src, nom)
                lots[l] = [(s + 1, a, r.get((s + 1, a), '')) for s, n in enumerate(VERSETS) for a in range(1, n + 1)]
    else:
        for l, nom in e['langues'].items():
            lots[l] = sqlite_quranenc(src, nom)
            versions[l] = json.loads((src / 'quranenc' / f'{nom}.json').read_text())['version']
        c = sqlite3.connect(f'file:{src / "quran.db"}?mode=ro', uri=True)
        lots['en'] = c.execute(f"select surahNo,ayahNo,{e['anglais']} from QuranTafseer order by surahNo,ayahNo").fetchall()
    attendus = [(s + 1, a) for s, n in enumerate(VERSETS) for a in range(1, n + 1)]
    vides = {}
    for l, r in lots.items():
        assert [(int(s), int(a)) for s, a, _ in r] == attendus, f'{cle} {l} : versets manquants ou en désordre'
        seg = [[f'{int(s)}:{int(a)}', 'v', *([t] if isinstance(t, dict) else paragraphes(t, notes))] for s, a, t in r]
        if l == 'ar':
            for s in seg:                              # relu un par un : l'auteur commente ces versets avec le suivant
                if len(s) < 3 and s[0] in e.get('avec', {}):
                    s.append({'v': e['avec'][s[0]]})
        if l == 'ar':
            for s in seg:
                if s[0] in coupes and (src / 'quran-com' / f'{cle}-{s[0].replace(":", "-")}.json').exists():
                    s[2:] = suite(cle, s[0], s[2:], src); completes.append(s[0])
        vides[l] = [s[0] for s in seg if len(s) < 3]
        langues[l] = seg
    n, toc = 0, []
    for s, v in enumerate(VERSETS):
        toc.append([NOMS[s][0], n]); n += v
    return langues, toc, [], {'trous': [], 'coupes': [v for v in coupes if v not in completes], 'completes': completes, 'vides': {l: v for l, v in vides.items() if v}, 'notes_retirees': notes['retirees'], 'notes_mal_fermees': notes['mal_fermees'], 'versions': versions, 'recoupe': None}


def ecrire(cle, langues, toc, sous):
    """Écrit à côté, puis prend la place d'un seul coup : une coupure ne laisse jamais un livre à moitié écrit."""
    tmp, but = SORTIE / f'.{cle}.tmp', SORTIE / cle
    shutil.rmtree(tmp, ignore_errors=True)
    ref = next(iter(langues.values()))
    ids = [s[0] for s in ref]
    assert len(ids) == len(set(ids)), f'{cle} : repères en double'
    # Les coupes suivent l'original : toutes les langues partagent les mêmes blocs, donc les mêmes passages
    coupes, taille = [0], 0
    for i, s in enumerate(ref):
        t = max(sum(len(x) for x in l[i][2:] if isinstance(x, str)) for l in langues.values())
        if taille and taille + t > BLOC:
            coupes.append(i); taille = 0
        taille += t
    blocs, hs = {}, []
    for l, seg in langues.items():
        assert [s[0] for s in seg] == ids
        (tmp / l).mkdir(parents=True)
        blocs[l] = []
        for k, d in enumerate(coupes):
            o = json.dumps(seg[d:coupes[k + 1] if k + 1 < len(coupes) else None], ensure_ascii=False, separators=(',', ':')).encode()
            hs.append(hashlib.sha256(o).hexdigest()); blocs[l].append(hs[-1][:12])
            (tmp / l / f'{k:03d}.json.gz').write_bytes(gzip.compress(o, 9, mtime=0))
    index = {'n': len(ids), 'ids': ' '.join(ids), 'toc': toc, 'sous': sous, 'coupes': coupes, 'blocs': blocs}
    o = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
    (tmp / 'index.json.gz').write_bytes(gzip.compress(o, 9, mtime=0))
    shutil.rmtree(but, ignore_errors=True)
    tmp.rename(but)
    return hashlib.sha256(''.join(hs).encode() + o).hexdigest()


def empreinte(f):
    h = hashlib.sha256()
    with open(f, 'rb') as x:
        for b in iter(lambda: x.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def simuler(src, choix):
    """Ce que l'import ferait, sans rien écrire : une ligne par édition. Une œuvre n'a qu'un identifiant, reconnu au titre et à l'auteur."""
    faits = json.loads((SORTIE / 'imports.json').read_text())
    oeuvres = json.loads((RACINE / 'outils/bibliotheque/oeuvres.json').read_text())['oeuvres']
    cle = lambda ar, a: (re.sub(r'^(كتاب|ال)', '', nu(ar).replace(' ', '')), re.sub(r'[^a-z]', '', a.lower())[-8:])
    connues = collections.defaultdict(set)
    for i, o in [*oeuvres.items(), *((i, {'ar': e['ar'], 'auteur': e['auteur']}) for i, e in CONF['editions'].items())]:
        connues[cle(o['ar'], o['auteur'] or '')].add(i)
    for i, e in CONF['editions'].items():
        if choix and i not in choix:
            continue
        double = connues[cle(e['ar'], e['auteur'] or '')] - {i}
        f = src / 'wikisource-grands' / f'{i}.json'
        if double:
            action = 'ARRÊT : même titre et même auteur que ' + ', '.join(sorted(double))
        elif i in faits:
            action = 'déjà là : rien à faire' if 'grand' not in e else 'déjà là, original identique : rien à faire' if faits[i]['originaux'].get(f.name) == (f.exists() and empreinte(f)) else 'déjà là, original différent : à comparer avant de remplacer'
        else:
            action = ('rattacher le texte à la fiche existante' if i in oeuvres else 'ajouter une œuvre absente') + ('' if f.exists() or 'grand' not in e else ' ; original pas encore reçu')
        print(f'{i:16} {action}')


def main():
    src, choix = pathlib.Path(sys.argv[1]), [x for x in sys.argv[2:] if x != '--simuler']
    if '--simuler' in sys.argv:
        return simuler(src, choix)
    f = SORTIE / 'imports.json'
    faits = json.loads(f.read_text()) if f.exists() else {}
    with concurrent.futures.ProcessPoolExecutor() as p:
        travaux = {p.submit(une, cle, e, src): cle for cle, e in CONF['editions'].items() if not choix or cle in choix}
        for t in concurrent.futures.as_completed(travaux):         # noté dès qu'une édition est entière : une coupure ne perd que celles en cours
            cle, d = travaux[t], t.result()
            faits[cle] = d
            f.write_text(json.dumps(faits, ensure_ascii=False, indent=1, sort_keys=True) + '\n')
            c, r = d['controle'], d['controle'].get('recoupe')
            print(cle, d['unites'], 'passages', d['segments'], 'segments', 'manquants', c['trous'][:12], 'regroupés', c.get('regroupes', ''), 'coupés', c.get('coupes', ''), 'vides', c.get('vides', ''), 'recoupe', r and (r['retrouves'], r['textes'], r['absents'][:8]))


def une(cle, e, src):
    langues, toc, sous, ctl = (grands.lire if 'grand' in e else hadiths if 'recueil' in e else textes if e['source'] == 'wikisource' else tafsir)(cle, e, src, *([propre] if 'grand' in e else []))
    h = ecrire(cle, langues, toc, sous)
    fichiers = [src / 'wikisource' / (t.replace('/', '__') + '.json') for t in ctl.get('revisions', {})]
    if 'grand' in e:
        fichiers = [src / 'wikisource-grands' / f'{cle}.json']
    fichiers = [src / 'hadith.db', *fichiers] if 'recueil' in e else fichiers if fichiers else [src / 'quran.db'] if 'table' in e else [src / 'quran.db', *sorted((src / 'quranenc').glob('*.zip'))]
    ref = langues['ar']
    return {'empreinte': h, 'originaux': {x.name: empreinte(x) for x in fichiers}, 'segments': len(ref), 'unites': sum(s[1] in 'hvp' for s in ref), 'sections': len(toc), 'chapitres': len(sous),
            'caracteres': {l: sum(len(x) for s in seg for x in s[2:] if isinstance(x, str)) for l, seg in langues.items()}, 'controle': ctl}


if __name__ == '__main__':
    main()
