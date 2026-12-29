"""Écrit un classeur de relecture par langue, à donner à une personne qui la parle :
  python3 outils/langues/classeurs.py <dossier de sortie> [--captures <dossier>] [langue…]
Les textes sont pris dans les fichiers du projet ; rien n'y est modifié. Chaque ligne porte la clé du texte, pour reporter une correction.
Ce dépôt est public : ne jamais y ranger un classeur rempli, il peut nommer la personne qui a relu.
Demande openpyxl et Pillow. Les captures se nomment <langue>-<nn>-<écran>.png."""
import copy, datetime, io, json, pathlib, re, sys, unicodedata
from openpyxl import Workbook
from openpyxl.drawing.image import Image as Dessin
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as col
from openpyxl.worksheet.datavalidation import DataValidation

R = pathlib.Path(__file__).resolve().parents[2]
lire = lambda f: json.loads((R / f).read_text('utf8')) if (R / f).exists() else None
VERT, PALE, SAUGE, OR, GRIS = '2F665B', 'F6F6F3', 'DDE3DF', 'F7ECCB', '7A8481'
AVIS = ['Juste · OK', 'À corriger · Fix']

# ——— où se trouve chaque texte : écran en français et en anglais
ECRANS = [
    ('Accueil · Home', 'new subT wAr desc verify sugLabel dom status ph hint ouvrirMenu effacer envoyer minis caps sec1 sec2 sec3 sugs'),
    ('Choix de la langue · Language menu', 'langL langChercher langRien langRetiree langues etats avisEtat pasTraduit'),
    ('Menu et rubriques · Menu and topics', 'menu taille confort cats catIntros catDetailDesc askCatBtn clickDetail mTitle mDesc'),
    ('Fiche d’une source · Source sheet', 'dPresentation dMethod dChain dProof dSearch dAskAI dAsk translating sensNote chaineAbregee'),
    ('35 hadiths', 'hadithsTitle hadithsSub hadithsIntro'),
    ('Réponse de Nour · Nour’s answer', 'aiName badge copy copied share continue continuer exc tok prete lireVerset repGardee repReposer repTraduire repOriginal repTraduite livre'),
    ('PDF', 'pdfDl pdfPrep pdfPret pdfPanne exported expQuestion expAnswer expFooter expVerify'),
    ('Compte · Account', 'compte'), ('Recherches et dossiers · Searches and folders', 'biblio'),
    ('Lecteur du Coran · Qur’an reader', 'coran coranPanne'), ('Qibla et horaires · Qibla and prayer times', 'priere boussole'), ('Villes · Cities', 'villes'),
    ('Messages d’erreur · Error messages', 'serveur etapes retour fermer attente panne encore ritesPanne'), ('Hajj et Omra · Hajj and Umrah', 'rites')]
ECRAN = {k: (i, e) for i, (e, l) in enumerate(ECRANS) for k in l.split()}
FICHE = ['présentation · introduction', 'méthode · method', 'titre de l’exemple · example title', 'sens ou commentaire · meaning or comment', 'référence · reference', 'à y chercher · what to look for', 'chaîne · chain']
ETAPE = {'t': 'titre · title', 'ou': 'lieu · place', 'q': 'moment · time', 'g': 'geste · action', 'd': 'parole · words', 'n': 'à savoir · note'}
# ——— ce qui change le sens religieux : à relire par une personne formée en sciences islamiques
REGLE = re.compile(r"\b(obligat|oblig[ée]|recommand|permis|interdi|illicite|licite|invalid|annule|expiat|sacrifi|rach[eè]t|doit\b|doivent|dois\b|il faut|jamais|suffit|dispens|compens|pas besoin|valable|manqu)", re.I)
CROIRE = re.compile(r"\b(unicité|attributs?|sans associé|divinité|Seigneur|shirk|décret|Lui associer|l'adorent|adoration)\b", re.I)
SAVANTS = re.compile(r"\b(les savants|avis|diverg|consensus|faibles?|authentiques?)\b", re.I)


def feuilles(o, p=()):
    for k, v in (o.items() if isinstance(o, dict) else enumerate(o)):
        if isinstance(v, (dict, list)): yield from feuilles(v, p + (k,))
        elif isinstance(v, str) and v.strip(): yield p + (k,), v


