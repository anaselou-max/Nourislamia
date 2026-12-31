"""Écrit le registre de la bibliothèque et ses bilans, tous tirés des mêmes données :
  assets/livres/registre.json           lu par l'app (livres.js) et par le serveur (api/_livres.js)
  docs/bibliotheque/inventaire.csv/.json, traductions.csv, droits.csv, chiffres.json
Usage : python3 outils/bibliotheque/inventaire.py      (après importer.py ; ne télécharge rien)"""
# Après ce script : python3 outils/biblio01b/appliquer.py, qui remet les états démontrés livre par livre (Muwatta', al-Umm, at-Tabari…)
import csv, glob, gzip, json, os, re

RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
lire = lambda f: json.load(open(os.path.join(RACINE, f), encoding='utf-8'))
JOUR = '2026-12-27'
RAYONS = ['coran', 'tafsir', 'hadith', 'aqida', 'fiqh', 'sira', 'ethique']
LANGUES = ['fr', 'en', 'ar', 'es', 'pt', 'id', 'ur', 'bn', 'ms', 'ha', 'hi', 'tr', 'fa', 'sw', 'zh-Hans', 'zh-Hant', 'ru', 'de', 'nl', 'it']
PREUVES = {'transmis': "Passage donné à l'IA ou affiché dans une réponse de test", 'indexe': 'Ouvrage indexé et lisible ; usage dans une réponse à démontrer',
           'declare': 'Référence seulement déclarée dans le catalogue ou les consignes', 'fournisseur': 'Fournisseur externe, fonds partiellement inconnu', 'propose': 'Acquisition proposée'}
SIX = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah']
NOUR = ['mukhtasar', 'sadi', 'ibnkathir']


def etat(e, c):
    """L'état ne vient jamais d'une déclaration favorable : un manque constaté par l'import l'emporte."""
    d = c['controle']
    if 'grand' in e:                                        # les grands livres : tomes absents, numéros sautés, fin annoncée absente
        q = {**({'tomes': len(d['tomes_absents'])} if d['tomes_absents'] else {}), **({'numeros': sum(b - a + 1 for a, b in d['sauts'])} if e.get('genre') == 'n' and d['sauts'] else {}), **({'fin': 1} if e.get('fin_absente') else {})}
        return ('partiel', q) if q else ('complet', {})
    if d['trous'] and not e.get('etat') == 'sans_preface': return 'partiel', {'numeros': len(d['trous'])}
    if d.get('coupes'): return 'partiel', {'coupes': len(d['coupes']), 'preface': 1}
    if d.get('vides', {}).get('ar'): return 'partiel', {'vides': len(d['vides']['ar']), 'preface': 1}
    return ('sans_preface', {'preface': 1}) if e.get('etat') == 'sans_preface' else (e.get('etat') or 'complet', {})


def grand(e, c):
    """k : repères par tome ; tm : tomes présents et absents, nommés comme dans la source"""
    if 'grand' not in e: return {}
    d = c['controle']; absents = {r for r, _ in d['tomes_absents']}
    return {'k': 1, **({'tm': {'p': [n for r, n in d['noms'] if r not in absents], 'a': [n for _, n in d['tomes_absents']]}} if d['tomes'] > 1 and absents else {})}


