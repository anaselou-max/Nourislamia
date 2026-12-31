"""Écrit le document 04 et son registre. Usage : python3 outils/biblio01/disciplines.py    (sans réseau)
« Possédé » vérifié dans le registre ; importance des manques : avis d'une IA."""
from documents import *
# discipline, livres possédés, incomplets, lacune (forte, moyenne, faible), manque principal, conséquence
L30 = [
 ('Coran', 'mushaf Hafs, 6 236 versets, traductions QuranEnc', '', 'faible', 'aucun', 'texte sûr ; une seule lecture'),
 ('Tafsir', 'mukhtasar muyassar sadi ibnkathir tabari baghawi qurtubi', 'sadi ibnkathir tabari baghawi qurtubi', 'moyenne', 'al-Qurtubi après la sourate 5 ; exégèses d’autres traditions (Ibn ‘Atiyya, ar-Razi)', 'rayon proche d’une seule famille d’exégèse ; avis juridiques absents dès la sourate 6'),
 ('Sciences du Coran', '', '', 'forte', 'al-Itqan ; al-Burhan', 'règles de traduction du Coran non sourcées (Q13)'),
 ('Causes de révélation', '', '', 'forte', 'al-Wahidi (fiche)', 'seulement ce que les tafsirs en disent'),
 ('Lectures coraniques', '', '', 'forte', 'an-Nashr', 'l’app ne doit rien expliquer sur les lectures au-delà de leur existence'),
 ('Hadith', 'bukhari muslim abudawud tirmidhi nasai ibnmajah malik ahmad darimi ibnkhuzayma ibnhibban abdrazzaq bulugh nawawi riyad', 'tirmidhi ahmad ibnkhuzayma ibnhibban abdrazzaq bulugh riyad', 'moyenne', 'actes du Prophète ﷺ non donnés à l’IA ; al-Bayhaqi, al-Hakim, Ibn Abi Shayba', 'une interdiction peut arriver sans le récit qui la nuance (R12, Q03)'),
 ('Commentaires de hadiths', '', '', 'forte', 'Fath al-Bari ; Sharh Muslim ; al-Istidhkar', 'l’IA lit un récit sans son explication'),
 ('Terminologie du hadith', 'nukhba ibnsalah', '', 'moyenne', 'Fath al-Mughith ou Tadrib ar-Rawi', '« authentique par renfort » jamais défini (R05, Q07, Q08)'),
 ('Critique des transmetteurs', 'taqrib', '', 'moyenne', 'Tahdhib al-Kamal ; Mizan (fiches)', 'une ligne par rapporteur, sans débat'),
 ('Défauts cachés', '', '', 'forte', 'Ibn Abi Hatim ; ad-Daraqutni ; al-‘Ilal d’at-Tirmidhi', 'l’app ne peut pas dire pourquoi un récit est jugé défectueux'),
 ('Recherche des sources (takhrij)', '', '', 'forte', 'at-Talkhis al-Habir ; Nasb ar-Raya ; al-Maqasid', 'formules répandues sans jugement (R07)'),
 ('Conciliation des textes', '', '', 'moyenne', 'at-Tahawi ; Ibn Qutayba', 'cas traités dans Zad al-Ma‘ad, ouvert en essai seulement'),
 ('Fiqh hanafite', 'mabsut', '', 'moyenne', 'Radd al-Muhtar ; al-Hidaya (fiche)', 'exposé d’un juriste pris pour l’avis retenu'),
 ('Fiqh malikite', 'malik', '', 'forte', 'ad-Dardir et ad-Dasuqi ; Khalil ; ar-Risala (fiche)', 'aucun livre d’école : avis tirés d’un comparatif (Q01)'),
 ('Fiqh chaféite', 'umm', '', 'moyenne', 'al-Minhaj et al-Majmu‘ (fiches)', 'avis de l’imam pris pour l’avis de l’école (Q11)'),
 ('Fiqh hanbalite', 'mughni', 'mughni', 'moyenne', 'Kashshaf al-Qina‘ ; parties absentes d’al-Mughni', 'rien sur la prière (Q04)'),
 ('Fiqh comparé', 'bidayamujtahid mughni muhalla', 'mughni', 'faible', 'al-Ifsah ; Ibn al-Mundhir', 'comparaisons possibles, sans avis retenu'),
 ('Fondements du droit', 'risalashafii muwafaqat ilam', '', 'moyenne', 'Rawdat an-Nazir', 'livres présents, fermés à l’IA (Q14)'),
 ('Maximes juridiques', '', '', 'forte', 'as-Suyuti (fiche) ; Ibn Rajab', 'maximes citées sans livre dédié'),
 ('Finalités', 'muwafaqat', '', 'faible', 'Qawa‘id al-Ahkam', 'un seul auteur ; fermé à l’IA'),
 ('Divergences entre savants', 'bidayamujtahid', '', 'moyenne', 'Raf‘ al-Malam ; Ibn al-Mundhir', 'causes des divergences peu expliquées ; consensus non vérifiable'),
 ('Croyance', 'tahawiyya wasitiyya luma tawhid barbahari lalikai', 'lalikai', 'moyenne', 'textes ash‘arites et maturidites', 'rayon surtout athari : une seule tradition présentée comme toutes'),
 ('Biographie prophétique', 'zadmaad shamail bidaya', '', 'moyenne', 'Ibn Hisham (fiche)', 'récit suivi seulement dans une histoire générale'),
 ('Histoire islamique', 'bidaya', '', 'moyenne', 'at-Tabari ; Ibn Khaldun', 'un seul historien'),
 ('Biographies des savants', 'taqrib', '', 'forte', 'Siyar A‘lam an-Nubala’', 'dates et portraits des savants non sourcés'),
 ('Éthique et spiritualité', 'ihya adab riyad', 'ihya riyad', 'moyenne', '12 livres de l’Ihya’ ; al-‘Iraqi pour ses hadiths', 'l’Ihya’ cite des récits faibles sans avertissement ici'),
 ('Langue arabe et lexicographie', '', '', 'forte', 'al-Misbah al-Munir ; Lisan al-‘Arab', 'sens des mots laissé à l’IA ; le dictionnaire de « Apprendre » n’est pas classique'),
 ('Héritage', '', '', 'forte', 'ar-Rahbiyya et son commentaire', 'calculs sans livre dédié (Q16)'),
 ('Transactions commerciales', '', '', 'forte', 'normes AAOIFI ; décisions de l’académie', 'base ancienne seulement (Q15)'),
 ('Questions contemporaines', '', '', 'forte', 'décisions de l’Académie internationale du fiqh', 'injections, inhalateurs, vente en ligne : aucun texte (Q05, Q15)')]


