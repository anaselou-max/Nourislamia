"""Écrit assets/rites/sources.json : le texte arabe exact de chaque hadith et de chaque verset cité par le guide du Hajj et de la Omra.

Usage : python3 -I outils/rites/extraire.py <hadith.db>
La base vient du paquet npm « hadith » (fichier data/hadith.db), avec la numérotation de sunnah.com. Rien n'est tapé à la main :
chaque extrait est découpé dans la base entre deux repères écrits sans signes. Les versets viennent de assets/coran."""
import html, json, pathlib, re, sqlite3, sys, unicodedata

RACINE = pathlib.Path(__file__).resolve().parents[2]
CORAN = RACINE / 'assets/coran'
LIVRES = {'bukhari': 1, 'muslim': 2, 'nasai': 3, 'abudawud': 10, 'tirmidhi': 30, 'ibnmajah': 38}

# clé : recueil, numéro dans la base, repères (début, fin) de chaque morceau
HADITHS = {
    # Mérite, intention, conditions
    'intention': ('bukhari', '1', [('إنما الاعمال', 'ما نوى')]),
    'pur': ('bukhari', '1521', [('من حج لله', 'ولدته امه')]),
    'expiation': ('bukhari', '1773', [('العمرة إلى العمرة', 'إلا الجنة')]),
    'ramadan': ('muslim', '1256', [('فعمرة في رمضان', 'حجة معي')]),
    'unefois': ('muslim', '1337', [('ايها الناس قد فرض', 'ولما استطعتم')]),
    'exemple': ('muslim', '1297', [('لتاخذوا مناسككم', 'حجتي هذه')]),
    'mahram': ('bukhari', '1862', [('لا تسافر المراة', 'ذي محرم'), ('وامراتي تريد الحج', 'اخرج معها')]),
    # Miqat et ihram
    'miqat': ('bukhari', '1524', [('إن النبي', 'من مكة')]),
    'cinq': ('nasai', '2656', [('وقت رسول الله', 'يلملم')]),
    'ghusl': ('muslim', '1218 a', [('كيف اصنع', 'واحرمي')]),
    'lave_regles': ('muslim', '1213 a', [('إن هذا امر كتبه الله', 'اهلي بالحج')]),
    'lave': ('tirmidhi', '830', [('انه راى النبي', 'واغتسل')]),
    'parfum': ('bukhari', '1539', [('كنت اطيب', 'يطوف بالبيت')]),
    'izar': ('bukhari', '1545', [('انطلق النبي', 'هو واصحابه')]),
    'habits': ('bukhari', '1542', [('لا يلبس القمص', 'او ورس')]),
    'niqab': ('bukhari', '1838', [('ولا تنتقب', 'القفازين')]),
    'monture': ('bukhari', '1552', [('اهل النبي', 'قائمة')]),
    'priere': ('muslim', '1243 a', [('صلى رسول الله', 'بذي الحليفة'), ('ثم ركب راحلته', 'اهل بالحج')]),
    'formule': ('muslim', '1232 a', [('سمعت رسول الله', 'عمرة وحجا')]),
    'condition': ('bukhari', '5089', [('حجي واشترطي', 'حيث حبستني')]),
    'talbiya': ('bukhari', '1549', [('لبيك اللهم لبيك', 'والملك لا شريك لك')]),
    'voix': ('abudawud', '1814', [('اتاني جبريل', 'بالتلبية')]),
    'regles': ('bukhari', '1650', [('افعلي كما يفعل', 'حتى تطهري')]),
    # Interdits
    'mariage': ('muslim', '1409 a', [('لا ينكح المحرم', 'ولا يخطب')]),
    'tete': ('bukhari', '1265', [('ولا تحنطوه', 'ملبيا')]),
    'fidya': ('bukhari', '1814', [('لعلك اذاك', 'انسك بشاة')]),
    'ignorance': ('bukhari', '1536', [('اغسل الطيب', 'في حجتك')]),
    'laver': ('bukhari', '1840', [('ثم حرك راسه', 'يفعل')]),
    'ombre': ('muslim', '1298 a', [('والاخر رافع', 'من الشمس')]),
    # Arrivée et tawaf
    'arrivee': ('bukhari', '1573', [('كان ابن عمر', 'كان يفعل ذلك')]),
    'droite': ('bukhari', '426', [('كان النبي', 'وتنعله')]),
    'mosquee': ('muslim', '713 a', [('إذا دخل احدكم', 'من فضلك')]),
    'ablutions': ('bukhari', '1614, 1615', [('ان اول شىء', 'ثم طاف')]),
    'epaule': ('abudawud', '1884', [('ان رسول الله', 'اليسرى')]),
    'pierre': ('bukhari', '1597', [('إني اعلم', 'ما قبلتك')]),
    'toucher': ('bukhari', '1611', [('رايت رسول الله', 'ويقبله')]),
    'signe': ('bukhari', '1613', [('طاف النبي', 'وكبر')]),
    'depart': ('muslim', '1218 d', [('لما قدم مكة', 'ومشى اربعا')]),
    'ramal': ('bukhari', '1603', [('رايت رسول الله', 'من السبع')]),
    'coins': ('bukhari', '1609', [('لم ار النبي', 'اليمانيين')]),
    'hijr': ('bukhari', '1584', [('سالت النبي', 'قال نعم')]),
    'entrecoins': ('abudawud', '1892', [('سمعت رسول الله', 'عذاب النار')]),
    'parole': ('tirmidhi', '960', [('الطواف حول البيت', 'إلا بخير')]),
    'porte': ('bukhari', '1633', [('شكوت إلى رسول الله', 'وانت راكبة')]),
    # Maqam, Zamzam
    'epaules': ('bukhari', '359', [('لا يصلي احدكم', 'شىء')]),
    'maqam': ('muslim', '1218 a', [('ثم نفذ إلى', 'مصلى'), ('فجعل المقام', 'وبين البيت'), ('كان يقرا في الركعتين', 'الكافرون')]),
    'sourates': ('tirmidhi', '869', [('ان رسول الله', 'الله احد')]),
    'dehors': ('bukhari', '1626', [('فلم تصل', 'خرجت')]),
    'zamzam': ('muslim', '2473 a', [('إنها مباركة', 'طعام طعم')]),
    'boire': ('bukhari', '1637', [('سقيت رسول الله', 'وهو قائم')]),
    'retour_pierre': ('muslim', '1218 a', [('ثم رجع إلى الركن', 'إلى الصفا')]),
    # Sa'y
    'safa': ('muslim', '1218 a', [('فلما دنا من الصفا', 'بدا الله به'), ('فبدا بالصفا', 'وكبره')]),
    'safa_dhikr': ('muslim', '1218 a', [('لا إله إلا الله وحده لا شريك له', 'الاحزاب وحده'), ('ثم دعا بين ذلك', 'ثلاث مرات')]),
    'mains': ('muslim', '1780 a', [('اتى الصفا', 'ان يدعو')]),
    'vallee': ('muslim', '1218 a', [('ثم نزل إلى المروة', 'على الصفا')]),
    'fin_marwa': ('muslim', '1218 a', [('حتى إذا كان اخر', 'على المروة')]),
    'sept': ('bukhari', '1691', [('فاتى الصفا', 'سبعة اطواف')]),
    'hajar': ('bukhari', '3364', [('ففعلت ذلك سبع', 'بينهما')]),
    # Cheveux
    'raser': ('bukhari', '1727', [('اللهم ارحم المحلقين', 'قال والمقصرين')]),
    'cote': ('muslim', '1305 a', [('ان رسول الله', 'ثم الايسر')]),
    'femmes': ('abudawud', '1985', [('ليس على النساء', 'التقصير')]),
    'levee': ('bukhari', '1731', [('امر اصحابه', 'او يقصروا')]),
    'raccourcir': ('bukhari', '1691', [('ومن لم يكن منكم اهدى', 'ليهل بالحج')]),
    # Hajj : formes, 8, 9
    'formes': ('bukhari', '1562', [('فمنا من اهل', 'يوم النحر')]),
    'tamattu': ('bukhari', '1568', [('احلوا من إحرامكم', 'بها متعة')]),
    'mina': ('muslim', '1218 a', [('فلما كان يوم التروية', 'طلعت الشمس')]),
    'labbayk_hajj': ('bukhari', '1570', [('قدمنا مع رسول الله', 'لبيك بالحج')]),
    'deux': ('bukhari', '1655', [('صلى رسول الله', 'من خلافته')]),
    'chemin': ('bukhari', '1659', [('كيف كنتم تصنعون', 'المكبر فلا ينكر عليه')]),
    'arafat': ('muslim', '1218 a', [('حتى إذا زاغت الشمس', 'فخطب الناس'), ('ثم اذن ثم اقام', 'بينهما شيئا')]),
    'station': ('muslim', '1218 a', [('واستقبل القبلة فلم يزل', 'غاب القرص')]),
    'nombre': ('muslim', '1288 a', [('جمع رسول الله', 'العشاء ركعتين')]),
    'tanim': ('bukhari', '1784', [('ان النبي صلى الله عليه وسلم امره', 'من التنعيم')]),
    'bismillah': ('muslim', '1966 d', [('ويقول باسم الله', 'والله اكبر')]),
    'toute': ('muslim', '1218 c', [('ووقفت ها هنا وعرفة', 'وجمع كلها موقف')]),
    'leve': ('nasai', '3011', [('كنت رديف النبي', 'يديه يدعو')]),
    'coeur': ('nasai', '3016', [('الحج عرفة', 'تم حجه')]),
    'jeune': ('bukhari', '1988', [('ان ناسا تماروا', 'فشربه')]),
    'affranchi': ('muslim', '1348', [('ما من يوم', 'يوم عرفة')]),
    'dhikr': ('bukhari', '6403', [('من قال لا إله', 'عشر رقاب')]),
    # Muzdalifa
    'calme': ('bukhari', '1671', [('ايها الناس عليكم', 'بالإيضاع')]),
    'muzdalifa': ('muslim', '1218 a', [('حتى اتى المزدلفة', 'بينهما شيئا'), ('ثم اضطجع', 'باذان وإقامة')]),
    'machar': ('muslim', '1218 a', [('حتى اتى المشعر الحرام', 'تطلع الشمس')]),
    'avant_soleil': ('bukhari', '1684', [('وان النبي', 'ان تطلع الشمس')]),
    'faibles': ('bukhari', '1676', [('وكان عبد الله بن عمر', 'ما بدا لهم'), ('ارخص في اولئك', 'رسول الله صلى الله عليه وسلم')]),
    'cailloux': ('ibnmajah', '3029', [('امثال هؤلاء', 'في الدين')]),
    'muhassir': ('muslim', '1218 a', [('حتى اتى بطن محسر', 'فحرك قليلا')]),
    # 10 : stèle, sacrifice, cheveux, tawaf
    'jusqua': ('bukhari', '1685', [('ان النبي', 'رمى الجمرة')]),
    'place': ('bukhari', '1749', [('انه حج مع', 'سورة البقرة')]),
    'takbir': ('muslim', '1218 a', [('حتى اتى الجمرة التي', 'حصى الخذف')]),
    'sans_arret': ('bukhari', '1751', [('ثم يرمي جمرة', 'ولا يقف عندها')]),
    'soir': ('bukhari', '1735', [('رميت بعد', 'لا حرج')]),
    'heure': ('muslim', '1299 b', [('رمى رسول الله', 'زالت الشمس')]),
    'sept_part': ('muslim', '1318 a', [('نحرنا مع رسول الله', 'والبقرة عن سبعة')]),
    'egorger': ('bukhari', '5565', [('ضحى النبي', 'صفاحهما')]),
    'deleguer': ('muslim', '1218 a', [('ثم اعطى عليا', 'في هديه')]),
    'manger': ('bukhari', '1719', [('كلوا وتزودوا', 'وتزودنا')]),
    'ordre': ('bukhari', '1736', [('لم اشعر فحلقت', 'افعل ولا حرج')]),
    'ifada': ('muslim', '1218 a', [('ثم ركب رسول الله صلى الله عليه وسلم فافاض', 'بمكة الظهر')]),
    'sansramal': ('abudawud', '2001', [('ان النبي', 'افاض فيه')]),
    'saihajj': ('bukhari', '1572', [('فإذا فرغنا من المناسك', 'تم حجنا')]),
    'unsai': ('bukhari', '1638', [('واما الذين جمعوا', 'طوافا واحدا')]),
    'mouton': ('bukhari', '1572', [('الشاة تجزي', 'تجزي')]),
    'levee2': ('bukhari', '1691', [('ونحر هديه', 'حرم منه')]),
    'safiyya': ('bukhari', '1757', [('حاضت', 'فلا إذا')]),
    'seau': ('muslim', '1218 a', [('فاتى بني عبد المطلب', 'على زمزم'), ('فناولوه دلوا', 'فشرب منه')]),
    # 11-13, adieu
    'nuits': ('bukhari', '1634', [('استاذن العباس', 'فاذن له')]),
    'zenith': ('bukhari', '1746', [('كنا نتحين', 'رمينا')]),
    'trois': ('bukhari', '1751', [('انه كان يرمي الجمرة الدنيا', 'يفعله')]),
    'jours': ('muslim', '1141 a', [('ايام التشريق', 'وشرب')]),
    'adieu': ('muslim', '1327', [('لا ينفرن احد', 'بالبيت')]),
    'dispense': ('bukhari', '1755', [('امر الناس', 'عن الحائض')]),
    'medine': ('bukhari', '1189', [('لا تشد الرحال', 'الاقصى')]),
    'retour': ('bukhari', '1797', [('ان رسول الله', 'الاحزاب وحده')]),
}
VERSETS = ['2:125', '2:158', '2:196', '2:197', '2:198', '2:201', '2:203', '3:97', '5:95', '22:29', '22:36', '48:27']

