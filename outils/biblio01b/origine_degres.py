"""D'où viennent les degrés ? Recensement complet : la base du fournisseur face aux éditions qu'il dit avoir lues.
Usage : python3 -I outils/biblio01b/origine_degres.py <dossier>        (sans réseau une fois les fichiers reçus ; environ une minute)
  q-<recueil>.parquet  huggingface.co/datasets/quranlab/hadith, <recueil>-ar/train-00000-of-00001.parquet   (la base que l'app a importée)
  info.json            github.com/fawazahmed0/hadith-api, branche 1                                          (d'où elle vient)
  rash.parquet         huggingface.co/datasets/MohamedRashad/Al-Maktabah-Al-Shamilah, livres « سنن … »       (copie de Shamela, avec [حكم الألباني])
  livres6.parquet      huggingface.co/datasets/MoMonir/shamela_books_text_full, catégorie 6                  (copie de Shamela, avec les notes de l'éditeur)
  pages/               pages lues sur shamela.ws, pour confirmer que l'étiquette y est encore
Aucun texte d'édition n'est recopié dans le dépôt : seulement le numéro, l'étiquette et le verdict (60 lettres au plus)."""
import collections, csv, html, json, pathlib, re, sys
import pandas as pd
D = pathlib.Path(sys.argv[1]); ICI = pathlib.Path(__file__).resolve().parents[2] / 'docs/science/biblio-01b/donnees'
SIG = re.compile('[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed\u200b-\u200f\u202a-\u202e]'); CH = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')
sans = lambda s: SIG.sub('', s or ''); nu = lambda s: re.sub(' +', ' ', re.sub('[^\u0621-\u064a ]', ' ', sans(s).translate(str.maketrans('أإآٱىة', 'اااايه')))).strip()
EDITEURS = {'abudawud': ('Muhammad Muhyi Al-Din Abdul Hamid', 'سنن أبي داود', 1726), 'tirmidhi': ('Ahmad Muhammad Shakir', 'سنن الترمذي ت شاكر', 1435), 'nasai': ('Abu Ghuddah', 'سنن النسائي', 829), 'ibnmajah': ('Muhammad Fouad Abd al-Baqi', 'سنن ابن ماجه', 1198)}
def famille(g): return 'faible' if re.search("da.?if|munkar|shadh|mawdu|batil|maalul", g, re.I) else 'accepté' if re.search('sahih|hasan', g, re.I) else 'autre'
MOTS = [('ضعيف جدا', 'Very Daif'), ('حسن صحيح', 'Hasan Sahih'), ('صحيح لغيره', 'Sahih Lighairihi'), ('حسن لغيره', 'Hasan Lighairihi'), ('صحيح الاسناد', 'Sahih Isnaad'), ('ضعيف الاسناد', 'Daif Isnaad'), ('حسن الاسناد', 'Hasan Isnaad'), ('صحيح مقطوع', 'Sahih Maqtu'), ('صحيح موقوف', 'Sahih Muquf'), ('موضوع', 'Mawdu'), ('منكر', 'Munkar'), ('شاذ', 'Shadh'), ('ضعيف', 'Daif'), ('صحيح', 'Sahih'), ('حسن', 'Hasan')]
anglais = lambda v: next((e for a, e in MOTS if nu(v).startswith(a)), '')


def base(b):
    q = pd.read_parquet(D / f'q-{b}.parquet')
    return {str(n): (t, {x['grader']: x['grade'] for x in (g if g is not None else [])}) for n, t, g in zip(q.hadith_number, q.text, q.grades)}


def par_numero(textes):
    r = collections.defaultdict(list)
    for t in textes:
        for m in re.finditer(r'(?:^|\n|\s)(\d{1,4}) ?(?:م )?- ', sans(t)[:60]): r[m[1]].append(t); break
    return r


def meme(a, b, mini=.6): x, y = set(nu(a).split()), set(nu(b).split()); return bool(x) and len(x & y) / len(x) >= mini


