"""Écrit assets/imam/hadiths.json.gz (recueil des hadiths qu'un prêche peut citer) et assets/imam/formules.json.

Usage : python3 -I outils/imam/hadiths.py <hadith.db> <dossier>
  hadith.db : paquet npm « hadith » (data/hadith.db), numérotation de sunnah.com ; il sépare la chaîne et le texte.
  dossier   : info.json (degrés, avec le nom de chaque savant) et ara-<recueil>.json, du dépôt fawazahmed0/hadith-api, version 1.
Rien n'est tapé à la main. Un hadith n'entre que si tout est certain ; au moindre doute, il est laissé de côté :
  • la chaîne est complète et finit par une parole du Prophète ﷺ (« … قال رسول الله ﷺ ») : le texte est donc la sienne ;
  • al-Bukhari et Muslim : hadiths à chaîne complète, jugés authentiques par la base ;
  • les quatre Sunan : al-Albani le juge authentique ou bon, et aucun autre savant de la liste ne le juge faible ;
    les deux bases doivent donner le même texte sous le même numéro."""
import collections, gzip, json, pathlib, re, sqlite3, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'bibliotheque')); import garde_degres as G      # noms reconnus faux dans hadith-api : jamais réécrits

RACINE = pathlib.Path(__file__).resolve().parents[2]
LIVRES = {1: 'bukhari', 2: 'muslim', 10: 'abudawud', 30: 'tirmidhi', 3: 'nasai', 38: 'ibnmajah'}
SIGNES = re.compile('[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed]')
BONS = {'Sahih', 'Hasan', 'Hasan Sahih', 'Sahih Isnaad', 'Hasan Isnaad', 'Hasan Sahih Isnaad', 'Sahih Mutawatir', 'Sahih Lighairihi', 'Hasan Lighairihi', 'Sahih Li Ghairihi', 'Hasan Li Ghairihi'}
DOUTE = re.compile(r"da.?if|weak|munkar|mawd|shadh|maqtu|mu?a?w?quf|mursal|maalool|ma'?lul|batil|fabricat|munqati|very|without|except", re.I)
PRIERE = 'صلي الله عليه وسلم'
QUI = r'(?:رسول الله|النبي|نبي الله|ابو القاسم|ابي القاسم)'
FINS = [re.compile(x) for x in (
    rf'(?:^| )(?:قال|فقال|وقال|يقول)(?: لي| لنا| له| لها| لهم)? {QUI} {PRIERE}$',
    rf'(?:^| )(?:عن|ان|سمعت|سمع|سمعنا|سمعا|كان) {QUI} {PRIERE}(?: انه)?(?: كان)? (?:قال|يقول)$',
    rf'(?:^| )عن {QUI} {PRIERE}$')]
DEBUT = re.compile(r'^و?(?:حدثن|اخبرن|انبان)')

# Paroles du Prophète ﷺ qui ouvrent les deux prêches, et invocations : découpées entre deux repères écrits sans signes
FORMULES = {
    'taqwa': ('abudawud', '4607', 'أوصيكم بتقوى الله', 'بتقوى الله'),
    'louange': ('muslim', '868', 'إن الحمد لله نحمده', 'عبده ورسوله'),
    'parole': ('muslim', '867 a', 'اما بعد فإن خير الحديث', 'بدعة ضلالة'),
    'salut': ('bukhari', '3370', 'اللهم صل على محمد', 'حميد مجيد اللهم بارك على محمد وعلى ال محمد كما باركت على إبراهيم وعلى ال إبراهيم إنك حميد مجيد'),
    'pardon': ('muslim', '484 d', 'سبحان الله وبحمده', 'واتوب اليه'),
    'guidee': ('muslim', '2721 a', 'اللهم إني اسالك الهدى', 'والغنى'),
    'religion': ('muslim', '2720', 'اللهم اصلح لي ديني', 'من كل شر'),
    'ame': ('muslim', '2722', 'اللهم ات نفسي تقواها', 'وليها ومولاها'),
    'aide': ('abudawud', '1522', 'اللهم اعني على ذكرك', 'وحسن عبادتك'),
    'misericorde': ('bukhari', '834', 'اللهم اني ظلمت', 'الغفور الرحيم'),
}
# Ce que les hadiths disent du prêche lui-même (écran « Règles du prêche »)
REGLES = {
    'deux': ('muslim', '862 a', 'كانت للنبي', 'ويذكر الناس'),
    'court': ('muslim', '869', 'إن طول صلاة الرجل', 'من البيان سحرا'),
    'voix': ('muslim', '867 a', 'كان رسول الله', 'منذر جيش'),
    'silence': ('bukhari', '934', 'إذا قلت لصاحبك', 'فقد لغوت'),
}