# Ce que l'on dit : découpé de la même façon dans le hadith cité
PAROLES = {
    'omra': ('muslim', '1232 a', [('لبيك عمرة', 'عمرة')]),
    'condition': ('bukhari', '5089', [('اللهم محلي', 'حبستني')]),
    'talbiya': HADITHS['talbiya'],
    'entrer': ('muslim', '713 a', [('اللهم افتح لي', 'رحمتك')]),
    'sortir': ('muslim', '713 a', [('اللهم إني اسالك', 'من فضلك')]),
    'takbir': ('muslim', '379', [('الله اكبر', 'الله اكبر')]),
    'coins': ('abudawud', '1892', [('ربنا اتنا', 'عذاب النار')]),
    'maqam': ('muslim', '1218 a', [('واتخذوا من مقام', 'مصلى')]),
    'safa': ('muslim', '1218 a', [('إن الصفا والمروة', 'شعائر الله'), ('ابدا بما', 'بدا الله به')]),
    'dhikr': ('muslim', '1218 a', [('لا إله إلا الله وحده لا شريك له', 'الاحزاب وحده')]),
    'hajj': ('bukhari', '1570', [('لبيك اللهم لبيك بالحج', 'لبيك بالحج')]),
    'arafat': ('bukhari', '6403', [('لا إله إلا الله وحده', 'شىء قدير')]),
    'egorger': ('muslim', '1966 d', [('باسم الله', 'اكبر')]),
    'retour': ('bukhari', '1797', [('لا إله إلا الله', 'الاحزاب وحده')]),
}
# Fautes de frappe de la base : une voyelle ou une virgule mal placée. Le mot reste le même ; la bonne forme est celle des autres recueils.
CORRECTIONS = {
    'عَلَى كَلِّ شَىْءٍ': 'عَلَى كُلِّ شَىْءٍ',              # Muslim 1218 ; voir Bukhari 1797 et 6403
    'وَلاَ يُنْكَحُ وَلاَ يَخْطُبُ': 'وَلاَ يُنْكِحُ وَلاَ يَخْطُبُ',   # Muslim 1409 ; voir Nasa'i 2842, Ibn Majah 1966, Bulugh al-Maram 733
    'الإِخْلاَصِْ:': 'الإِخْلاَصِ:',                       # Tirmidhi 869
    'أَنَّ أَوَّلَ، شَىْءٍ': 'أَنَّ أَوَّلَ شَىْءٍ',               # Bukhari 1614
}

