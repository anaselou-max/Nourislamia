"""Registre des 31 ouvrages possédés, permis et non reliés, plus celui dont le droit reste à confirmer : python3 outils/qualite/registre-4d3.py
Les faits (édition, droits, manques) viennent de assets/corpus/registre.json. Groupe, utilité, risque et priorité sont un avis d'une IA seule, sans relecture humaine."""
import json, csv
from collections import Counter
R = json.load(open('assets/corpus/registre.json'))['ouvrages']; V = json.load(open('docs/qualite/v11/livres.json'))
P = {x['id']: x['passages'] for x in json.load(open('docs/qualite/v10/bibliotheque.json'))}; T = {x['id']: x['titre'] for x in V['livres']}; B = V['bilan']
G = {'A': 'hadith expliqué ou recueil de hadiths', 'B': 'tafsir et sciences coraniques', 'C': 'fiqh', 'D': 'fondements du fiqh', 'E': 'sciences du hadith', 'F': 'biographies', 'G': 'histoire et sira', 'H': 'éthique', 'I': 'autres : croyance'}
# id: groupe, spécialité, utilité, risque de mauvaise sélection, questions connues qu'il pourrait aider, priorité (1 à 10 : ordre conseillé ; sinon raison)
A = {
'zadmaad': 'G|Pratique du Prophète ﷺ et règles qui en découlent|explique des récits qui semblent opposés, avec leur contexte|avis d’un auteur pris pour un consensus|R12, Q15|1',
'ilam': 'D|Méthode de la fatwa, contrats, analogie|analyse de la vente de ce qu’on ne possède pas|raisonnement d’un auteur pris pour la règle de son école|Q15|4',
'tabari': 'B|Tafsir par les récits, choix argumenté|avis anciens sur le sens d’un verset et sur les circonstances|récits non jugés ; longs passages|Q14, Q06|5',
'baghawi': 'B|Tafsir court par les récits|circonstances et sens, passages courts|récits non jugés ; quatre passages coupés|Q14|6',
'risalashafii': 'D|Fondements : général et particulier, abrogation, Sunna|un chapitre entier sur le mot que son contexte éclaire (11:1, 11:2)|très technique ; exemple pris pour la règle|Q06, Q14|3',
'muwafaqat': 'D|Fondements et finalités|énonce la règle qui manque à Q14 : relier la fin du propos à son début (3:413)|finalité invoquée hors de ses conditions|Q14|2',
'muhalla': 'C|Fiqh zahirite, avis comparés|avis hors des quatre écoles et leurs preuves|avis zahirite pris pour celui de la majorité|Q01, Q04, R12|7',
'fatawa': 'C|Fatwas d’un auteur, tous sujets|longues analyses de cas|22 761 passages : fort risque de bruit ; avis d’un auteur|Q14, Q15|8',
'abdrazzaq': 'A|Avis des Compagnons et des Successeurs|avis anciens avec chaîne|chaîne non jugée ; fin absente|R12, Q04|9',
'taqrib': 'F|Jugement court sur chaque narrateur|degré d’un narrateur, par un savant nommé|homonymes ; juger un hadith d’après un seul narrateur|questions sur une chaîne|10',
'qurtubi': 'B|Règles tirées des versets|lien entre verset et fiqh|109 parties manquantes : absence prise pour un silence|Q14|après, quand il sera complet',
'muyassar': 'B|Sens simple du verset|sens court et moderne|trop court pour une divergence|Q14|après : apport faible',
'ibnkhuzayma': 'A|Recueil retenu par Ibn Khuzayma, titres explicatifs|titres qui concilient des récits|figurer dans le livre pris pour un jugement unanime ; fin absente|R12|après',
'ibnhibban': 'A|Recueil retenu par Ibn Hibban, titres explicatifs|titres qui concilient des récits|même risque ; 53 parties manquantes|R12|après',
'ahmad': 'A|Grand recueil par Compagnon|récits absents des six livres|authentique et faible mêlés, sans jugement|aucune|après : demande un jugement par récit',
'darimi': 'A|Recueil par sujets|récits et avis anciens|degré absent|aucune|après',
'bulugh': 'A|Hadiths des règles, avec sources et remarques|degré donné par Ibn Hajar pour une partie|41 numéros absents ; notes à distinguer du texte|R12|après : numérotation à autoriser',
'riyad': 'H|Hadiths choisis par vertu|sélection et versets par thème|choix d’un auteur pris pour une règle|aucune|après',
'adab': 'H|Bonnes manières|récits sur le comportement|degré absent|aucune|après',
'shamail': 'G|Description du Prophète ﷺ|manière de boire, de manger, de se vêtir|description prise pour une obligation|R12|après',
'nawawi': 'A|Quarante-deux hadiths|court et connu|déjà dans les six livres pour l’essentiel|aucune|inutile pour l’instant',
'tibb': 'G|Médecine tirée de la tradition|partie de Zad al-Ma‘ad|pris pour un conseil médical|R12|non : risque de santé et double emploi',
'bidaya': 'G|Histoire générale|faits et dates|récits faibles rapportés avec les autres|aucune|après',
'qisas': 'G|Récits des prophètes|faits rapportés|récits d’origine biblique|aucune|après',
'ihya': 'H|Éthique et purification|vocabulaire du cœur|récits faibles ; 12 parties manquantes|aucune|non sans contrôle des récits',
'tahawiyya': 'I|Croyance, texte court|formules de base|phrase sans explication|aucune|après, avec relecture',
'wasitiyya': 'I|Croyance, texte court|formules de base|phrase sans explication|aucune|après, avec relecture',
'tawhid': 'I|Unicité, par chapitres|versets et récits par sujet|jugement appliqué à une personne|aucune|non sans relecture',
'luma': 'I|Croyance, texte court|formules de base|phrase sans explication|aucune|après, avec relecture',
'lalikai': 'I|Croyance par les récits|avis anciens|récits non jugés ; 34 numéros et la fin absents|aucune|non sans relecture',
'barbahari': 'I|Croyance, texte court et sévère|position d’un auteur|jugement appliqué à une personne|aucune|non sans relecture',
'mukhtasar': 'B|Tafsir court moderne|déjà affiché dans l’app|droit de le donner à une IA à confirmer|Q14|bloqué par le droit'}
attendus = B['possibles_mais_non_relies'] + B['bloques_par_les_droits']; assert set(A) == set(attendus), set(A) ^ set(attendus); assert len(A) == 32
L = []
for i in sorted(A, key=lambda i: (int(A[i].split('|')[5]) if A[i].split('|')[5].isdigit() else 99, A[i][0], i)):
    g, sp, ut, ri, qu, pr = A[i].split('|'); r = R[i]
    L.append(dict(identifiant=i, titre=T[i], titre_ar=r['titre'], auteur=r['auteur_affiche'], groupe=f'{g} {G[g]}', discipline=r['discipline'], specialite=sp, completude=r['completude'], manques=r['parties_absentes'], passages=P.get(i), edition=r['edition'], edition_imprimee='non identifiée' if r['editeur_scientifique'] == 'inconnu' else r['editeur_scientifique'], droits=f"{r['licence']} ; donner à l’IA : {r['droits']['transmission_ia']}", utilite=ut, risque=ri, questions=qu, ouvert_en_essai='oui (4D.3)' if i in ('zadmaad', 'ilam') else 'non', possible='non' if i == 'mukhtasar' else 'oui', priorite=pr))