# Hadiths très cités que la base n'a pas séparés de leur chaîne, ou qu'une remarque de rapporteur suit : passage découpé entre deux repères relus un par un.
# Les règles de degré restent les mêmes ; seuls les doutes de découpage et de numéro sont levés ici.
CHOISIS = {
    'bukhari:10': ('المسلم من سلم', 'ما نهى الله عنه'), 'bukhari:481': ('إن المؤمن للمؤمن', 'يشد بعضه بعضا'), 'bukhari:1410': ('من تصدق بعدل تمرة', 'مثل الجبل'),
    'bukhari:1469': ('ما يكون عندي من خير', 'وأوسع من الصبر'), 'bukhari:2697': ('من أحدث في أمرنا', 'فهو رد'), 'bukhari:5027': ('خيركم من تعلم', 'وعلمه'), 'bukhari:5641, 5642': ('ما يصيب المسلم', 'من خطاياه'),
    'bukhari:5971': ('جاء رجل إلى رسول الله', 'ثم أبوك'), 'muslim:55 a': ('الدين النصيحة', 'المسلمين وعامتهم'), 'muslim:93 a': ('من مات لا يشرك', 'شيئا دخل النار'), 'muslim:102': ('أفلا جعلته فوق الطعام', 'فليس مني'),
    'muslim:233a': ('الصلاة الخمس', 'ما لم تغش الكبائر'), 'muslim:234a': ('ما من مسلم يتوضأ', 'وجبت له الجنة'), 'muslim:251a': ('ألا أدلكم على ما يمحو', 'فذلكم الرباط'), 'muslim:1015': ('أيها الناس إن الله طيب', 'فأنى يستجاب لذلك'),
    'muslim:1599 a': ('إن الحلال بين', 'ألا وهي القلب'), 'muslim:1631': ('إذا مات الإنسان', 'يدعو له'), 'muslim:1893 a': ('من دل على خير', 'أجر فاعله'), 'muslim:2553 a': ('البر حسن الخلق', 'يطلع عليه الناس'),
    'muslim:2564 a': ('لا تحاسدوا', 'دمه وماله وعرضه'), 'muslim:2577 a': ('يا عبادي إني حرمت', 'فلا يلومن إلا نفسه'), 'abudawud:4607': ('أوصيكم بتقوى الله', 'وكل بدعة ضلالة'),
    'bukhari:50': ('كان النبي', 'يعلم الناس دينهم'), 'bukhari:1166': ('إذا هم أحدكم بالأمر', 'ويسمي حاجته'), 'bukhari:6116': ('أن رجلا قال للنبي', 'فردد مرارا قال لا تغضب'),
    'muslim:2589': ('أتدرون ما الغيبة', 'فقد بهته'), 'abudawud:2148': ('سألت رسول الله', 'اصرف بصرك'), 'tirmidhi:2307': ('أكثروا ذكر', 'هاذم اللذات'),
    'abudawud:4941': ('الراحمون يرحمهم', 'من في السماء'), 'tirmidhi:2377': ('ما لي وما للدنيا', 'ثم راح وتركها'),
    'tirmidhi:2398': ('الأنبياء ثم الأمثل', 'ما عليه خطيئة'), 'tirmidhi:2485': ('أيها الناس أفشوا السلام', 'الجنة بسلام'), 'tirmidhi:2516': ('يا غلام إني أعلمك', 'وجفت الصحف'),
}
# Écartés à la main, après audit : parole d'un autre que le Prophète ﷺ, texte coupé, ou réserve d'at-Tirmidhi lui-même
ECARTES = {'tirmidhi:970', 'tirmidhi:1299', 'tirmidhi:2270', 'nasai:1140', 'tirmidhi:629', 'tirmidhi:1074', 'tirmidhi:1270', 'tirmidhi:1312', 'tirmidhi:1524', 'tirmidhi:3525'}
COMMENTAIRE = re.compile('قال ابو (?:عيسي|عبد الله|داود)|حديث حسن|حديث صحيح|والعمل علي|احتج|الشافعي|وقد روي|بهذا الاسناد')
# Remarque de rapporteur glissée dans la parole
REMARQUE = re.compile('(?:^| )(?:يريد|يعني|اراه|احسبه|لا ادري|ادري اقال|قال شعبه|قال سفيان|قال وكيع|الراوي|فلا ادري|شك فلان)(?: |$)')
# Peines, combats et versets de guerre, propos sur d'autres communautés : authentiques, mais ils demandent l'explication d'un savant. L'imam les trouve en cherchant ; l'IA ne les propose jamais
MANUEL = re.compile('اليهود|يهودي|النصاري|نصراني|اهل الكتاب|المشركين|اقتل|فاقتل|يقتل|القتل|قاتل|نقاتل|السيف|السيوف|عنقه|الرجم|يرجم|فاجلد|جلد|تقطع|يقطع|الجزيه|الجزية|الدجال|الخوارج|اضيق|الردة|دينه فاق|النساء اكثر اهل النار|ناقصات')