NFC = lambda x: unicodedata.normalize('NFC', x)            # l'ordre des signes sur une lettre ne change ni le texte ni l'affichage
SIGNES = re.compile('[\u0640\u064b-\u065f\u0670]')


def nu(s):
    return SIGNES.sub('', s).translate(str.maketrans('أآٱ', 'ااا'))


def net(s):
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))
    s = re.sub('[\u200e\u200f"“”]', ' ', s).replace('ـ', '-')
    s = re.sub(r'- *((?:رضى|عليه)[^-]{3,30}?) *-', r'\1', s)
    return NFC(re.sub(r'\s+', ' ', re.sub(r' +([.،:؟)}])', r'\1', re.sub(r'([({]) +', r'\1', s))).strip())


def couper(texte, debut, fin, cle):
    """Le morceau de texte entre deux repères, avec tous ses signes."""
    plat, place = [], []
    for i, c in enumerate(texte):
        d = nu(c)
        if d and not (d == ' ' and plat and plat[-1] == ' '):
            plat.append(d); place.append(i)
    plat = ''.join(plat); sans = re.sub('[.،:؟!{}()]', '\u0001', plat)
    motif = lambda m: re.compile(r'(?<![\u0621-\u064a])' + '[\u0001 ]+'.join(map(re.escape, nu(m).split())) + r'(?![\u0621-\u064a])')
    a = motif(debut).search(sans)
    if not a: sys.exit(f'{cle} : début introuvable « {debut} »\n{texte}')
    b = motif(fin).search(sans, a.start())
    if not b: sys.exit(f'{cle} : fin introuvable « {fin} »\n{texte}')
    j = place[b.end() - 1] + 1
    while j < len(texte) and SIGNES.match(texte[j]): j += 1
    m = texte[place[a.start()]:j].strip()
    for x, y in ('{}', '()'): m += y * (m.count(x) - m.count(y))
    return m