def editeurs(rash, B):
    lignes, bilan = [], []
    for b, (nom, livre, ident) in EDITEURS.items():
        T = par_numero(rash[rash.Book_name == livre].text); c = collections.Counter(); ex = collections.defaultdict(list)
        for n, (t, g) in B[b].items():
            if nom not in g: continue
            c['degres sous ce nom'] += 1; e = [x for x in T.get(n, []) if 'لباني' in x and meme(t, x.split('__________')[0])]
            if not e: c['page non retrouvée par programme'] += 1; continue
            v = re.split(r'\[\s*حكم الألباني\s*\]\s*:?', sans(e[0]))[-1].strip(' :\n').split('\n')[0][:60]; an = anglais(v); alb = g.get('Al-Albani', '')
            c['étiquette « حكم الألباني » à cet endroit'] += 1; c['verdict lu'] += bool(an)
            if not an: ex['verdict non traduit'].append([n, v, g[nom]]); continue
            egal, div = an == g[nom], bool(alb) and alb != g[nom]; c['verdict = nom affiché'] += egal; c['même famille que le nom affiché'] += famille(an) == famille(g[nom])
            if div: c['cas où la base distingue ce nom d’al-Albani'] += 1; c['  … la page donne la valeur mise sous ce nom, étiquetée al-Albani'] += egal; c['  … la page donne l’autre valeur'] += an == alb; ex['divergents'].append([n, v, g[nom], alb])
            lignes.append({'recueil': b, 'nom_affiche': nom, 'numero': n, 'etiquette_imprimee': 'حكم الألباني', 'verdict_traduit': an, 'valeur_sous_le_nom_affiche': g[nom], 'valeur_al_Albani_de_la_base': alb, 'egal_au_nom_affiche': egal, 'base_distingue_les_deux': div})
        bilan.append({'recueil': b, 'nom_affiche': nom, 'livre_shamela': ident, **c, 'etiquettes_dans_le_livre': int(sum('لباني' in x for x in rash[rash.Book_name == livre].text))}); print(json.dumps(bilan[-1], ensure_ascii=False)); print({k: v[:5] for k, v in ex.items()})
    return lignes, bilan


PROPRE = [(r'حسن (?:\S+ )?صحيح', 'Hasan Sahih'), ('حسن', 'Hasan'), ('صحيح', 'Sahih')]
def parole_tirmidhi(t):
    """Le jugement que porte at-Tirmidhi lui-même, dans le texte de son livre."""
    m = re.search(r'(?:حديث|اسناد)(?: \S+){0,5}? ((?:حسن|صحيح)(?: \S+){0,2})', nu(t)); return next((e for r, e in PROPRE if m and re.match(r, m[1])), '')


def bashar(L6, B):
    """« Bashar Awad Maarouf » : la base recopie-t-elle sa note, ou la phrase d'at-Tirmidhi ?"""
    x = L6[L6.book_id == '7895']; T = par_numero(x.text); notes = collections.defaultdict(str)
    c = collections.Counter(); lignes = []
    for n, (t, g) in B['tirmidhi'].items():
        v = g.get('Bashar Awad Maarouf')
        if not v: continue
        p = parole_tirmidhi(t); c['degres sous ce nom'] += 1; c['parole d’at-Tirmidhi lisible'] += bool(p); c['égal à la parole d’at-Tirmidhi'] += p == v; c['égal à al-Albani'] += v == g.get('Al-Albani'); c['valeur ' + v] += 1; c['égal, valeur ' + v] += p == v
        lignes.append({'numero': n, 'valeur_sous_le_nom_affiche': v, 'parole_d_at_Tirmidhi': p, 'egal': p == v, 'al_Albani': g.get('Al-Albani', '')})
    # Témoin : quand at-Tirmidhi parle et que ce nom est vide
    vide = [(n, parole_tirmidhi(t), g) for n, (t, g) in B['tirmidhi'].items() if 'Bashar Awad Maarouf' not in g]; c['sans valeur sous ce nom'] = len(vide); c['  … dont at-Tirmidhi se prononce'] = sum(bool(p) for _, p, _ in vide)
    print(json.dumps(c, ensure_ascii=False)); return lignes, dict(c)