def au(o, p):
    for k in p:
        try: o = o[k]
        except (KeyError, IndexError, TypeError): return None
    return o if isinstance(o, str) and o.strip() else None


class Langue:
    """Tous les textes d'une langue, dans l'ordre des écrans : onglet, endroit, français, anglais, arabe d'origine, traduction, nuance, clé."""
    def __init__(s, c):
        s.c, s.lignes, s.complete = c, [], (R / f'contenus/{c}.json').exists()
        fr, en, ici = [{**(lire(f'langues/{x}.json') or {})} for x in ('fr', 'en', c)]
        for p, v in sorted(feuilles(fr), key=lambda x: ECRAN[x[0][0]][0]):
            s.poser('Application', ECRAN[p[0]][1], p, v, en, ici, f'langues/{c}.json', nuance='degré ou savants' if p[0] in ('catIntros', 'hadithsIntro', 'sensNote', 'chaineAbregee', 'desc') and len(v) > 25 else '')
        if not s.complete: return
        commun, sources = lire('contenus/commun.json'), lire('assets/rites/sources.json')
        fr, en, ici = [lire(f'contenus/{x}.json') for x in ('fr', 'en', c)]
        noms = {k: k for k in ici.get('noms', {})}
        for partie, titre in (('degres', 'Degrés d’authenticité · Grades'), ('mots', 'Mots communs · Common words'), ('livres', 'Recueils · Collections'), ('rubriques', 'Rubriques · Sections'), ('siecles', 'Siècles · Centuries')):
            for p, v in feuilles(fr[partie], (partie,)): s.poser('Contenus', titre, p, v, en, ici, f'contenus/{c}.json', nuance='degré ou savants' if partie == 'degres' else '')
        for i, h in enumerate(fr['hadiths']):
            for k, v in enumerate(h): s.poser('Contenus', f'35 hadiths › n° {i + 1} · {["titre · title", "sens · meaning"][k]}', ('hadiths', i, k), v, en, ici, f'contenus/{c}.json', ar=commun['hadiths'][i]['ar'] if k else '', nuance='sens d’un hadith' if k else '')
        for cle, t in fr['sujets'].items():
            for p, v in feuilles(t, ('sujets', cle)):
                h = p[2] == 'hadith'
                s.poser('Contenus', f'Thème · Topic › {t["titre"].split(" — ")[0]}', p, v, en, ici, f'contenus/{c}.json', ar=commun['sujets'][cle].get('ar', '') if h else '', nuance='sens d’un hadith' if h else 'règle ou avis' if REGLE.search(v) else 'croyance' if CROIRE.search(v) else '')
        for p, v in feuilles(fr['sources'], ('sources',)):
            s.poser('Contenus', f'Source › {p[1].split("/", 1)[1]}', p, v, en, ici, f'contenus/{c}.json')
        for k in noms: s.poser('Contenus', 'Noms propres · Proper names', ('noms', k), k, en, ici, f'contenus/{c}.json')
        fr, en, ici = [lire(f'assets/rites/{x}.json') for x in ('fr', 'en', c)]
        plan = lire('assets/rites/plan.json')
        for g in ('omra', 'hajj'):
            G = fr['guides'][g]; n = len(G['etapes'])
            for p, v in feuilles(G, ('guides', g)):
                e = p[2] == 'etapes'; ou = f'{ {"omra": "Omra", "hajj": "Hajj"}[g]} {p[3] + 1}/{n} · {ETAPE.get(p[4], p[4])}' if e else f'{ {"omra": "Omra", "hajj": "Hajj"}[g]} · {p[2]}'
                s.poser('Hajj et Omra', ou, p, v, en, ici, f'assets/rites/{c}.json', nuance='règle ou avis' if e and (REGLE.search(v) or SAVANTS.search(v) or plan[g][p[3]].get('evite')) else '')
        for k, d in fr['paroles'].items():
            for i, v in enumerate(d): s.poser('Hajj et Omra', f'Paroles à dire · Words to say › {["prononciation · pronunciation", "sens · meaning"][i]}', ('paroles', k, i), v, en, ici, f'assets/rites/{c}.json', ar=sources['paroles'].get(k, ''), nuance='sens d’une invocation' if i else '')
        for k, v in fr['sens'].items():
            h = sources['hadiths'].get(k, {}); s.poser('Hajj et Omra', f'Preuve · Evidence › {fr["livres"].get(h.get("r"), h.get("r", ""))} {h.get("n", "")}', ('sens', k), v, en, ici, f'assets/rites/{c}.json', ar=h.get('ar', ''), nuance='sens d’un hadith')
        for partie, titre in (('ui', 'Commandes et mentions · Buttons and notes'), ('compteurs', 'Compteurs · Counters'), ('lieux', 'Lieux · Places'), ('livres', 'Recueils · Collections'), ('juges', 'Savants du hadith · Hadith scholars')):
            for p, v in feuilles(fr[partie], (partie,)): s.poser('Hajj et Omra', titre, p, v, en, ici, f'assets/rites/{c}.json', nuance='degré ou savants' if partie == 'ui' and p[1] in ('avis', 'pratique', 'sahih', 'hasan', 'selon', 'methode', 'traduit') else '')
        fr, en, ici = [lire(f'contenus/fiches/{x}.json') for x in ('fr', 'en', c)]
        for k, t in fr.items():
            F = commun['fiches'][k]
            for i, v in enumerate(t):
                if v.strip(): s.poser('Fiches', f'{k} › {FICHE[i]}', (k, i), v, en, ici, f'contenus/fiches/{c}.json', ar=F.get('ar', '') if i == 3 and not F.get('v') else '', nuance='sens d’un hadith' if i == 3 else 'croyance' if CROIRE.search(v) and i < 2 else '')
        S, ici = lire('assets/coran/index.json')['sourates'], lire(f'contenus/sourates/{c}.json')
        if ici:
            for i, x in enumerate(S):
                for k, (f, e) in enumerate(((x['n'][1], x['n'][1]), (x['n'][2], x['n'][3]))):
                    s.lignes.append(dict(o='Sourates', ou=f'{i + 1} · {["nom · name", "sens · meaning"][k]}', fr=f, en=e, ar=x['n'][0], t=ici[i][k], nu='', cle=f'contenus/sourates/{c}.json › {i}.{k}'))

    def poser(s, onglet, ou, p, v, en, ici, fichier, ar='', nuance=''):
        t = v if s.c == 'fr' else au(ici, p)
        if not t and s.complete: return  # rien à traduire : l'arabe d'origine suffit, ou la prononciation est inutile dans cette écriture
        s.lignes.append(dict(o=onglet, ou=ou, fr=v, en=au(en, p) or '', ar=ar, t=t or '', nu=nuance, cle=fichier.split('/', 1)[0] + '/' + fichier.split('/', 1)[1] + ' › ' + '.'.join(map(str, p))))


