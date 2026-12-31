"""Écrit le registre universitaire. Usage : python3 outils/biblio01/universites.py    (sans réseau)
Ne reprend que des pages ouvertes et lues ; un résultat de recherche non ouvert n'y entre pas."""
from collections import Counter
from commun import *
U = 'https://drive.uqu.edu.sa/_/'
DOCT = U + 'colshria/files/توصيف مقررات الماجستير/توصيف برنامج ومقررات الدكتوراة/توصيف مقررات فقه دكتوراه (1).pdf'
LYCEE = 'https://azhar.eg/details-multi-portal/ArtMID/3500/ArticleID/18081/تعرف-على-الكتب-العربية-والشرعية-المقررة-على-المرحلة-الثانوية-بالأزهر'
P, S = 'référence principale', 'référence secondaire'
# livres absents de l'app, relevés dans les mêmes documents : ouvrage, statut, cours, page
ABS = [('doctorat de fiqh', 'non indiquée', DOCT, 'fiqh', 'كتب الفقهاء (FIQH7005)', 29, P, ['بدائع الصنائع', 'فتح القدير', 'مواهب الجليل', 'الحاوي', 'النوادر والزيادات']), ('doctorat de fiqh', 'non indiquée', DOCT, 'fiqh', 'التعارض والترجيح (FIQH7007)', 41, P, ['بدائع الصنائع']), ('doctorat de fiqh', 'non indiquée', DOCT, 'fiqh', 'تطبيقات النقد (FIQH7008)', 48, P, ['روضة الطالبين', 'حاشية ابن عابدين', 'الإنصاف', 'الذخيرة']),
       ('licence Coran et Sunna', '1446 H', U + 'qsudwhm/files/aalom-alhdyth-2.pdf', 'terminologie du hadith', 'علوم الحديث 2 (QS2204)', 7, S, ['التقييد والإيضاح', 'نكت ابن حجر', 'فتح المغيث', 'تدريب الراوي']), ('licence Coran et Sunna', 'non relevée', U + 'qsudwhm/files/mkhtlf-alhdyth.pdf', 'conciliation des hadiths', 'مختلف الحديث (QS4218)', 11, P, ['تأويل مختلف الحديث']), ('licence Coran et Sunna', 'non relevée', U + 'qsudwhm/files/mkhtlf-alhdyth.pdf', 'conciliation des hadiths', 'مختلف الحديث (QS4218)', 11, S, ['اختلاف الحديث', 'شرح مشكل الآثار'])]


def main():
    O = {x['identifiant']: x for x in json.load(open(SORTIE + '/ouvrages.json', encoding='utf-8'))}; R = []
    def a(**k): R.append({**k, 'url': k['url'].replace(' ', '%20')})
    for x in lire('docs/science/usages-universitaires.json'):
        c, k = x['cadre'], x['categorie']; az = 'Azhar' in c; an = re.search(r'(1\d{3}) H', c)
        a(etablissement='Mosquée al-Azhar' if az else 'Umm al-Qura', faculte='programme public de la mosquée' if az else 'Da‘wa et fondements de la religion' if re.search('hadith|croyance|Coran', c) else 'Charia', diplome='aucun' if az else re.sub('^Umm al-Qura, ', '', c).split(',')[0], discipline=O[x['ouvrage']]['discipline'], cours=x['cours'], ouvrage=O[x['ouvrage']]['titre_arabe'], dans_l_app='texte' if O[x['ouvrage']]['texte_present'] == 'oui' else 'fiche', statut='manuel demandé' if k.startswith('1 livre') else P if k[0] == '1' else 'lecture publique' if k[0] == '4' else S, annee=an.group(1) + ' H' if an else 'non indiquée', page=x['page'], url=x['lien'], consultation='29 ou 30/12/2026')
    for d, an, l, di, co, p, s, T in ABS:
        for t in T: a(etablissement='Umm al-Qura', faculte='Charia' if 'fiqh' in d else 'Da‘wa et fondements de la religion', diplome=d, discipline=di, cours=co, ouvrage=t, dans_l_app='absent', statut=s, annee=an, page=p, url=l, consultation='29 ou 30/12/2026')
    for t, di in (('الاختيار', 'fiqh hanafite'), ('الشرح الصغير', 'fiqh malikite'), ('الإقناع', 'fiqh chaféite'), ('الروض المربع', 'fiqh hanbalite'), ('جوهرة التوحيد', 'croyance')): a(etablissement='Al-Azhar, lycées', faculte='enseignement secondaire', diplome='secondaire azharite, pas l’université', discipline=di, cours='non indiqué', ouvrage=t, dans_l_app='absent', statut='manuel demandé', annee='page du 16/09/2017', page='page web', url=LYCEE, consultation='29/12/2026')
    for t in ('مختصر خليل', 'الرسالة (ابن أبي زيد)'): a(etablissement='Enseignement traditionnel, Afrique de l’Ouest (Wangara)', faculte='sans objet', diplome='sans objet', discipline='fiqh malikite', cours='sans objet', ouvrage=t, dans_l_app='fiche' if 'زيد' in t else 'absent', statut='texte fondamental selon une étude historique, pas un programme', annee='étude ; fichier de 2012', page=21, url='https://books.codesria.org/index.php/pub/en/catalog/download/84/585/1484?inline=1', consultation='30/12/2026')
    ecrire('universites.json', R); ecrire_csv('universites.csv', R); print(len(R), Counter(r['statut'] for r in R), Counter(r['dans_l_app'] for r in R)); return R


if __name__ == '__main__': main()