def propre(s):
    s = re.sub('[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]', '', s or '')
    return re.sub(r'\s+([.،؛:!؟])', r'\1', re.sub(r'\s+', ' ', s)).strip(' .،"')


def nu(s):
    s = SIGNES.sub('', s)
    return re.sub(r' +', ' ', re.sub('[^\u0621-\u064a ]', ' ', s.translate(str.maketrans('أإآٱى', 'ااااي')))).strip()


def couper(texte, debut, fin):
    """Rend le passage de texte qui va de debut à fin, repérés sans signes ni ponctuation."""
    lettres, places = [], []
    for i, c in enumerate(texte):
        for x in nu(c) if c.strip() else ' ':
            if x != ' ' or (lettres and lettres[-1] != ' '):
                lettres.append(x); places.append(i)
    plat = ''.join(lettres); d, f = nu(debut), nu(fin); a = plat.find(d); b = plat.find(f, a)
    assert a >= 0 and b >= 0, (debut, fin, plat[:300])
    j = places[b + len(f) - 1] + 1
    while j < len(texte) and SIGNES.match(texte[j]): j += 1
    return propre(texte[places[a]:j])


TENU = re.compile(rf'^(?:(?:رضي الله (?:عنه|عنها|عنهما|عنهم)|قال|انه|انها|ان|عن|سمعت|سمع|كان|يقول|{QUI}|{PRIERE}|لي|لنا)(?: |$))*$')


def compagnon(chaine):
    """Le nom qui précède la dernière mention du Prophète ﷺ. Rien, si un autre mot s'intercale : il pourrait y avoir quelqu'un entre les deux."""
    s = re.sub(r' +', ' ', SIGNES.sub('', chaine).replace('ـ', ' ').replace('رضى', 'رضي'))
    d = [m.end() for m in re.finditer(r'(?:^|[ ،])عن (?!النبي|رسول|نبي)', s)]
    if not d: return ''
    mots = re.findall(r'[^ ،:.]+|،', s[d[-1]:]); nom = []
    for i, m in enumerate(mots):
        if m == '،' or nu(m) in ('رضي', 'قال', 'ان', 'انه', 'انها', 'عن', 'سمعت', 'سمع', 'يقول'): break
        nom.append(m)
    else: return ''
    n = ' '.join(nom)
    if not 1 <= len(nom) <= 5 or not TENU.match(nu(' '.join(mots[len(nom):]))) or re.search('ابيه|جده|جدته|امه|عمه|رجل|بعض|النبي|رسول', nu(n)): return ''
    return re.sub('^أبي ', 'أبو ', re.sub('^ابن ', 'ابن ', n))