MODE = [
    ('Pourquoi', 'Ces textes ont été traduits avec l’aide d’une IA. Ils attendent la relecture d’une personne qui parle la langue.', 'Why', 'These texts were translated with the help of AI. They are waiting for someone who speaks the language.'),
    ('1. Écrans', 'Regarde d’abord les pages de l’app : tu verras où vont les textes.', '1. Screens', 'Look at the app’s pages first, to see where the texts go.'),
    ('2. Glossaire', 'Vérifie ces mots en premier : ils reviennent partout.', '2. Glossary', 'Check these words first: they come back everywhere.'),
    ('3. Nuances', 'Réservé à une personne formée en sciences islamiques : obligatoire, recommandé, permis, interdit, sens des hadiths.', '3. Nuances', 'For someone trained in Islamic sciences: obligatory, recommended, permitted, forbidden, meaning of hadiths.'),
    ('4. Autres onglets', 'Lis chaque ligne. Dans les colonnes jaunes, choisis « Juste » ou « À corriger », puis écris le texte que tu proposes.', '4. Other tabs', 'Read each row. In the yellow columns, choose “OK” or “Fix”, then write your wording.'),
    ('À garder tel quel', 'Les signes {n}, <strong>, ﷺ, le texte arabe, les nombres et les références. La dernière colonne sert au projet : ne la change pas.', 'Leave as is', 'Signs such as {n}, <strong>, ﷺ, the Arabic text, numbers and references. The last column is for the project: please do not edit it.')]
