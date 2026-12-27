"""Importe les livres de la bibliothèque dans assets/livres/ : python3 -I outils/bibliotheque/importer.py <dossier> [édition…]

<dossier> contient les originaux, jamais modifiés :
  hadith.db            paquet npm « hadith » 1.3.0, data/hadith.db
  quran.db             huggingface.co/datasets/tafsircenter/tafsir-mcp-data
  quranenc/<nom>.zip   quranenc.com/downloads/sqlite/<nom>_mokhtasar.zip, et <nom>.json (réponse de translations/updates)
  recoupe/<nom>.parquet  huggingface.co/datasets/quranlab/hadith, <nom>-ar : seconde base, pour contrôler et pour les avis des savants

Un import interrompu se relance : une édition n'est remplacée qu'une fois entière, et la relancer donne les mêmes octets.
Seules les espaces, les marques de direction et les balises sont retirées. Aucune lacune n'est comblée : elle est notée."""
import collections, concurrent.futures, gzip, hashlib, html, json, pathlib, re, shutil, sqlite3, sys, zipfile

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


def hadiths(cle, e, src):
    """Tout le recueil dans l'ordre : livres, chapitres (même sans hadith), hadiths. Un segment = [id, sorte, …]"""
    c = sqlite3.connect(f'file:{src / "hadith.db"}?mode=ro', uri=True)
    livres = c.execute('select id,title,title_en,intro from book where collection_id=? order by order_in_collection,id', (e['recueil'],)).fetchall()
    chap, lignes = collections.defaultdict(list), collections.defaultdict(list)
    for r in c.execute('select book_id,id,number,title,intro,ending from chapter where collection_id=? order by id', (e['recueil'],)):
        chap[float(r[0])].append(r[1:])
    for r in c.execute('select c2,c3,c4,c5,c6,c7,c8,c13 from hadith_content where c1=?', (e['recueil'],)):
        lignes[float(r[0])].append(r[1:])
    seg, toc, vus, sous = [], [], collections.Counter(), []
    grades = avis(e, src)
    for id_, titre, en, intro in livres:
        if e.get('livre') and id_ != e['livre']:
            continue
        # Le numéro d'ordre du dépôt décide ; un hadith sans chapitre suit celui qui le précède
        hs = sorted(lignes[float(id_)], key=lambda h: (int(h[2] or 0)))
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
    recus = set().union(*(numeros(s[0].split('~')[0]) for s in seg if s[1] == 'h'))
    trous = [n for n in range(1, e['attendu'] + 1) if n not in recus]
    return {'ar': seg}, toc, sous, controle(e, src, seg, trous)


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


def tafsir(cle, e, src):
    notes, langues, versions, coupes = collections.Counter(), {}, {}, []
    lots = {}
    if 'table' in e:
        c = sqlite3.connect(f'file:{src / "quran.db"}?mode=ro', uri=True)
        lots['ar'] = c.execute(f"select sura,aya,tafsir from {e['table']} order by sura,aya").fetchall()
        coupes = [f'{s}:{a}' for s, a, t in lots['ar'] if len(t) == 32767]      # limite d'une case de tableur : passage tronqué chez le fournisseur
    else:
        for l, nom in e['langues'].items():
            with zipfile.ZipFile(src / 'quranenc' / f'{nom}.zip') as z:
                f = next(n for n in z.namelist() if n.endswith(('.sqlite', '.db')))
                tmp = src / 'quranenc' / f'{nom}.sqlite'
                tmp.write_bytes(z.read(f))
            c = sqlite3.connect(f'file:{tmp}?mode=ro', uri=True)
            t = next(n for (n,) in c.execute("select name from sqlite_master where type='table'") if {'sura', 'aya', 'translation'} <= {r[1] for r in c.execute(f'pragma table_info("{n}")')})
            lots[l] = c.execute(f'select sura,aya,translation from "{t}" order by cast(sura as int),cast(aya as int)').fetchall()
            versions[l] = json.loads((src / 'quranenc' / f'{nom}.json').read_text())['version']
        c = sqlite3.connect(f'file:{src / "quran.db"}?mode=ro', uri=True)
        lots['en'] = c.execute(f"select surahNo,ayahNo,{e['anglais']} from QuranTafseer order by surahNo,ayahNo").fetchall()
    attendus = [(s + 1, a) for s, n in enumerate(VERSETS) for a in range(1, n + 1)]
    vides = {}
    for l, r in lots.items():
        assert [(int(s), int(a)) for s, a, _ in r] == attendus, f'{cle} {l} : versets manquants ou en désordre'
        seg = [[f'{int(s)}:{int(a)}', 'v', *paragraphes(t, notes)] for s, a, t in r]
        vides[l] = [s[0] for s in seg if len(s) < 3]
        langues[l] = seg
    n, toc = 0, []
    for s, v in enumerate(VERSETS):
        toc.append([NOMS[s][0], n]); n += v
    return langues, toc, [], {'trous': [], 'coupes': coupes, 'vides': {l: v for l, v in vides.items() if v}, 'notes_retirees': notes['retirees'], 'notes_mal_fermees': notes['mal_fermees'], 'versions': versions, 'recoupe': None}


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


def main():
    src, choix = pathlib.Path(sys.argv[1]), sys.argv[2:]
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
    langues, toc, sous, ctl = (hadiths if 'recueil' in e else tafsir)(cle, e, src)
    h = ecrire(cle, langues, toc, sous)
    fichiers = [src / 'hadith.db'] if 'recueil' in e else [src / 'quran.db'] if 'table' in e else [src / 'quran.db', *sorted((src / 'quranenc').glob('*.zip'))]
    ref = langues['ar']
    return {'empreinte': h, 'originaux': {x.name: empreinte(x) for x in fichiers}, 'segments': len(ref), 'unites': sum(s[1] in 'hv' for s in ref), 'sections': len(toc), 'chapitres': len(sous),
            'caracteres': {l: sum(len(x) for s in seg for x in s[2:] if isinstance(x, str)) for l, seg in langues.items()}, 'controle': ctl}


if __name__ == '__main__':
    main()