def arnaut(L6, B):
    """Shuaib al-Arnaut : la note de son édition porte-t-elle le verdict de la base ?"""
    out = []
    for b, livre in (('abudawud', '117359'), ('ibnmajah', '98138')):
        x = L6[L6.book_id == livre]; pages = [(sans(a) or '', sans(n) if n != 'None' else '') for a, n in zip(x.text, x.foot_note)]; idx = collections.defaultdict(list)
        for i, (a, _) in enumerate(pages):
            for m in re.finditer(r'(?:^|\s)(\d{1,4}) ?- (?=\S)', a): idx[m[1]].append(i)
        c = collections.Counter(); ex = []
        for n, (t, g) in B[b].items():
            v = g.get('Shuaib Al Arnaut')
            if not v: continue
            c['degres sous ce nom'] += 1; P = [i for i in idx.get(n, []) if meme(' '.join(nu(t).split()[:25]), pages[i][0] + (pages[i + 1][0] if i + 1 < len(pages) else ''), .8)]
            if not P: c['page non retrouvée'] += 1; continue
            note = ' '.join(nu(pages[j][1]) for j in range(P[0], min(P[0] + 3, len(pages)))); c['page retrouvée'] += 1
            cible = {'Sahih': r'(?:حديث |اسناده |اثر |^|\d )صحيح|صحيح', 'Daif': 'ضعيف', 'Hasan': 'حسن', 'Sahih Lighairihi': 'صحيح لغيره', 'Hasan Lighairihi': 'حسن لغيره', 'Very Daif': 'ضعيف جدا', 'Hasan Sahih': 'صحيح|حسن', 'Mawdu': 'موضوع|كذب', 'Sanad Daif': 'ضعيف', 'Munkar': 'منكر'}.get(v)
            if cible is None: c['valeur rare, non comparée'] += 1; continue
            ok = bool(re.search(cible, note)); c['verdict présent dans la note'] += ok
            if v != g.get('Al-Albani') and famille(v) != famille(g.get('Al-Albani', '')): c['contredit al-Albani'] += 1; c['  … et la note porte bien ce verdict'] += ok
            if v in ('Sahih Lighairihi', 'Hasan Lighairihi', 'Very Daif'): c['formule rare'] += 1; c['  … formule rare retrouvée dans la note'] += ok
            if not ok: ex.append((n, v, note[:90]))
        out.append({'recueil': b, 'livre_shamela': livre, **c}); print(json.dumps(out[-1], ensure_ascii=False), ex[:2])
    return out


def en_ligne():
    """L'étiquette est-elle encore sur le site, aujourd'hui ? Pages lues le 31/12/2026."""
    c = collections.defaultdict(collections.Counter)
    for f in (D / 'pages').glob('*.html'):
        l = f.stem.split('-')[0]
        s = f.read_text(encoding='utf8', errors='replace'); m = re.search(r'<div class="nass[^>]*>(.*?)(?=تحميل الصفحة التالية|<script)', s, re.S)
        if not m: continue
        t = sans(html.unescape(re.sub('<[^>]+>', ' ', m[1]))); c[l]['pages lues'] += 1; c[l]['dont « حكم الألباني »'] += 'حكم الألباني' in t
    print(dict(c)); return {k: dict(v) for k, v in c.items()}


def dependances(B):
    """Qui répète qui ? Accord mot pour mot et de sens entre chaque paire de noms."""
    R = []
    for b, H in B.items():
        N = sorted({k for _, g in H.values() for k in g})
        for i, x in enumerate(N):
            for y in N[i + 1:]:
                q = [(g[x], g[y]) for _, g in H.values() if x in g and y in g]; rares = [(p, r) for p, r in q if p not in ('Sahih', 'Daif', 'Hasan') or r not in ('Sahih', 'Daif', 'Hasan')]
                R.append({'recueil': b, 'nom_1': x, 'nom_2': y, 'compares': len(q), 'mot_pour_mot_%': round(100 * sum(p == r for p, r in q) / len(q), 1), 'mot_pour_mot_sur_formules_rares_%': round(100 * sum(p == r for p, r in rares) / max(1, len(rares)), 1), 'meme_famille_%': round(100 * sum(famille(p) == famille(r) for p, r in q) / len(q), 1), 'desaccords_de_famille': sum(famille(p) != famille(r) for p, r in q)})
    return R


def ecrire(nom, L):
    with open(ICI / nom, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(dict.fromkeys(k for l in L for k in l))); w.writeheader(); w.writerows(L)


def main():
    ICI.mkdir(parents=True, exist_ok=True); B = {b: base(b) for b in EDITEURS}; info = json.loads((D / 'info.json').read_text()); rash, L6 = pd.read_parquet(D / 'rash.parquet'), pd.read_parquet(D / 'livres6.parquet')
    ident = {b: sum(B[b][n][1] == {g['name']: g['grade'] for g in h['grades']} for h in info[b]['hadiths'] if (n := str(h['hadithnumber'])) in B[b]) for b in B}; print('quranlab = hadith-api', ident, {b: len(B[b]) for b in B})
    l1, e = editeurs(rash, B); l2, ba = bashar(L6, B); ar = arnaut(L6, B); ecrire('origine-editeurs.csv', l1); ecrire('origine-bashar.csv', l2); dep = dependances(B); ecrire('dependances-entre-noms.csv', dep)
    (ICI / 'origine-des-degres.json').write_text(json.dumps({'base_identique_au_fournisseur': {b: f'{ident[b]} / {len(B[b])}' for b in B}, 'editeurs': e, 'bashar': ba, 'arnaut': ar, 'etiquette_en_ligne_le_31_12_2026': en_ligne()}, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__': main()