VUES = {'accueil': 'Accueil · Home', 'langue': 'Choix de la langue · Language', 'menu': 'Menu', 'theme': 'Une rubrique · A topic', 'hadiths': '35 hadiths', 'source': 'Fiche d’une source · Source sheet', 'compte': 'Créer un compte · Sign up', 'qibla': 'Qibla et horaires · Prayer times', 'omra': 'Une étape de la Omra · An Umrah step', 'coran': 'Lecteur du Coran · Qur’an reader'}
ONGLETS = ['Application', 'Contenus', 'Hajj et Omra', 'Fiches', 'Sourates']
trait = Side(style='thin', color='D5DBD7')
BORD, HAUT = Border(bottom=trait), Alignment(vertical='top', wrap_text=True)
police = lambda **k: Font(**{'name': 'Arial', 'size': 11, 'color': '1F2A2A', **k})
fond = lambda c: PatternFill('solid', fgColor=c)
RTL = ('ar', 'ur', 'fa')


def feuille(w, nom, colonnes, saisie=()):
    f = w.create_sheet(nom); f.sheet_view.showGridLines = False; f.freeze_panes = 'A2'; f.row_dimensions[1].height = 34
    for i, (titre, large) in enumerate(colonnes, 1):
        c = f.cell(1, i, titre); c.font = police(bold=True, color='FFFFFF' if i not in saisie else '1F2A2A'); c.fill = fond(VERT if i not in saisie else OR); c.alignment = Alignment(vertical='center', wrap_text=True); f.column_dimensions[col(i)].width = large
    return f


def cellule(f, l, c, v, droite=False, **k):
    x = f.cell(l, c); x.value = v if v != '' else None
    if isinstance(v, str) and v[:1] in '=+-@': x.data_type = 's'  # un texte reste un texte, jamais une formule
    x.font = police(**k); x.border = BORD; x.alignment = Alignment(vertical='top', wrap_text=True, horizontal='right', readingOrder=2) if droite else HAUT
    return x


def avis(f, lettre, fin, choix=AVIS):
    d = DataValidation(type='list', formula1='"' + ','.join(choix) + '"', allow_blank=True, showErrorMessage=False); f.add_data_validation(d); d.add(f'{lettre}2:{lettre}{fin}')