json.dump({'note': __doc__, 'compte': {'possedes': B['integres'], 'donnes_a_l_ia_en_essai': 15, 'possibles_non_relies': 31, 'droit_a_confirmer': 1}, 'groupes': dict(Counter(x['groupe'] for x in L if x['possible'] == 'oui')), 'ouvrages': L}, open('docs/qualite/v12/ouvrages-31.json', 'w'), ensure_ascii=False, indent=1)
with open('docs/qualite/v12/ouvrages-31.csv', 'w', newline='') as f: w = csv.DictWriter(f, L[0]); w.writeheader(); w.writerows(L)
t = '| Priorité | Ouvrage | Auteur | Groupe | Complétude | Droit | Utilité | Risque | Questions |\n|---|---|---|---|---|---|---|---|---|\n'
t += ''.join(f"| {x['priorite']} | {x['titre_ar']} (`{x['identifiant']}`) | {x['auteur']} | {x['groupe'][0]} | {'complet' if x['completude'].startswith('complet') else 'incomplet : ' + x['manques'].strip('{}').replace(chr(34), '')} | {x['droits'].split(' ; ')[1].split(': ')[-1]} | {x['utilite']} | {x['risque']} | {x['questions']} |\n" for x in L)
open('docs/qualite/v12/ouvrages-31.md', 'w').write(t); print(len(L), Counter(x['groupe'][0] for x in L))