# Noms que la base n'écrit pas toujours pareil : simple transcription du nom arabe lu dans la chaîne
# Relu nom par nom. Un nom absent d'ici n'est pas affiché : la chaîne complète reste donnée.
LATIN = {'أبو هريرة': 'Abu Hurayra', 'عائشة': "'A'isha", 'أبو ذر': 'Abu Dharr', 'أم سلمة': 'Umm Salama', 'عبد الله بن عمرو': "'Abdullah ibn 'Amr", 'أبو بكرة': 'Abu Bakra', 'أبو قتادة': 'Abu Qatada',
         'سمرة بن جندب': 'Samura ibn Jundub', 'رافع بن خديج': "Rafi' ibn Khadij", 'سعيد بن زيد': "Sa'id ibn Zayd", 'أبو الدرداء': "Abu ad-Darda'", 'النعمان بن بشير': "an-Nu'man ibn Bashir", 'أبو أمامة': 'Abu Umama',
         'معاذ بن جبل': "Mu'adh ibn Jabal", 'أبو أيوب الأنصاري': 'Abu Ayyub al-Ansari', 'حذيفة': 'Hudhayfa', 'جرير بن عبد الله': "Jarir ibn 'Abdillah", 'عمر بن الخطاب': "'Umar ibn al-Khattab", 'عثمان بن عفان': "'Uthman ibn 'Affan", 'ثوبان': 'Thawban', 'سهل بن سعد': "Sahl ibn Sa'd",
         'عبد الله بن مغفل': "'Abdullah ibn Mughaffal", 'عبد الله بن المغفل': "'Abdullah ibn Mughaffal", 'أبو طلحة': 'Abu Talha', 'علي بن أبي طالب': "'Ali ibn Abi Talib", 'علي': "'Ali ibn Abi Talib", 'عامر بن ربيعة': "'Amir ibn Rabi'a",
         'أبو مسعود الأنصاري': "Abu Mas'ud al-Ansari", 'أبو مسعود البدري': "Abu Mas'ud al-Badri", 'سعد بن أبي وقاص': "Sa'd ibn Abi Waqqas", 'حكيم بن حزام': 'Hakim ibn Hizam', 'شداد بن أوس': 'Shaddad ibn Aws', 'عمرو بن عبسة': "'Amr ibn 'Abasa",
         'المقدام بن معديكرب': "al-Miqdam ibn Ma'dikarib", 'أم كرز': 'Umm Kurz', 'عبد الله بن عباس': "'Abdullah ibn 'Abbas", 'أبو شريح الخزاعي': "Abu Shurayh al-Khuza'i", 'أبو قتادة الأنصاري': 'Abu Qatada al-Ansari', 'سلمان بن عامر الضبي': "Salman ibn 'Amir ad-Dabbi",
         'سلمان بن عامر': "Salman ibn 'Amir", 'سلمة بن قيس': 'Salama ibn Qays', 'عمران بن الحصين': "'Imran ibn al-Husayn", 'عمران بن حصين': "'Imran ibn al-Husayn", 'عبد الله بن زيد المازني': "'Abdullah ibn Zayd al-Mazini", 'البراء بن عازب': "al-Bara' ibn 'Azib",
         'مالك بن الحويرث': 'Malik ibn al-Huwayrith', 'صهيب': 'Suhayb', 'أم عطية': "Umm 'Atiyya", 'عرفجة': "'Arfaja", 'عبد الرحمن بن عوف': "'Abd ar-Rahman ibn 'Awf", 'فضالة بن عبيد': "Fadala ibn 'Ubayd", 'زيد بن خالد': 'Zayd ibn Khalid',
         'بسرة بنت صفوان': 'Busra bint Safwan', 'أبو بردة بن نيار': 'Abu Burda ibn Niyar', 'خريم بن فاتك': 'Khuraym ibn Fatik', 'أبو جحيفة': 'Abu Juhayfa', 'محمد بن حاطب': 'Muhammad ibn Hatib', 'عروة بن أبي الجعد': "'Urwa ibn Abi al-Ja'd",
         'عبد الله بن الزبير': "'Abdullah ibn az-Zubayr", 'أسامة بن شريك': 'Usama ibn Sharik', 'جندب بن عبد الله': "Jundub ibn 'Abdillah", 'جابر بن عبد الله الأنصاري': "Jabir ibn 'Abdillah al-Ansari", 'سهل بن حنيف': 'Sahl ibn Hunayf',
         'ابن عمر': "Ibn 'Umar", 'عبد الله بن عمر': "Ibn 'Umar", 'ابن عباس': "Ibn 'Abbas", 'أنس بن مالك': 'Anas ibn Malik', 'أنس': 'Anas ibn Malik', 'جابر': "Jabir ibn 'Abdillah", 'جابر بن عبد الله': "Jabir ibn 'Abdillah",
         'أبو سعيد الخدري': "Abu Sa'id al-Khudri", 'أبو سعيد': "Abu Sa'id al-Khudri", 'أبو موسى': "Abu Musa al-Ash'ari", 'أبو موسى الأشعري': "Abu Musa al-Ash'ari", 'عبادة بن الصامت': "'Ubada ibn as-Samit", 'أبو مسعود': "Abu Mas'ud al-Badri",
         'عبد الله بن مسعود': "Ibn Mas'ud", 'ابن مسعود': "Ibn Mas'ud", 'عقبة بن عامر': "'Uqba ibn 'Amir", 'عقبة بن عامر الجهني': "'Uqba ibn 'Amir al-Juhani", 'عدي بن حاتم': "'Adi ibn Hatim", 'أسامة بن زيد': 'Usama ibn Zayd',
         'سهل بن سعد الساعدي': "Sahl ibn Sa'd as-Sa'idi", 'زيد بن خالد الجهني': 'Zayd ibn Khalid al-Juhani', 'المغيرة بن شعبة': "al-Mughira ibn Shu'ba", 'عبد الرحمن بن سمرة': "'Abd ar-Rahman ibn Samura", 'أبو أيوب': 'Abu Ayyub al-Ansari',
         'عمر': "'Umar ibn al-Khattab", 'ثابت بن الضحاك': 'Thabit ibn ad-Dahhak', 'جابر بن سمرة': 'Jabir ibn Samura', 'العباس بن عبد المطلب': "al-'Abbas ibn 'Abd al-Muttalib", 'جبير بن مطعم': "Jubayr ibn Mut'im", 'أبى بن كعب': "Ubayy ibn Ka'b",
         'المسور بن مخرمة': 'al-Miswar ibn Makhrama', 'أبو مالك الأشعري': "Abu Malik al-Ash'ari", 'كعب بن عجرة': "Ka'b ibn 'Ujra", 'زيد بن ثابت': 'Zayd ibn Thabit', 'أم حبيبة': 'Umm Habiba', 'سلمان الفارسي': 'Salman al-Farisi',
         'عروة البارقي': "'Urwa al-Bariqi", 'أبو مرثد الغنوي': 'Abu Marthad al-Ghanawi', 'عمرو بن العاص': "'Amr ibn al-'As", 'زيد بن أرقم': 'Zayd ibn Arqam', 'معاوية بن أبي سفيان': "Mu'awiya ibn Abi Sufyan", 'معاوية': "Mu'awiya ibn Abi Sufyan",
         'حذيفة بن اليمان': 'Hudhayfa ibn al-Yaman', 'الزبير بن العوام': "az-Zubayr ibn al-'Awwam", 'سفيان بن أبي زهير': 'Sufyan ibn Abi Zuhayr', 'عبد الله بن مغفل المزني': "'Abdullah ibn Mughaffal al-Muzani",
         'طارق بن عبد الله المحاربي': "Tariq ibn 'Abdillah al-Muharibi", 'عياض بن حمار': "'Iyad ibn Himar", 'أبو أمامة الباهلي': 'Abu Umama al-Bahili', 'أبو ثعلبة الخشني': "Abu Tha'laba al-Khushani",
         'عبد الله بن أبي أوفى': "'Abdullah ibn Abi Awfa", 'زينب الثقفية': 'Zaynab ath-Thaqafiyya'}