def ecrire_04():
    assert len(L30) == 30; ids = {x['identifiant']: x for x in O}; R = []
    for d, pos, inc, g, m, c in L30:
        P_ = [i for i in pos.split() if i in ids]; I = [i for i in inc.split()]; assert all(i in P_ and ids[i]['statut'] == 3 for i in I), (d, I)
        R.append({'discipline': d, 'possedes': P_ or (pos if d == 'Coran' else 'aucun livre dédié'), 'incomplets': I or 'aucun', 'ia_en_essai': [i for i in P_ if i in IA_ESSAI] or ('par numéro de verset' if d == 'Coran' else 'aucun'), 'ia_en_ligne': [i for i in P_ if i in IA_LIGNE] or ('par numéro de verset' if d == 'Coran' else 'aucun'), 'lacune': g, 'manque_principal': m, 'consequence': c})
    ecrire_csv('disciplines.csv', R); ecrire('disciplines.json', R); j = lambda v: ', '.join(v) if isinstance(v, list) else v; k = Counter(r['lacune'] for r in R)
    md('04_CARTOGRAPHIE_DES_30_DISCIPLINES.md', '04. Cartographie des 30 disciplines', f'''
**{k['forte']} lacunes fortes, {k['moyenne']} moyennes, {k['faible']} faibles.** Livres présents : *[vérifié dans les données]*. Poids des lacunes et conséquences : *[avis d'une IA]*.

« Lacune forte » : aucun livre dédié avec son texte, ou, pour le fiqh malikite, aucun livre d'école au-delà du Muwatta'.

''' + table(['Discipline', 'Texte possédé', 'Incomplets', 'IA, en essai', 'IA, en ligne', 'Lacune', 'Manque principal', 'Conséquence'], [[r['discipline'], j(r['possedes']), j(r['incomplets']), j(r['ia_en_essai']), j(r['ia_en_ligne']), r['lacune'], r['manque_principal'], r['consequence']] for r in R]) + '''
## Les lacunes qui pèsent le plus
1. **Questions contemporaines et contrats** : aucun texte d'aujourd'hui. L'app doit le dire, pas adapter seule un texte ancien.
2. **Commentaires, défauts cachés, recherche des sources** : on a les récits, presque rien pour les comprendre ou les juger.
3. **Fiqh malikite** : la première école du Maghreb et d'Afrique de l'Ouest est la moins bien servie.
4. **Sciences du Coran, causes de révélation, lectures** : aucun livre dédié.
5. **Héritage** : un calcul faux a des effets réels ; aucun livre dédié.

## Un déséquilibre à connaître
Croyance et exégèse viennent surtout d'une même famille savante. Rien d'ash'arite ni de maturidite avec son texte. Ce n'est pas une faute d'un livre : c'est un choix de fait, que l'app ne dit pas. À faire examiner par des personnes de traditions différentes.

Le livre le plus proche peut exister sans être lu par l'IA : fondements et finalités sont dans ce cas.
''')
    print(k)


if __name__ == '__main__': ecrire_04()