def classeur(c, sortie, captures, douteux):
    F, fr, l = lire('langues/fr.json'), c == 'fr', Langue(c)
    nom, propre = F['langues'][c], (lire(f'langues/{c}.json') or {}).get('langues', {}).get(c, '')
    w = Workbook(); a = w.active; a.title = 'Lire d’abord'; a.sheet_view.showGridLines = False
    # ——— les textes
    droite, titre = c in RTL, f'{nom[0].upper()}{nom[1:]} · à relire'
    base = [('N°', 6), ('Où · Where', 30)] + ([] if fr else [('Français', 44)]) + ([] if c == 'en' else [('English', 44)]) + [('Arabe d’origine · Arabic source', 40), (titre, 52)]
    n = len(base); entree = [('Avis · Verdict', 16), ('Texte proposé · Your wording', 46), ('Remarque · Comment', 30)]; suite = [('Mots à confirmer · Words to confirm', 26)] if c in douteux else []
    cols = base + entree + suite + [('Clé · Key', 34)]; saisie = (n + 1, n + 2, n + 3)
    nuances, rang = [x for x in l.lignes if x['nu']], {}
    def remplir(f, r, x, num, lie=None):
        v = [num, x['ou']] + ([] if fr else [x['fr']]) + ([] if c == 'en' else [x['en']]) + [x['ar'], x['t']]
        for i, y in enumerate(v, 1):
            z = cellule(f, r, i, y, droite=(i == n and droite and x['t'] != '') or (i == n - 1 and bool(y)), **({'size': 10, 'color': GRIS} if i <= 2 else {'bold': True} if i == n and not lie else {'color': GRIS} if lie else {}))
        for i in saisie: cellule(f, r, i, '').fill = fond('FFFFFF' if lie else 'FFFBEA')
        if lie: cellule(f, r, n + 1, f'→ Nuances, n° {lie}', color=GRIS, italic=True, size=10)
        if suite: cellule(f, r, n + 4, ', '.join(m for m in douteux[c] if re.search(rf"(?<!\w){re.escape(m)}\w{{0,2}}(?!\w)", x['t'], re.I)) if x['t'] and x['t'] != x['fr'] else ('' if x['t'] else 'à traduire · to translate'), size=10, color=GRIS)
        cellule(f, r, len(cols), x['cle'], size=8, color='9AA39F')
    compte = []
    if nuances:
        f = feuille(w, 'Nuances', cols[:2] + [('Genre · Type', 20)] + cols[2:], tuple(i + 1 for i in saisie))
        for i, x in enumerate(nuances, 1):
            rang[id(x)] = i; r = i + 1; remplir(f, r, x, i)
            # le genre de nuance prend la troisième colonne : on décale le reste
            vals = [(f.cell(r, k).value, copy.copy(f.cell(r, k)._style)) for k in range(1, len(cols) + 1)]
            for k in range(len(cols), 2, -1): f.cell(r, k + 1).value = vals[k - 1][0]; f.cell(r, k + 1)._style = vals[k - 1][1]; f.cell(r, k + 1).data_type = 's' if isinstance(vals[k - 1][0], str) else f.cell(r, k + 1).data_type
            cellule(f, r, 3, x['nu'], size=10, color=VERT)
        fin = len(nuances) + 1; avis(f, col(n + 2), fin); f.auto_filter.ref = f'A1:{col(len(cols) + 1)}{fin}'; compte.append(('Nuances', len(nuances), col(n + 2), fin))
    for o in ONGLETS:
        L = [x for x in l.lignes if x['o'] == o]
        if not L: continue
        f = feuille(w, o, cols, saisie)
        for i, x in enumerate(L, 1): remplir(f, i + 1, x, i, rang.get(id(x)))
        fin = len(L) + 1; avis(f, col(n + 1), fin); f.auto_filter.ref = f'A1:{col(len(cols))}{fin}'; compte.append((o, sum(not x['nu'] for x in L), col(n + 1), fin))
    # ——— le glossaire
    G = lire('langues/glossaire.json'); f = feuille(w, 'Glossaire', [('N°', 6)] + ([] if fr else [('Français', 26)]) + ([] if c == 'en' else [('English', 26)]) + ([] if c == 'ar' else [('العربية', 26)]) + [(titre, 40)] + entree, tuple(range(6 - (fr or c in ('en', 'ar')), 9 - (fr or c in ('en', 'ar')))))
    m = 5 - (fr or c in ('en', 'ar'))
    for i, g in enumerate(G.values(), 1):
        v = [i] + ([] if fr else [g['fr']]) + ([] if c == 'en' else [g['en']]) + ([] if c == 'ar' else [g['ar']]) + [g.get(c, '')]
        for k, y in enumerate(v, 1): cellule(f, i + 1, k, y, droite=(k == m and droite) or (k == m - 1 and c != 'ar'), **({'bold': True} if k == m else {'color': GRIS, 'size': 10} if k == 1 else {}))
        for k in range(m + 1, m + 4): cellule(f, i + 1, k, '').fill = fond('FFFBEA')
    avis(f, col(m + 1), len(G) + 1); compte.insert(0, ('Glossaire', len(G), col(m + 1), len(G) + 1))
    # ——— les citations à trancher, seulement dans le classeur français
    if fr:
        md, L, ou = (R / 'docs/langues/verification-citations.md').read_text('utf8').split('\n'), [], ''
        for x in md:
            if x.startswith('## '): ou = x[3:]
            elif x.startswith('| ') and not re.match(r'\| (---|N°|Thème|Fiche)', x): y = [z.strip() for z in x.strip('| ').split(' | ')]; L.append((f'{ou} › {"n° " if y[0].isdigit() else ""}{y[0]}', y[1], y[2]))
        f = feuille(w, 'Citations', [('N°', 6), ('Où · Where', 30), ('Affiché aujourd’hui · Shown today', 56), ('Ce que disent les recueils · What the collections say', 60), ('Décision · Decision', 18), ('Texte ou référence retenus · Final text or reference', 46), ('Remarque · Comment', 30)], (5, 6, 7))
        for i, y in enumerate(L, 1):
            for k, v in enumerate((i, *y), 1): cellule(f, i + 1, k, v, **({'color': GRIS, 'size': 10} if k < 3 else {}))
            for k in (5, 6, 7): cellule(f, i + 1, k, '').fill = fond('FFFBEA')
        avis(f, 'E', len(L) + 1, ['Garder · Keep', 'Corriger · Fix']); compte.insert(0, ('Citations', len(L), 'E', len(L) + 1))
    # ——— les écrans
    vues = sorted(captures.glob(f'{c}-*.png')) if captures else []
    if vues:
        from PIL import Image
        f = w.create_sheet('Écrans'); f.sheet_view.showGridLines = False
        for i in range(5): f.column_dimensions[col(2 * i + 1)].width = 43; f.column_dimensions[col(2 * i + 2)].width = 3
        for i, v in enumerate(vues):
            b = io.BytesIO(); im = Image.open(v).convert('RGB'); im.resize((600, round(im.height * 600 / im.width)), Image.LANCZOS).save(b, 'JPEG', quality=74, optimize=True); b.seek(0)
            l0, k = 1 + (i // 5) * 34, 2 * (i % 5) + 1; t = f.cell(l0, k, VUES.get(v.stem.split('-')[-1], '')); t.font = police(bold=True, color=VERT)
            d = Dessin(b); d.width, d.height = 300, round(300 * im.height / im.width); f.add_image(d, f'{col(k)}{l0 + 1}')
    # ——— la première page
    for i, x in enumerate((20, 62, 4, 20, 62), 1): a.column_dimensions[col(i)].width = x
    def ligne(r, v, **k):
        for i, y in v.items(): z = a.cell(r, i, y); z.font = police(**k); z.alignment = HAUT
    ligne(1, {1: f'Nour Islamia · {"relecture du français" if fr else "relecture en " + nom}'}, bold=True, size=16, color=VERT); a.cell(1, 1).alignment = Alignment(vertical='center'); a.row_dimensions[1].height = 34
    ligne(2, {1: propre if propre and propre != nom else ''}, size=13); a.cell(2, 1).alignment = Alignment(vertical='center', horizontal='left')
    r = 4
    for t, x, u, y in MODE:
        if t.startswith('1.') and not vues: continue
        if fr and t == 'Pourquoi': x, y = 'Le français est le texte de départ : toutes les langues en viennent. L’onglet « Citations » attend une personne compétente en hadith.', 'French is the source text: every language comes from it. The “Citations” tab needs someone competent in hadith.'
        ligne(r, {2: x, 5: y}); ligne(r, {1: t, 4: u}, bold=True, color=VERT); r += 1
    if c in douteux: ligne(r, {2: 'C’est une ébauche. Les mots de la colonne « Mots à confirmer » n’ont pas été retrouvés dans les textes publiés que nous avons consultés. Les lignes vides restent à traduire.', 5: 'This is a draft. The words in the “Words to confirm” column were not found in the published texts we checked. Empty rows are still to be translated.'}); ligne(r, {1: 'Attention', 4: 'Please note'}, bold=True, color='9A5B00'); r += 1
    r += 1; ligne(r, {1: 'Exemple · Example'}, bold=True, color=VERT); r += 1
    ex = [('Où · Where', 'Omra 5/8 · à savoir · note'), ('Français', '… embrasser la Pierre n’est pas une obligation.'), ('Avis · Verdict', AVIS[1]), ('Texte proposé', '… embrasser la Pierre n’est pas obligatoire.'), ('Remarque', 'Dit plus simplement. Exemple inventé pour montrer comment remplir.')]
    for t, x in ex:
        cellule(a, r, 1, t, size=10, color=GRIS); z = cellule(a, r, 2, x, size=10)
        if t in ('Avis · Verdict', 'Texte proposé', 'Remarque'): z.fill = fond('FFFBEA')
        r += 1
    r += 1; ligne(r, {1: 'Qui relit · Reviewer'}, bold=True, color=VERT); ligne(r, {2: 'Pas de nom : le projet est public, seul le rôle est noté. · No name, please: only the role is recorded.'}, size=10, color=GRIS); r += 1
    d = DataValidation(type='list', formula1='"Oui · Yes,Non · No"', allow_blank=True); a.add_data_validation(d)
    for t in ('Date', 'Langue maternelle · Native', 'Sciences islamiques · Islamic studies'):
        cellule(a, r, 1, t, size=10); cellule(a, r, 2, '').fill = fond('FFFBEA')
        if t != 'Date': d.add(f'B{r}')
        r += 1
    r += 1; debut = r
    for i, t in enumerate(('Avancement · Progress', 'Textes à relire · To review', '', 'Relus · Done', 'À corriger · To fix'), 1):
        if t: z = a.cell(r, i, t); z.font = police(bold=True, color='FFFFFF'); z.fill = fond(VERT); z.alignment = Alignment(vertical='center', wrap_text=True)
    a.row_dimensions[r].height = 30
    for o, total, lettre, fin in compte:
        r += 1; cellule(a, r, 1, o); z = cellule(a, r, 2, total); z.alignment = Alignment(horizontal='left', vertical='top')
        bon, faux = ('Garder · Keep', 'Corriger · Fix') if o == 'Citations' else AVIS
        for k, t in ((4, f"=COUNTIF('{o}'!${lettre}$2:${lettre}${fin},\"{bon}\")+COUNTIF('{o}'!${lettre}$2:${lettre}${fin},\"{faux}\")"), (5, f"=COUNTIF('{o}'!${lettre}$2:${lettre}${fin},\"{faux}\")")):
            z = a.cell(r, k, t); z.font = police(); z.border = BORD; z.number_format = '0'; z.alignment = Alignment(horizontal='left', vertical='top')
    r += 1; cellule(a, r, 1, 'Total', bold=True)
    for k in (2, 4, 5): z = a.cell(r, k, f'=SUM({col(k)}{debut + 1}:{col(k)}{r - 1})'); z.font = police(bold=True); z.number_format = '0'; z.border = BORD; z.alignment = Alignment(horizontal='left', vertical='top')
    suivi = (R / 'docs/langues/etat.md').read_text('utf8').split('\n'); etat = next((x for x in suivi if x.startswith('| ') and f'({c}) |' in x), None)
    sans = next((x.split(' : ', 1)[1].replace('`', '') for x in suivi if x.startswith(f'- **{nom}** : ')), '')
    if etat:
        r += 2; ligne(r, {1: 'État aujourd’hui'}, bold=True, color=VERT); ligne(r, {2: datetime.date.today().strftime('%d/%m/%Y') + ', d’après docs/langues/etat.md'}, size=10, color=GRIS)
        for t, x in zip(('État', 'Interface', 'Contenus', 'Réponses de Nour', 'Édition du Coran', 'PDF', 'Relecture humaine'), [y.strip() for y in etat.strip('| ').split(' | ')][1:]): r += 1; cellule(a, r, 1, t, size=10, color=GRIS); cellule(a, r, 2, sans if sans and 'voir plus bas' in x else x, size=10)
    ordre = ['Lire d’abord', 'Écrans', 'Citations', 'Glossaire', 'Nuances', *ONGLETS]; w._sheets.sort(key=lambda f: ordre.index(f.title)); w.active = 0
    for f in w: f.page_setup.orientation = 'landscape'; f.page_setup.fitToWidth = 1; f.page_setup.fitToHeight = 1 if f.title in ('Lire d’abord', 'Écrans') else 0; f.sheet_properties.pageSetUpPr.fitToPage = True; f.sheet_properties.tabColor = OR if f.title in ('Citations', 'Nuances', 'Glossaire') else SAUGE if f.title == 'Écrans' else VERT
    court = re.sub(r'[^a-z]+', '-', unicodedata.normalize('NFD', nom).encode('ascii', 'ignore').decode().lower()).strip('-')
    f = sortie / f'{"00" if fr else c}-{court}{"-et-citations" if fr else ""}.xlsx'; w.save(f); return f, len(l.lignes), len(nuances)


if __name__ == '__main__':
    A = sys.argv[1:]
    if not A or A[0] in ('-h', '--help'): sys.exit(__doc__)
    captures = pathlib.Path(A.pop(A.index('--captures') + 1)) if '--captures' in A else None
    A = [x for x in A if x != '--captures']; sortie = pathlib.Path(A[0]); sortie.mkdir(parents=True, exist_ok=True)
    douteux = {k: v for k, v in (lire('docs/langues/retirees/mots-a-confirmer.json') or {}).items() if k in ('bm', 'snk')}
    for c in A[1:] or list(lire('langues/fr.json')['langues']): print(*classeur(c, sortie, captures, douteux))
