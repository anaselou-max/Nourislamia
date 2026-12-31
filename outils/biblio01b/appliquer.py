"""Applique les corrections de BIBLIO 01B : états des livres, textes des 20 langues, descriptions, fiches scientifiques. Peut être relancé sans danger.
Usage : python3 outils/biblio01b/appliquer.py   puis outils/corpus/registre.mjs et outils/langues/construire.mjs. À relancer après outils/bibliotheque/inventaire.py ou importer.py.
Textes des 20 langues : outils/biblio01b/textes/<langue>.txt, une ligne par texte, dans l'ordre de CLES. Écrits par IA, sans relecture humaine."""
import json, pathlib, re, subprocess
R = pathlib.Path(__file__).resolve().parents[2]; T = pathlib.Path(__file__).resolve().parent / 'textes'
SCI = 'titre aide inconnu dispo la partie non verifiee probable partielle indeterminee documentee provPartie droits oui limite confirmer nonAutorise lecture partage traduction ia relecture aucune relPartielle relDocumentaire relScientifique titres naissance deces discipline saisie comparaison chapitres comptes passages modif controles programme nour utilOui utilExtraits utilNon langues'.split()
CLES = ['complet', 'sans_preface', 'incertain', 'jamaisCompare', 'religieuxAide', 'part', 'entrees', 'livres', 'avisReserve', 'avisProbable', 'avisEcartes', *SCI, 'reserve', 'degreInconnu', 'varient', 'classique', 'shamail', 'qisas', 'retenus', 'mustadrak', 'mDesc', 'avisContraire']


def ecrire(p, d, avant):
    for o in (dict(indent=2), dict(indent=1), dict(separators=(',', ':')), dict()):
        for fin in ('', '\n'):
            if json.dumps(json.loads(avant), ensure_ascii=False, **o) + fin == avant: return p.write_text(json.dumps(d, ensure_ascii=False, **o) + fin)
    raise SystemExit(f'mise en forme inconnue : {p}')


# Descriptions : clé de la source → (texte, mention) ; None garde l'existant
MENTIONS = {"sira/Zad al-Ma'ad": (None, 'classique'), "sira/Ash-Shama'il al-Muhammadiyya": ('shamail', 'varient'), 'anbiya/Qisas al-Anbiya (Ibn Kathir)': ('qisas', 'classique'), 'anbiya/Al-Bidaya wa an-Nihaya (partie Prophètes)': (None, 'classique'), 'hadith/Musnad Ahmad': (None, 'varient'), "hadith/Muwatta' Malik": (None, 'varient'),
    'hadith/Riyad as-Salihin': (None, 'varient'), 'hadith/Bulugh al-Maram': (None, 'varient'), 'hadith/Al-Adab al-Mufrad': (None, 'varient'), 'hadith/Sahih Ibn Khuzayma': ('retenus', 'varient'), 'hadith/Sahih Ibn Hibban': ('retenus', 'varient'), 'hadith/Mustadrak al-Hakim': ('mustadrak', 'varient'), "hadith/Al-Arba'in an-Nawawiyya": (None, 'varient'),
    'akhlaq/Al-Adab al-Mufrad': (None, 'varient'), 'akhlaq/Kitab az-Zuhd': (None, 'varient'), 'akhlaq/Riyad as-Salihin (Akhlaq)': (None, 'varient'), "tibb/Zad al-Ma'ad (Tome 4)": (None, 'classique'), 'aqida/Al-Aqida at-Tahawiyya': (None, 'classique')}
# États démontrés : docs/science/biblio-01b/03_MENTIONS.md
ETATS = {'malik': {'e': 'partiel', 'q': {'livres': 5}, 'mq': ['كتاب القراض', 'كتاب المدبر', 'كتاب المكاتب', 'كتاب الوصية', 'كتاب الفرائض']}, 'umm': {'e': 'incertain'}, 'tabari': {'e': 'partiel', 'q': {'preface': 1, 'vides': 7}}, 'tirmidhi': {'q': {'fin': 1}, 'ne': 4},
         'abdrazzaq': {'q': {'part': 54, 'fin': 1}}, 'lalikai': {'q': {'part': 34, 'fin': 1}}, 'bukhari': {'ne': 25}, 'muslim': {'ne': 2}, 'nasai': {'ne': 2}, 'ibnmajah': {'ne': 5}, 'qisas': {'de': 'bidaya'}, 'bidayamujtahid': {'t': 'Bidayat al-Mujtahid', 'ec': None}}      # Bidayat : malikite est l'école de l'auteur ; le livre compare les écoles