def main():
    E, I, O, C = lire('outils/bibliotheque/editions.json'), lire('assets/livres/imports.json'), lire('outils/bibliotheque/oeuvres.json'), lire('contenus/commun.json')
    X, K = lire('outils/bibliotheque/recoupement.json'), lire('assets/coran/index.json')
    E['editions'] = {i: e for i, e in E['editions'].items() if i in I}      # décrite mais pas encore importée : elle reste « pas encore ici »
    noms = {}
    for n, i in O['lignes'].items(): noms.setdefault(i, n)
    lignes_ui = [s[0] for l in C['sources'].values() for s in l]
    editions, inv, trad, droits = {}, [], [], []
    vide = dict(id='', type='', titre='', titre_original='', auteur='', mort_hegire='', domaine='', edition='', responsable='', editeur='', tirage='', volumes='', langue='', traducteur='', isbn_issn_doi='',
                origine='', lien='', lien_verifie='', consulte_le='', version='', empreinte='', preuve='', preuve_detail='', module='', role='', attendu='', recu='', etat='', langues='', droit_stockage='', droit_index_ia='', droit_lecture='', droit_traduction='',
                droit_partage='', droit_telechargement='', licence='', reserve='', relecture_humaine='aucune', anomalie='', action='')
    ajouter = lambda **k: inv.append({**vide, **k})
    for i, e in E['editions'].items():
        c, s = I[i], E['sources'][e['source']]; st, manque = etat(e, c); V = c['controle'].get('vides', {}); ver = c['controle'].get('versions', {})
        langues = {l: {'e': 'partiel' if V.get(l) and l != 'ar' else st, **({'v': ver[l]} if l in ver else {}), **({'s': 'quranenc'} if l in e.get('traductions', {}) else {}), **({'n': len(V[l])} if V.get(l) else {})} for l in c['caracteres']}
        nour = 'transmis' if i in SIX + NOUR else 'indexe'
        juges = 'recueil' in e and any(len(s) > 5 and s[5] for f in glob.glob(os.path.join(RACINE, 'assets/livres', i, 'ar', '*.gz')) for s in json.load(gzip.open(f)))      # l'édition rapporte-t-elle des degrés ?
        editions[i] = {'nom': noms.get(i, e['oeuvre']), 't': e['oeuvre'], 'ar': e['ar'], 'a': e['auteur'], 'aar': e['auteur_ar'], 'm': e['mort'], 'r': e['rayon'], 'g': 'h' if 'recueil' in e else 'n' if e.get('genre') == 'n' else 'x' if e['source'] == 'wikisource' else 't', 's': e['source'], 'e': st, 'q': manque,
                       'num': '' if re.match('celle|passages|pages', e.get('numerotation', '')) else e.get('numerotation', ''), 'u': c['unites'], 'l': langues, 'p': nour, 'h': c['empreinte'][:12], **({'j': 1} if juges or e.get('genre') == 'n' else {}), **({'ec': e['ecole']} if 'ecole' in e else {}), **({'pg': 1} if e.get('grand', {}).get('page') else {}), **({'ed': e['imprime']} if 'imprime' in e else {}), **({'de': e['extrait_de']} if 'extrait_de' in e else {}), **grand(e, c), **({'cp': c['controle']['coupes']} if c['controle'].get('coupes') else {}), **({'voir': e['voir']} if 'voir' in e else {}), **({'w': e.get('grand', {}).get('racine') or e.get('page') or e.get('pages') or e['introduction']} if s['nom'].startswith('Wikisource') or 'introduction' in e else {})}
        rec = X.get(i) or c['controle'].get('recoupe')
        anomalies = [e.get('manque', '')]
        d = c['controle']
        if d['trous']: anomalies.append('numéros absents : ' + ' '.join(map(str, d['trous'])))
        if d.get('coupes'): anomalies.append('coupés dans la source : ' + ' '.join(d['coupes']))
        for l, v in V.items(): anomalies.append(f'vides ({l}) : ' + ' '.join(v))
        if d.get('numeros'): anomalies.append('numéros remis en ordre : ' + ', '.join(f'{v} {k}' for k, v in d['numeros'].items()))
        if d.get('revisions'): anomalies.append(('introduction reprise de Wikisource, ' if 'introduction' in e else '') + 'révisions ' + (' '.join(map(str, d['revisions'].values())) if len(d['revisions']) < 40 else f"de {len(d['revisions'])} pages (imports.json)") + ' ; versets cités comparés au mushaf')
        if e.get('versets_corriges'): anomalies.append('faute de saisie dans un verset, corrigée d’après le mushaf : ' + ' '.join(f'{r} ({f})' for f, _, r in e['versets_corriges']))
        if d.get('doubles'): anomalies.append(f"{len(d['doubles'])} pages données deux fois par le site, gardées une fois")
        if d.get('sauts'): anomalies.append('repères sautés dans la transcription : ' + ' '.join(str(x[0]) + (f'-{x[1]}' if len(x) > 1 and x[1] != x[0] else '') for x in d['sauts'][:40]))
        if d.get('versets_ecarts'): anomalies.append(f"{len(d['versets_ecarts'])} passages citent un verset avec un écart de copie, signalé au lecteur : " + ' '.join(d['versets_ecarts']))
        if 'grand' in e: anomalies.append('intégralité jugée d’après le sommaire de la source, à confirmer sur une édition imprimée')
        if e.get('avec'): anomalies.append('expliqués avec le verset suivant : ' + ' '.join(e['avec']))
        if d.get('notes_retirees'): anomalies.append(f"{d['notes_retirees']} notes d'éditeurs modernes mises de côté (droits non établis)")
        if rec and 'compares' in rec: anomalies.append(f"recoupement avec {rec['base']} : {rec['concordants']} passages concordants sur {rec['compares']}")
        elif rec: anomalies.append(f"recoupement avec {rec['base']} : {rec['retrouves']} textes sur {rec['textes']}")
        else: anomalies.append('aucune seconde source comparée')
        ajouter(id=i, type='édition numérique', titre=e['oeuvre'], titre_original=e['ar'], auteur=e['auteur'], mort_hegire=e['mort'] or '', domaine=e['rayon'], edition=s['nom'], langue='ar', langues=' '.join(langues), origine=s['nom'], lien=s['url'], lien_verifie='oui', consulte_le=JOUR,
                version=' '.join(f'{l}:{v}' for l, v in ver.items()), empreinte=c['empreinte'], preuve=nour, preuve_detail=PREUVES[nour], module='Nour, bibliothèque' + (', Espace Imam' if i in SIX else ', explication des savants' if e['rayon'] == 'tafsir' else ''),
                role='texte cité à la lettre' if i in SIX else 'commentaire donné à Nour' if i in NOUR else 'lecture', attendu=e['attendu'] or c['unites'], recu=c['unites'], etat=st, **{'droit_' + k: v for k, v in s['droits'].items()}, licence=s['licence'], reserve=s['reserve'],
                anomalie=' ; '.join(filter(None, anomalies)), volumes='tomes imprimés inconnus : la source numérote par passage', action={'complet': 'Relecture humaine de la transcription'}.get(st, 'Trouver une édition autorisée qui comble le manque'))
        for l in LANGUES: trad.append({'edition': i, 'titre': e['oeuvre'], 'tome': 'unique', 'langue': l, 'statut': 'original' if l == 'ar' else ('publiée, ' + langues[l]['e']) if l in langues else 'absente',
            'passages': (c['unites'] - langues[l].get('n', 0)) if l in langues else 0, 'attendus': c['unites'], 'manquants': ' '.join(V.get(l, [])), 'attribution': (E['sources'][langues[l].get('s', e['source'])]['nom'] + (' ' + ver[l] if l in ver else '')) if l in langues else '', 'relecture': "par l'éditeur ; aucune par NourIslamia" if l in langues else ''})
        droits.append({'id': i, 'titre': e['oeuvre'], 'source': s['nom'], 'licence': s['licence'], **s['droits'], 'titulaire': "Texte de l'auteur : domaine public" if e['mort'] else e['auteur'], 'reserve': s['reserve']})
    # Le Coran et ses traductions : lus par le lecteur déjà en place
    ajouter(id='coran', type='texte révélé', titre='Le Coran, récitation Hafs', titre_original='القرآن الكريم', domaine='coran', edition='Mushaf de Médine, 604 pages', editeur='Complexe du Roi Fahd', langue='ar', origine='assets/coran/LISEZMOI.md', preuve='transmis', preuve_detail=PREUVES['transmis'], module='Nour, lecteur, Mémoriser, Hajj, Espace Imam', role='texte cité à la lettre', attendu=6236, recu=6236, etat='complet', action='')
    for l, t in K['traductions'].items():
        ajouter(id='coran-' + l, type='traduction du sens', titre='Le Coran, traduction du sens', titre_original='القرآن الكريم', domaine='coran', langue=l, traducteur=t['nom'], origine='QuranEnc.com', lien='https://quranenc.com/fr/browse/' + t.get('cle', ''), lien_verifie='oui' if t.get('cle') else 'non', version=t.get('version', ''), preuve='transmis', preuve_detail=PREUVES['transmis'],
                module='Nour, lecteur, Espace Imam', role='sens du verset affiché', attendu=6236, recu=6236, etat='complet', licence='Reprise gratuite : sans modification, éditeur et version nommés', action='')
    # Les œuvres du catalogue sans texte intégral ici
    externes = []
    for i, o in O['oeuvres'].items():
        r = o.get('repere', {}); livre = o['livre']
        if i in E['editions']: continue                     # devenue lisible ici : déjà comptée plus haut
        if livre: externes.append({'id': i, 'nom': o['nom'], 't': re.sub(r"^Le Nectar Cacheté \((.+)\)$", r'\1', o['nom']), 'ar': o['ar'], 'a': o['auteur'], 'm': o['mort'], 'r': o['rayon'], 'd': 'protege' if o['protege'] else 'libre', **({'ec': o['ecole']} if 'ecole' in o else {}), **({'x': o['verification']} if 'verification' in o else {}), **({'voir': o['source']} if 'source' in o else {}), **({'ed': {k: r[k] for k in ('responsable', 'editeur', 'tirage', 'volumes', 'pages') if k in r}} if r else {})})
        ajouter(id=i, type='œuvre' if livre else 'transmission du Coran' if o['rayon'] == 'coran' else "travail d'édition", titre=o['nom'], titre_original=o['ar'], auteur=o['auteur'], mort_hegire=o['mort'] or '', domaine=o['rayon'], edition='édition imprimée repérée, non reçue' if r else 'inconnue', responsable=r.get('responsable', ''), editeur=r.get('editeur', ''), tirage=r.get('tirage', ''),
                volumes=r.get('volumes', ''), langue='ar', origine='contenus/commun.json, api/_consignes.js', lien=f"https://shamela.ws/book/{r['fiche']}" if r else '', lien_verifie='non : site inaccessible depuis l’atelier' if r else '', consulte_le=JOUR if r else '', preuve='declare', preuve_detail=PREUVES['declare'], module='catalogue', role='nommé, jamais transmis',
                attendu='inconnu', recu=0, etat='absent' if livre else 'sans objet', reserve='Auteur ou éditeur encore protégé' if o['protege'] else "Texte de l'auteur ancien ; l'édition moderne, ses notes et sa saisie peuvent être protégées", anomalie='aucun texte dans la bibliothèque' if livre else '',
                action=('Demander une autorisation écrite à ' + (r.get('editeur') or "l'éditeur")) if o['protege'] else 'Trouver un fac-similé libre ou une transcription sous licence ouverte' if livre else '')
        if livre: droits.append({'id': i, 'titre': o['nom'], 'source': 'aucune', 'licence': 'aucune obtenue', 'stockage': 'non', 'index_ia': 'non', 'lecture': 'non', 'traduction': 'non', 'partage': 'non', 'telechargement': 'non', 'titulaire': r.get('editeur') or 'inconnu', 'reserve': 'Droits encore en cours' if o['protege'] else "Œuvre ancienne ; édition à trouver sous licence ouverte"})
    F = [('quranenc', 'QuranEnc.com', 'https://quranenc.com', 'explication des savants, traductions, voix', 'fournisseur', 'Al-Mukhtasar et traductions du sens, version lue à chaque appel'),
         ('qurancom', 'Quran.com', 'https://quran.com', 'explication des savants', 'transmis', 'Ibn Kathir, as-Sa’di, at-Tabari, al-Baghawi : éditions imprimées non précisées par le site'),
         ('npm-hadith', E['sources']['npm-hadith']['nom'], E['sources']['npm-hadith']['url'], 'Nour, Espace Imam, bibliothèque', 'transmis', 'recueil contrôlé de 5 798 hadiths et 12 ouvrages de la bibliothèque'),
         ('hadith-api', 'fawazahmed0/hadith-api', 'https://github.com/fawazahmed0/hadith-api', 'Nour, Espace Imam', 'transmis', 'degrés nommés par savant'),
         ('sunnah', 'sunnah.com', 'https://sunnah.com', 'liens des hadiths', 'fournisseur', 'lien de consultation ; aucun texte repris directement'),
         ('tafsir-center', E['sources']['tafsir-center']['nom'], E['sources']['tafsir-center']['url'], 'bibliothèque, Nour', 'transmis', 'cinq tafsirs'),
         ('ia', "Modèle d'IA (Anthropic)", '', 'Nour, Espace Imam', 'fournisseur', "rédige les explications ; ses textes d'entraînement ne sont pas inspectables et ne comptent pas comme preuve"),
         ('wikisource', E['sources']['wikisource']['nom'], E['sources']['wikisource']['url'], 'bibliothèque', 'indexe', f"{sum(e['source'] == 'wikisource' for e in E['editions'].values())} livres et l'introduction de Muslim ; saisie de contributeurs, sans relecture"),
         ('hadeethenc', 'HadeethEnc.com', 'https://hadeethenc.com', 'aucun', 'propose', 'traductions de hadiths relues, dont le français et l’ourdou ; conditions à vérifier')]
    for i, n, u, m, p, r in F: ajouter(id='service-' + i, type='service ou base', titre=n, lien=u, origine=n, preuve=p, preuve_detail=PREUVES[p], module=m, role=r, etat='sans objet')
    vus = {x['id']: 0 for x in inv}
    for x in inv: vus[x['id']] += 1
    assert max(vus.values()) == 1, 'identifiant en double'

    complets = [i for i, e in editions.items() if e['e'] == 'complet']
    T = [(i, l) for i, e in editions.items() for l in e['l'] if l != 'ar']
    chiffres = {'le': JOUR, 'lignes_annoncees': len(lignes_ui), 'noms_differents': len(set(lignes_ui)), 'references_distinctes': len(set(O['lignes'].values())), 'oeuvres_du_catalogue': len({i for i in O['lignes'].values() if i in E['editions'] or O['oeuvres'][i]['livre']}),
                'oeuvres_lisibles_ici': len(editions), 'dont_absentes_du_catalogue': [i for i in editions if i not in O['lignes'].values()], 'editions_integrales': complets, 'editions_sans_preface': [i for i, e in editions.items() if e['e'] == 'sans_preface'], 'editions_partielles': [i for i, e in editions.items() if e['e'] == 'partiel'],
                'oeuvres_externes': len(externes), 'traductions_publiees': len(T), 'traductions_integrales': sum(editions[i]['l'][l]['e'] == 'complet' for i, l in T), 'traductions_relues_par_nourislamia': 0, 'traductions_du_coran': len(K['traductions']), 'revues': 0, 'articles': 0,
                'volumes_imprimes_identifies': 0, 'oeuvres_transmises_a_nour': [i for i, e in editions.items() if e['p'] == 'transmis'], 'passages': sum(e['u'] for e in editions.values()),
                'doublons': {i: [n for n in lignes_ui if O['lignes'][n] == i] for i in dict.fromkeys(O['lignes'].values()) if sum(O['lignes'][n] == i for n in lignes_ui) > 1}}
    registre = {'base': 'assets/livres/', 'rayons': RAYONS, 'sources': {k: {'n': v['nom'], 'u': v['url'], 'l': v['licence'], 'd': v['droits']} for k, v in E['sources'].items()}, 'editions': editions, 'externes': externes, 'lignes': O['lignes']}
    os.makedirs(os.path.join(RACINE, 'docs/bibliotheque'), exist_ok=True)
    def json_(f, o, **k): open(os.path.join(RACINE, f), 'w', encoding='utf-8').write(json.dumps(o, ensure_ascii=False, **k) + '\n')
    def csv_(f, l):
        with open(os.path.join(RACINE, f), 'w', encoding='utf-8-sig', newline='') as s: w = csv.DictWriter(s, list(l[0])); w.writeheader(); w.writerows(l)
    json_('assets/livres/registre.json', registre, separators=(',', ':')); json_('docs/bibliotheque/inventaire.json', inv, indent=1); json_('docs/bibliotheque/chiffres.json', chiffres, indent=1)
    csv_('docs/bibliotheque/inventaire.csv', inv); csv_('docs/bibliotheque/traductions.csv', trad); csv_('docs/bibliotheque/droits.csv', droits)
    print(json.dumps(chiffres, ensure_ascii=False, indent=1))


main()