def hadiths(base, liste):
    c = sqlite3.connect(f'file:{base}?mode=ro', uri=True); sortie = {}
    for cle, (livre, numero, morceaux) in liste.items():
        r = c.execute('select * from hadith_content where c1=? and c4=?', (LIVRES[livre], numero)).fetchall()
        if len(r) != 1: sys.exit(f'{cle} : {livre} {numero} trouvé {len(r)} fois')
        r = r[0]; texte = net(' '.join(x or '' for x in r[7:10]))
        for faux, juste in CORRECTIONS.items(): texte = texte.replace(NFC(faux), NFC(juste))
        anglais = c.execute('select c7 from hadith_en_content where c0=?', (r[1],)).fetchone()
        degre = (r[14] or '') + ' ' + ((anglais or [''])[0] or '')
        d = 'sahih' if re.search('صحيح|Sahih', degre) else 'hasan' if re.search('حسن|Hasan', degre) else sys.exit(f'{cle} : degré « {degre} »')
        s = {'r': livre, 'n': re.sub(r',.*| [a-z]$', '', numero), 'ar': ' … '.join(couper(texte, *m, cle) for m in morceaux)}
        u = numero.replace(' ', '') if livre == 'muslim' else s['n']
        if u != s['n']: s['u'] = u
        if livre not in ('bukhari', 'muslim'):
            s['d'] = d      # « Darussalam » est un éditeur : le degré reste, sans nom, et la fiche dit que son auteur n'est pas établi
            if re.search('الألباني|Albani', degre): s['p'] = 'Al-Albani'
            elif 'Darussalam' not in degre: sys.exit(f'{cle} : juge « {degre} »')
        sortie[cle] = s
    return sortie