# Fiche de la Tahawiyya : « accepté par le consensus » n'est documenté par aucune source ; ces mots sont retirés, rien n'est ajouté
SANS_ACCORD = {'fr': ', accepté par le consensus', 'en': ', accepted by consensus', 'ar': '، مقبول بالإجماع', 'es': ', aceptado por consenso', 'pt': ', aceito por consenso', 'id': ', yang diterima secara konsensus', 'ur': '، جسے اجماعاً قبول کیا گیا', 'bn': ', যা সর্বসম্মতভাবে গৃহীত', 'ms': ', yang diterima secara ijmak', 'ha': ", wanda aka karɓa da ijma'i", 'hi': ', जिसे इजमा से माना गया', 'tr': 'icmâ ile kabul edilen ', 'fa': '، که بر آن اجماع شده است', 'sw': ', uliokubaliwa kwa makubaliano', 'zh-Hans': '，为公议所接受', 'zh-Hant': '，為公議所接受', 'ru': ' — всё, что принято единогласно', 'de': ', anerkannt durch Konsens', 'nl': ', aanvaard door de consensus', 'it': ', accettata per consenso'}
BIDAYA = 'Bidayat al-Mujtahid (Malikite)'      # clé interne, gardée ; le titre montré ne porte plus d'école


# Paquet npm « hadith » : licence MIT déclarée par le dépôt, mais textes copiés de sunnah.com, dont l'accord n'est pas documenté : tout reste « à confirmer »
def main():
    codes = [p.stem for p in sorted((R / 'assets/livres/textes').glob('*.json'))]
    for c in codes:
        L = (T / f'{c}.txt').read_text().splitlines(); assert len(L) == len(CLES), (c, len(L)); t = dict(zip(CLES, L)); assert all(t.values()), c
        p = R / f'assets/livres/textes/{c}.json'; a = p.read_text(); d = json.loads(a)
        d['etat'].update(complet=t['complet'], sans_preface=t['sans_preface'], incertain=t['incertain']); d['filtres']['complet'] = t['complet']; d['manque'].update(part=t['part'], entrees=t['entrees'], livres=t['livres'])
        d.update({k: t[k] for k in ('jamaisCompare', 'religieuxAide', 'avisReserve', 'avisProbable', 'avisEcartes', 'avisContraire')}); d['sci'] = {k: t[k] for k in SCI}; ecrire(p, d, a)
        p = R / f'assets/imam/textes/{c}.json'
        if p.exists(): a = p.read_text(); d = json.loads(a); d.update(reserve=t['reserve'], degreInconnu=t['degreInconnu']); ecrire(p, d, a)
        p = R / f'contenus/{c}.json'; a = p.read_text(); d = json.loads(a)
        for k, (txt, m) in MENTIONS.items(): s = d['sources'][k]; d['sources'][k] = [t[txt] if txt else s[0], t[m], *s[2:]]
        n = d.setdefault('noms', {}); n[BIDAYA] = re.sub(r'\s*[(（].*[)）]$', '', n.get(BIDAYA, BIDAYA)); ecrire(p, d, a)
        p = R / f'contenus/fiches/{c}.json'; a = p.read_text(); f = json.loads(a)['Al-Aqida at-Tahawiyya'][5]
        if SANS_ACCORD[c] in f: x, y = (json.dumps(v, ensure_ascii=False) for v in (f, f.replace(SANS_ACCORD[c], ''))); assert a.count(x) == 1, c; p.write_text(a.replace(x, y))
        # « validées par le consensus des grands savants » : aucun accord de ce genre n'est documenté
        p = R / f'langues/{c}.json'; a = p.read_text(); vieux = json.loads(a)['mDesc']; lit = lambda x: json.dumps(x, ensure_ascii=False)
        if vieux != t['mDesc']: assert a.count(lit(vieux)) == 1, c; a = a.replace(lit(vieux), lit(t['mDesc'])); assert json.loads(a)['mDesc'] == t['mDesc']; p.write_text(a)
    p = R / 'assets/livres/registre.json'; a = p.read_text(); reg = json.loads(a)
    for i, x in ETATS.items(): reg['editions'][i].update(x); reg['editions'][i] = {k: v for k, v in reg['editions'][i].items() if v is not None}
    ecrire(p, reg, a)
    # Fiches : cinq statuts qui ne se déduisent jamais l'un de l'autre
    O = json.loads((R / 'docs/science/biblio-01/donnees/ouvrages.json').read_text()); F = {}; vide = lambda v: None if v in ('inconnu', 'inconnue', '', None, 'aucune') else v
    for o in O:
        i = o['identifiant']; e = reg['editions'].get(i); s = e and reg['sources'][e['s']]['d']; dr = lambda v: {'oui': 'oui', 'non': 'non', 'à confirmer': 'confirmer'}.get(v, 'confirmer'); b = {'partiel': 'partielle', 'sans_preface': 'partielle', 'incertain': 'inconnue'}.get(e['e'], 'probable') if e else 'inconnue'
        x = o['edition_de_comparaison_non_lue']; comp = None if x == 'inconnue' else x; g = lambda k, f: (m := re.search(k + r'\s*:?\s*(.+?)(?=\s*(?:اسم الكتاب|اسم المؤلف|المؤلف|المحقق|تحقيق|الناشر|الطبعة|عدد الأجزاء|عدد المجلدات)\s*:|$)', x)) and m[1].strip(' .-') or None if comp else None
        date = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', f'assets/livres/{i}/ar'], cwd=R, capture_output=True, text=True).stdout.strip() if e else ''
        F[i] = {'ar': o['titre_arabe'], 'autres': o['autres_titres'] if isinstance(o['autres_titres'], list) else [], 'auteur': vide(re.sub(r'\s*\([^)]*$', '', o['auteur'] or '')), 'ne': vide(o['naissance_hegire']), 'mort': vide(str(o['deces_hegire'])), 'disc': o['discipline'], 'ecole': vide(o['ecole']), 'nature': o['nature'],
                'a': ('partie' if e['e'] == 'partiel' else 'la') if e else 'non', 'b': b, 'c': ('partie' if e else 'inconnue'), 'd': dict.fromkeys(('lecture', 'partage', 'traduction', 'ia'), 'confirmer') if e and e['s'] == 'npm-hadith' else {'lecture': dr(s['lecture']), 'partage': dr(s['partage']), 'traduction': dr(s['traduction']), 'ia': dr(s['index_ia'])} if e else {k: 'confirmer' for k in ('lecture', 'partage', 'traduction', 'ia')}, 'e': 'aucune', 'imprime': None, 'controle': None,
                'comp': {k: v for k, v in {'texte': comp, 'muhaqqiq': g(r'(?:المحقق|تحقيق)', x), 'maison': g('الناشر', x), 'date': g('الطبعة', x), 'volumes': g(r'عدد (?:الأجزاء|المجلدات)', x), 'lien': vide(o['lien_edition'])}.items() if v} or None,
                'chap': [o['sections_presentes'], o['sections_absentes_connues']] if e else None, 'n': o['passages'] or None, 'langues': o['langues'] or [], 'source': e['s'] if e else None, 'modif': date or None, 'nour': {'oui': 'utilOui'}.get(o['accessible_ia_en_ligne'], 'utilNon')}
        if i == 'bidayamujtahid': F[i].update(ecole=None, nature='droit comparé entre les écoles ; l’auteur, Ibn Rushd, est malikite')
        if i in ('bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'): F[i]['nour'] = 'utilExtraits'
    (R / 'assets/livres/fiches.json').write_text('{"note":"Écrit par outils/biblio01b/appliquer.py. Un champ vide est inconnu. a disponibilité, b intégralité, c provenance, d droits, e validation humaine.","ouvrages":{\n' + ',\n'.join(json.dumps(i) + ':' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) for i, x in F.items()) + '\n}}\n')
    print(len(codes), 'langues,', len(F), 'fiches')


if __name__ == '__main__': main()