SUITE = re.compile(r'^(?:$|(?:قال |و)?(?:وفي الباب|في الباب|ابو عيسي|هذا حديث|وهذا حديث))')


def main():
    base, dossier = sqlite3.connect(sys.argv[1]), pathlib.Path(sys.argv[2])
    info = json.loads((dossier / 'info.json').read_text())
    chapitres = {(c, float(l), float(n)): propre(t) for c, l, n, t in base.execute('select collection_id,book_id,id,title from chapter')}
    sortie, bilan = [], collections.Counter()
    for col, livre in LIVRES.items():
        degres, autre = {}, {}
        if col > 2:
            degres = {str(h['arabicnumber']): h['grades'] for h in info[livre]['hadiths']}
            autre = {str(h['arabicnumber']): h['text'] for h in json.loads((dossier / f'ara-{livre}.json').read_text())['hadiths']}
        if col == 2:                                                             # Muslim : le numéro doit porter le même texte dans les deux bases
            autre = collections.defaultdict(list); glisse = set()
            for h in json.loads((dossier / 'ara-muslim.json').read_text())['hadiths']:
                if 'arabicnumber' in h: autre[str(h['arabicnumber']).split('.')[0]].append(set(nu(h['text']).split()))
            # Un numéro seul qui n'est qu'une variante du précédent trahit un numéro décalé : lui et ses voisins sont écartés
            for n, *x in base.execute('select c4,c6,c7,c8 from hadith_content where c1=2'):
                x = nu(' '.join(y or '' for y in x))
                if re.fullmatch(r'\d+', n or '') and len(x.split()) < 60 and re.search('بهذا الاسناد|بمثله|مثل حديث|نحو حديث', x): glisse |= set(range(int(n) - 3, int(n) + 4))
            print('Muslim, numéros écartés autour de', sorted(glisse)[3::7])
        for lv, ch, n, chaine, texte, suite, arabe in base.execute('select c2,c3,c4,c6,c7,c8,c13 from hadith_content where c1=? order by id', (col,)):
            bilan[livre, 'lus'] += 1
            c, t, plat = propre(chaine), propre(texte), nu(chaine or '')
            if not DEBUT.match(plat) or not any(f.search(plat) for f in FINS): continue
            if not 5 <= len(t.split()) <= 95 or re.search('["{}\\[\\]]', texte) or re.search('حدثن|اخبرن|صلي الله عليه وسلم|(?:^| )(?:يعني|شك|مثله|نحوه|بمثل)(?: |$)', nu(t)): continue
            if not SUITE.match(nu(suite or '')): continue                       # un rapporteur ajoute quelque chose : le texte est peut-être coupé
            if COMMENTAIRE.search(plat) or REMARQUE.search(nu(t)): bilan[livre, 'remarque ou commentaire'] += 1; continue
            if col <= 2:
                if (arabe or '').strip() != 'صحيح': continue
                if col == 2:
                    m, a = re.match(r'(\d+)(?: [a-z]{1,2})?$', n), set(nu(t).split())
                    if not m or int(m[1]) in glisse or not any(len(a & b) >= .9 * len(a) for b in autre.get(m[1], [])): bilan[livre, 'numéro incertain'] += 1; continue
                g = []
            else:
                l = degres.get(n, []); albani = [x['grade'] for x in l if x['name'] == 'Al-Albani']
                if len(albani) != 1 or albani[0] not in BONS or any(DOUTE.search(x['grade']) for x in l): continue
                if col == 10 and not re.match(r'(صحيح|حسن)( صحيح)?( الإسناد| لغيره)? \(الألباني\)\s*$', arabe or ''): continue
                a, b = set(nu(t).split()), set(nu(autre.get(n, '')).split())
                if len(a & b) < .9 * len(a): bilan[livre, 'numéro incertain'] += 1; continue
                g = sorted(([x['name'], x['grade']] for x in l if x['name'] not in G.RETIRES[livre] and (x['name'] == 'Al-Albani' or x['grade'] in BONS)), key=lambda x: x[0] != 'Al-Albani')
            ici = compagnon(chaine)
            k = chapitres.get((col, float(lv or 0), float(ch or 0)), '')
            if not re.fullmatch(r'\d{1,4}[a-z]{0,2}', n.replace(' ', '')): bilan['numéro double'] += 1; continue
            sortie.append({'i': f"{livre}:{n.replace(' ', '')}", 'c': c, 't': t, 'g': g, 'r': [ici, ''], 'k': re.sub('^ب[\u064b-\u0652]*ا[\u064b-\u0652]*ب[\u064b-\u0652]* ', '', k)[:160]})
            bilan[livre, 'gardés'] += 1
    codes = {v: k for k, v in LIVRES.items()}
    for cle, (d, f) in CHOISIS.items():
        livre, n = cle.split(':'); (lv, ch, c, t, avis), = base.execute('select c2,c3,c6,c7,c13 from hadith_content where c1=? and c4=?', (codes[livre], n)).fetchall()
        g = []
        if codes[livre] > 2:
            l = [x for h in info[livre]['hadiths'] if str(h['arabicnumber']) == n for x in h['grades']]; a = [x['grade'] for x in l if x['name'] == 'Al-Albani']
            if len(a) != 1 or a[0] not in BONS or any(DOUTE.search(x['grade']) for x in l): print('degré refusé', cle, l); continue
            g = sorted(([x['name'], x['grade']] for x in l if x['name'] not in G.RETIRES[livre] and (x['name'] == 'Al-Albani' or x['grade'] in BONS)), key=lambda x: x[0] != 'Al-Albani')
        else: assert (avis or '').strip() == 'صحيح', cle
        tout = propre((c or '') + ' ' + t); m = propre(re.sub(r'\s*["{}]\s*', ' ', couper(tout, d, f))); i = f"{livre}:{n.split(',')[0].replace(' ', '')}"
        chaine = propre(tout[:tout.index(couper(tout, d, f)[:12])]).rstrip(' "')
        sortie = [h for h in sortie if h['i'] != i] + [{'i': i, 'c': chaine, 't': m, 'g': g, 'r': [compagnon(chaine), ''], 'k': re.sub('^ب[\u064b-\u0652]*ا[\u064b-\u0652]*ب[\u064b-\u0652]* ', '', chapitres.get((codes[livre], float(lv or 0), float(ch or 0)), ''))[:160]}]
    sortie = [h for h in sortie if h['i'] not in ECARTES]
    for h in sortie:
        if MANUEL.search(nu(h['t'])): h['m'] = 1
    for h in sortie: a = h['r'][0]; h['r'] = [a, LATIN[a]] if a in LATIN else ['', '']
    vus = collections.Counter(h['i'] for h in sortie); sortie = [h for h in sortie if vus[h['i']] == 1]

    def piece(livre, n, d, f):
        (c, t), = base.execute('select c6,c7 from hadith_content where c1=? and c4=?', (codes[livre], n)).fetchall()
        g = []
        if codes[livre] > 2:                       # hors des deux Sahih : al-Albani doit l'avoir jugé authentique ou bon, sans avis contraire
            l = [x for h in info[livre]['hadiths'] if str(h['arabicnumber']) == n for x in h['grades']]; g = [[x['name'], x['grade']] for x in l if x['name'] == 'Al-Albani']
            assert len(g) == 1 and g[0][1] in BONS and not any(DOUTE.search(x['grade']) for x in l), (livre, n, l)
        return {'i': f"{livre}:{n.replace(' ', '')}", 't': couper(propre((c or '') + ' ' + t), d, f), 'g': g}
    formules = {'formules': {k: piece(*v) for k, v in FORMULES.items()}, 'regles': {k: piece(*v) for k, v in REGLES.items()}}
    (RACINE / 'assets/imam').mkdir(exist_ok=True)
    for h in sortie: h['g'] = []                       # les degrés sont posés, et le contrôle fait, par publier-degres.mjs
    brut = json.dumps(sortie, ensure_ascii=False, separators=(',', ':')).encode()
    (RACINE / 'assets/imam/hadiths.json.gz').write_bytes(gzip.compress(brut, 9, mtime=0))
    subprocess.run(['node', str(RACINE / 'outils/bibliotheque/publier-degres.mjs'), '--remplir'], check=True)
    (RACINE / 'assets/imam/formules.json').write_text(json.dumps(formules, ensure_ascii=False, indent=1) + '\n')
    for k, v in sorted(bilan.items(), key=str): print(k, v)
    print(len(sortie), 'hadiths,', len(brut) // 1024, 'ko,', sum(1 for h in sortie if h.get('m')), 'jamais proposés par l\'IA, nom du compagnon :', sum(1 for h in sortie if h['r'][0]), 'arabe,', sum(1 for h in sortie if h['r'][1]), 'latin')


main()