def versets():
    ix = json.loads((CORAN / 'index.json').read_text()); debuts, n = [], 0
    for s in ix['sourates']: debuts.append(n); n += s['v']
    lire = lambda dossier: [json.loads(f.read_text()) for f in sorted((CORAN / dossier).glob('*.json'))]
    # Texte arabe : les lignes du mushaf mises bout à bout, puis coupées aux numéros de verset
    suite = ' '.join(l for b in lire('texte') for p in b for l in p if l[0] not in '#*')
    arabe = [re.sub(r'[\s۞]+', ' ', x).strip() for x in re.split(r'[\u0660-\u0669]+', suite)]
    trad = {l: [v for b in lire(l) for p in b for v in p] for l in ('fr', 'en', 'es', 'pt')}
    sortie = {}
    for v in VERSETS:
        s, a = map(int, v.split(':')); i = debuts[s - 1] + a - 1
        t = {l: re.sub(r'\[\d+\]', '', (x[i][0] if isinstance(x[i], list) else x[i])).strip() for l, x in trad.items()}
        t['es'] = re.sub(r'^\d+[.,] ', '', t['es'])
        sortie[v] = {'ar': arabe[i], **t}
    return sortie


if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    paroles = {k: v['ar'].replace(' … ', '\n') for k, v in hadiths(sys.argv[1], PAROLES).items()}
    noms = json.loads((CORAN / 'index.json').read_text())['traductions']
    o = {'hadiths': hadiths(sys.argv[1], HADITHS), 'paroles': paroles, 'versets': versets(), 'traducteurs': {l: noms[l]['nom'] for l in ('fr', 'en', 'es', 'pt')}}
    f = RACINE / 'assets/rites/sources.json'; f.parent.mkdir(exist_ok=True)
    f.write_text(json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '\n')
    print(len(o['hadiths']), 'hadiths,', len(o['versets']), 'versets,', f.stat().st_size, 'octets')
