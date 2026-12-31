"""Écrit docs/science/ouvrages.csv et ouvrages.json : une ligne par ouvrage, d'après l'inventaire de la bibliothèque, le registre, le code et les essais réels.
Usage : python3 docs/science/ouvrages.py. Rien n'est supposé : une donnée absente s'écrit « inconnu »."""
import csv, json, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
lire = lambda p: json.loads((R / p).read_text())
inv, reg, aut = lire('docs/bibliotheque/inventaire.json'), lire('assets/livres/registre.json'), lire('docs/science/auteurs.json')
ext = {x['id']: x for x in reg['externes']}
IA_MOTS = {'bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'}      # recueil de 5 421 hadiths : api/_preuves.js
IA_VERSET = {'mukhtasar', 'sadi', 'ibnkathir'}                                     # api/_livres.js, POUR_NOUR
IA_SOURATE = {'mukhtasar', 'muyassar', 'sadi', 'ibnkathir', 'tabari', 'baghawi'}   # api/_tafsirs.js, lus en direct, hors conversation
PHASE2 = {'mabsut', 'malik', 'bidayamujtahid', 'muwafaqat', 'umm', 'risalashafii', 'mughni', 'muhalla', 'ilam', 'fatawa'}      # état du 29/12/2026 avant la V3 ; depuis, voir assets/corpus/registre.json
usages = lire('docs/science/usages-universitaires.json')      # documents officiels lus le 29/12/2026, voir 04
f = R / 'docs/science/essai-resultats.json'
essai = json.loads(f.read_text()) if f.exists() else []
vus = lambda q, cle: {str(x).split(':')[0].split('/')[0] for x in (q.get(cle) or [])}
transmis = set().union(set(), *[vus(q, 'hadiths_transmis') | vus(q, 'passages_transmis') for q in essai])
cites = set().union(set(), *[vus(q, 'hadiths_cites') | vus(q, 'passages_cites') for q in essai])
NATURE = {'ibnhibban': 'recueil de hadiths (ordre de l’auteur ou réarrangé : inconnu)', 'nukhba': 'abrégé', 'riyad': 'choix de hadiths', 'nawawi': 'choix de hadiths', 'bulugh': 'choix de hadiths juridiques', 'mughni': 'commentaire (de Mukhtasar al-Khiraqi)', 'majmu': 'commentaire (d’al-Muhadhdhab)', 'hidaya': 'commentaire (de Bidayat al-Mubtadi)', 'mustaqni': 'abrégé (d’al-Muqni‘)', 'minhaj': 'texte principal abrégé', 'taqrib': 'abrégé', 'ibnkathir': 'commentaire du Coran', 'mabsut': 'commentaire juridique', 'lalikai': 'recueil de croyance'}
NAT = {'tafsir': 'commentaire du Coran', 'hadith': 'texte principal', 'aqida': 'texte principal', 'fiqh': 'texte principal', 'sira': 'texte principal', 'ethique': 'texte principal'}
SOUS = {'nukhba': 'مصطلح الحديث', 'ibnsalah': 'مصطلح الحديث', 'kifaya': 'مصطلح الحديث', 'taqrib': 'علم الرجال', 'tahdhib': 'علم الرجال', 'mizan': 'الجرح والتعديل', 'irwa': 'التخريج', 'sahiha': 'التخريج', 'asbab': 'أسباب النزول', 'jassas': 'أحكام القرآن', 'qurtubi': 'أحكام القرآن', 'risalashafii': 'أصول الفقه', 'muwafaqat': 'أصول الفقه ومقاصد الشريعة', 'ilam': 'أصول الفقه والفتوى', 'ashbah': 'القواعد الفقهية', 'bidayamujtahid': 'علم الخلاف', 'mughni': 'الفقه المقارن', 'majmu': 'الفقه المقارن', 'muhalla': 'فقه ظاهري', 'fatawa': 'فتاوى', 'tibb': 'الطب النبوي', 'tibbdhahabi': 'الطب النبوي', 'shamail': 'الشمائل'}
greg = lambda h: round(h * .970224 + 621.57) if h else None
sortie = []
for x in inv:
    if x['type'] not in ('édition numérique', 'œuvre'): continue
    i, e, o = x['id'], reg['editions'].get(x['id'], {}), ext.get(x['id'], {}); ed = o.get('ed', {}); a = aut.get(i, {}); d = reg['sources'].get(e.get('s'), {}).get('d', {})
    ici = bool(e); complet = x['etat'] == 'complet'
    s = ['A', 'B'] if ici else ['A']
    if ici: s += ['D' if complet else 'C', 'E']
    if i in IA_MOTS | IA_VERSET: s.append('F')
    if i in transmis: s.append('G')
    if i in cites: s.append('H')
    # I et J : aucune édition imprimée n'a été collationnée, aucune personne n'a relu ; ces lettres restent absentes
    m = x['mort_hegire']
    inc = lambda v: v if v not in ('', None) else 'inconnu'
    sortie.append({
        'identifiant': i, 'titre_arabe': x['titre_original'], 'titre_francais': 'inconnu', 'translitteration': x['titre'], 'auteur_affiche': x['auteur'], 'auteur_complet': inc(a.get('nom')), 'auteur_source': inc(a.get('source')),
        'naissance_hegire': inc(a.get('ne')), 'deces_hegire': inc(m), 'deces_gregorien_calcule': inc(greg(m) if isinstance(m, int) else None), 'discipline': x['domaine'], 'sous_discipline': SOUS.get(i, 'inconnu'),
        'ecole': inc(e.get('ec') or o.get('ec')), 'nature': NATURE.get(i, NAT.get(x['domaine'], 'inconnu')) + ' (classement par IA, non relu)',
        'editeur_scientifique_محقق': inc(ed.get('responsable') or x['responsable']), 'maison_edition': inc(ed.get('editeur') or x['editeur']), 'tirage_annee': inc(ed.get('tirage') or x['tirage']), 'volumes_edition': inc(ed.get('volumes')),
        'edition_note': 'édition imprimée signalée comme référence, dont le texte n’est pas ici' if o else 'la source numérique ne nomme pas toujours l’édition imprimée', 'passages_disponibles': e.get('u', 0),
        'parties_manquantes': json.dumps(e['q'], ensure_ascii=False) if e.get('q') else ('aucune connue' if ici else 'tout le texte'), 'langue_originale': 'ar', 'traductions_dans_app': ' '.join(l for l in e.get('l', {}) if l != 'ar') or 'aucune',
        'provenance': inc(x['origine']), 'adresse_source': inc(x['lien']), 'qualite_numerisation': 'saisie de contributeurs, non recoupée' if e.get('s') == 'wikisource' else ('texte structuré' if ici else 'sans objet'), 'erreurs_ocr': 'non mesurées' if ici else 'sans objet',
        'droit_indexation': inc(d.get('index_ia')), 'droit_diffusion': inc(d.get('partage')), 'droit_transmission_ia': inc(d.get('index_ia')), 'licence': inc(x['licence']), 'controle_documentaire': inc(x['anomalie']),
        'recherche_lecteur': 'oui' if ici else 'non', 'recherche_ia_conversation': 'par mots, sur un extrait choisi' if i in IA_MOTS else 'par numéro de verset seulement' if i in IA_VERSET else 'non',
        'autre_acces_ia': '; '.join(filter(None, ['explication d’une sourate, lue en direct sur Quran.com ou QuranEnc' if i in IA_SOURATE else '', 'préparé pour la phase 2, éteint' if i in PHASE2 else ''])) or 'aucun',
        'statuts': ' '.join(s), 'usage_universitaire': ' ; '.join(f"{u['categorie']} : {u['cadre']}, {u['cours']}, p. {u['page']}" for u in usages if u['ouvrage'] == i) or 'aucun document officiel lu ne le cite', 'reserves': inc('; '.join(filter(None, [x['reserve'], o.get('x', '')]))), 'validation_humaine': 'aucune'})
(R / 'docs/science/ouvrages.json').write_text(json.dumps(sortie, ensure_ascii=False, indent=1) + '\n')
with (R / 'docs/science/ouvrages.csv').open('w', encoding='utf-8-sig', newline='') as g:
    w = csv.DictWriter(g, sortie[0]); w.writeheader(); w.writerows(sortie)
if __name__ == '__main__':
    print(len(sortie), {k: sum(k in s['statuts'].split() for s in sortie) for k in 'ABCDEFGHIJ'})
