"""Écrit le registre des 75 ouvrages et celui des droits, à partir des mesures.
Usage : après structure.py, recueils.py et sommaires.py : python3 outils/biblio01/registres.py   (sans réseau)"""
from collections import Counter
from commun import *
from jugements import *


def main():
    O = lire('docs/science/ouvrages.json'); R = registre(); C = lire('assets/corpus/registre.json')['ouvrages']; ST = {x['livre']: x for x in json.load(open(SORTIE + '/structure.json', encoding='utf-8'))}
    H = json.load(open(SORTIE + '/editions-reperees.json', encoding='utf-8')); X = {x['id']: x for x in R['externes']}; S = json.load(open(SORTIE + '/sommaires.json', encoding='utf-8')); D = {d['id']: d for d in __import__('csv').DictReader(open(RACINE + '/docs/bibliotheque/droits.csv', encoding='utf-8-sig'))}
    out, droits = [], []
    for o in O:
        i = o['identifiant']; e = R['editions'].get(i); s = ST.get(i); c = C.get(i, {}); ref = H.get(str(HDITH.get(i)), {}); som = S.get(i, {})
        st = (3 if i in PARTIELS else 4 if i in IMPOSSIBLES else 2) if e else 0; raison = PARTIELS.get(i) or IMPOSSIBLES.get(i) or PROBABLES.get(i) or 'aucun texte dans la bibliothèque'
        tm = (e or {}).get('tm') or {}; T = [t[0] for t in lire(f'assets/livres/{i}/index.json.gz')['toc']] if e else []
        ed = X.get(i, {}).get('ed', {})
        out.append({'identifiant': i, 'titre_arabe': o['titre_arabe'], 'titre_francais_de_travail': FR[i], 'transcription': o['translitteration'], 'autres_titres': [t for t in c.get('titres_autres', []) if t not in (o['titre_arabe'], o['translitteration'])] or 'inconnu',
            'auteur': o['auteur_complet'] if o['auteur_complet'] != 'inconnu' else o['auteur_affiche'], 'naissance_hegire': o['naissance_hegire'], 'deces_hegire': o['deces_hegire'], 'discipline': o['discipline'], 'sous_discipline': o['sous_discipline'], 'ecole': o['ecole'], 'nature': o['nature'],
            'texte_present': 'oui' if e else 'non', 'sections_presentes': len(T) or '', 'sections_absentes_connues': len(tm.get('a', [])) if e else '', 'sections_de_l_edition_de_reference': som.get('sections_reference', 'inconnu'), 'volumes_attendus': (re.search(r'عدد الأجزاء\s*:?\s*([^تطرا(]{1,12})', ref.get('fiche', '')) or [None, o['volumes_edition']])[1].strip(' .') or 'inconnu', 'volumes_imprimes_presents': 'non mesurable : la source ne suit pas des tomes imprimés' if e else 0,
            'passages': s['passages'] if s else 0, 'langues': sorted(e['l']) if e else '', 'origine_du_texte_numerique': o['provenance'] if e else 'aucune', 'edition_de_la_saisie': 'inconnue', 'edition_de_comparaison_non_lue': ref.get('fiche') or ' ; '.join(f'{k} : {v}' for k, v in ed.items()) or 'inconnue', 'lien_edition': ref.get('lien', ''),
            'droit_reproduction': o['droit_diffusion'], 'droit_traduction': D.get(i, {}).get('traduction', 'inconnu') if e else 'inconnu', 'droit_usage_ia': o['droit_transmission_ia'], 'licence': o['licence'], 'etat_affiche_dans_l_app': {'complet': 'Texte intégral', 'sans_preface': "Texte complet, sans la préface de l'auteur", 'partiel': 'incomplet, manques nommés'}.get((e or {}).get('e'), 'aucun texte'),
            'accessible_ia_en_ligne': 'oui' if i in IA_LIGNE else 'non', 'accessible_ia_en_essai': ('choix de 5 421 hadiths seulement' if i in IA_ESSAI[:6] else 'oui') if i in IA_ESSAI else 'non', 'controles': o['controle_documentaire'], 'controle_humain': 'aucun', 'statut': st, 'statut_en_clair': STATUTS.get(st, 'sans texte'), 'lacunes': raison,
            'confiance': 'sans objet' if not e else 'faible' if st == 4 else 'moyenne : identité et ordre contrôlés par programme, imprimé jamais comparé'})
        droits.append({'identifiant': i, 'titre_arabe': o['titre_arabe'], 'oeuvre_originale': 'protégée ou à vérifier (auteur récent)' if X.get(i, {}).get('d') == 'protege' or str(o['deces_hegire']).isdigit() and int(o['deces_hegire']) > 1370 or o['deces_hegire'] == 'inconnu' else 'ancienne : libre', 'edition_scientifique': 'inconnue' if e else 'à identifier, présumée protégée si récente', 'saisie_numerique': o['licence'] if e else 'aucune obtenue', 'annotations': 'notes d’éditeur à retirer ou à vérifier' if i in ('bulugh', 'nawawi', 'mabsut', 'ibnhibban') else 'aucune repérée' if e else 'inconnu', 'traductions': 'automatiques, dites comme telles' if e else 'inconnu', 'scans': 'aucun utilisé',
            'redistribution_commerciale': ('permise par la licence déclarée' if 'CC BY' in o['licence'] or 'MIT' in o['licence'] else 'à confirmer') if e else 'aucune autorisation', 'indexation': o['droit_indexation'], 'transmission_ia': o['droit_transmission_ia'], 'point_a_regler': {'npm': 'chaîne des droits du paquet et numérotation de sunnah.com non confirmées', 'Wiki': 'édition d’origine non nommée ; partage à l’identique à respecter', 'Quran': 'usage par une IA à confirmer par écrit', 'Centre': 'aucun repéré'}.get(next((k for k in ('npm', 'Wiki', 'Quran', 'Centre') if k in o['provenance']), ''), 'aucun texte autorisé')})
    ecrire('ouvrages.json', out); ecrire_csv('ouvrages.csv', out); ecrire('droits.json', droits); ecrire_csv('droits.csv', droits)
    ecrire_csv('editions.csv', [{'reference': k, **v} for k, v in H.items()])
    ch = {'catalogue': len(out), 'avec_texte': sum(x['texte_present'] == 'oui' for x in out), 'sans_texte': sum(x['texte_present'] == 'non' for x in out), 'etats_affiches': dict(Counter(x['etat_affiche_dans_l_app'] for x in out)), 'statuts_audit': dict(Counter(x['statut'] for x in out)), 'ia_en_ligne': len(IA_LIGNE), 'ia_en_essai': len(IA_ESSAI),
          'possedes_et_autorises_non_relies': len([x for x in out if x['texte_present'] == 'oui' and x['droit_usage_ia'] == 'oui' and x['identifiant'] not in IA_ESSAI]), 'droit_ia_a_confirmer': [x['identifiant'] for x in out if x['droit_usage_ia'] == 'à confirmer'], 'par_origine': dict(Counter(x['origine_du_texte_numerique'] for x in out)), 'passages': sum(x['passages'] for x in out),
          'redites': {'tibb': 'zadmaad', 'qisas': 'bidaya'}, 'textes_integraux_affiches_avec_numeros_sans_entree': ['bukhari', 'muslim', 'nasai', 'ibnmajah', 'malik']}
    ecrire('chiffres.json', ch); print(json.dumps(ch, ensure_ascii=False, indent=1))


if __name__ == '__main__': main()
