"""Garde des jugements de hadiths : rien n'entre dans l'app sous le nom d'un savant sans son étiquette, et une erreur déjà corrigée ne revient pas en silence.
  juger(liste)          une décision par jugement : accepte, reserve (affiché avec sa réserve, jamais seul comme preuve) ou quarantaine, avec ses motifs
  controler(recueil, …) arrête un import si un nom ou une valeur a changé depuis le dernier contrôle (degres-empreintes.json)
Usage : python3 -I outils/bibliotheque/garde_degres.py < jugements.json
Un jugement : recueil, edition, numero, variante, texte, texte_juge, nom_affiche, jugement_en, etiquette_auteur, jugement_ar, source, reference, type.
Contrôle par programme : il ne juge aucun hadith et ne remplace aucune relecture humaine."""
import hashlib, json, pathlib, re, sys
EMPREINTES = pathlib.Path(__file__).resolve().parent / 'degres-empreintes.json'
FUSION = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي', 'ـ': None}); SIGNES = re.compile('[\u064b-\u065f\u0670\u0610-\u061a\u06d6-\u06ed\u200b-\u200f]')
plat = lambda s: ' '.join(re.sub('[^\u0621-\u064a ]', ' ', SIGNES.sub('', s or '').translate(FUSION)).split())
# Qui l'étiquette arabe désigne-t-elle ? Un nom affiché sans ligne ici n'est jamais accepté.
NOMS = {'Al-Albani': 'الالباني', 'Shuaib Al Arnaut': 'الارنووط|الارناووط', 'Zubair Ali Zai': 'زبير', 'Ahmad Muhammad Shakir': 'شاكر', 'Muhammad Muhyi Al-Din Abdul Hamid': 'عبد الحميد', 'Abu Ghuddah': 'ابو? ?غده|ابي غده', 'Muhammad Fouad Abd al-Baqi': 'عبد الباقي', 'Bashar Awad Maarouf': 'بشار', 'At-Tirmidhi': 'الترمذي'}
# Noms que hadith-api et ses copies posent sur des jugements d'al-Albani ou d'at-Tirmidhi. Une autre source, avec étiquette et référence, reste recevable.
RETIRES = {'abudawud': ['Muhammad Muhyi Al-Din Abdul Hamid'], 'tirmidhi': ['Ahmad Muhammad Shakir', 'Bashar Awad Maarouf'], 'nasai': ['Abu Ghuddah'], 'ibnmajah': ['Muhammad Fouad Abd al-Baqi']}; COPIES = re.compile('quranlab|hadith-api|fawazahmed', re.I)
DERNIER = {'abudawud': 5276, 'tirmidhi': 4060, 'nasai': 5768, 'ibnmajah': 4345}
SILENCE = 'سكت عنه'
RESERVE = re.compile(r'دون|الا |سوي|لكن|عدا |والصواب|والمحفوظ|مدرج|بزياد|بلفظ|غير ان|' + SILENCE + r'|ان كان|احتمال|يحتمل|ان شاء الله|المرفوع منه|المرفوع هو|الشطر (?:الاول|الاخير)? ?(?:منه|فقط)|(?:بجمله|جمله) .*فقط|الجمله الاخيره|يصح منه|بعضه|الطرف الاول|باللفظ|بهذا (?:اللفظ|السياق|التمام)|بهذه اللفظه|بغير هذا|وقوله|بقوله|بذكر|بتربيع|بتعشير|روايه .* شاذ|وهو شاذ|وفيه الشذوذ|والصحيح|والمرفوع|حكم المرفوع|ومرفوع|موقوف مرفوع|مرفوعا وموقوفا|وقفه|مخالف|الاصح|اصح من|ينافي|منقطع|معضل|مضطرب|لم يسمع|سنده|السند|صحيح المتن|منكر المتن|ومتنه|بالاسراييليات|اختلاف|الاختلاف|وفقره|من قوله|(?<!و)ليس فيه|وليس فيه|شاذ السهو|منه فقط|فيه منكر|مرفوض|تصحيح حديث')
def sens_ar(v):
    v = plat(v)
    if re.match(r'(?:ليس (?:ب|هو )|لا يصح|لا يثبت|لم يصح|غير صحيح)', v) or re.match(r'(?:ضعيف|منكر|شاذ|موضوع|باطل|لا اصل)', v): return 'faible'
    return 'accepté' if re.match(r'(?:اسناده |حديث )?(?:صحيح|حسن)', v) else 'faible' if re.match(r'اسناده ضعيف', v) else ''
def sens_en(v): return 'faible' if re.search("da.?if|weak|munkar|shadh|ma[wu]d|batil", v or '', re.I) else 'accepté' if re.search('sahih|hasan', v or '', re.I) else ''
def meme_texte(a, b): a, b = set(plat(a).split()), set(plat(b).split()); return bool(a and b) and len(a & b) / min(len(a), len(b)) >= .6

def un(j):
    Q, R = [], []; ar, nom, et = j.get('jugement_ar') or '', j.get('nom_affiche') or '', plat(j.get('etiquette_auteur'))
    if not j.get('source') or not j.get('reference'): Q.append('source ou référence absente')
    n = re.match(r'\d+', str(j.get('numero', '')))
    if j.get('recueil') in DERNIER and not (n and 1 <= int(n[0]) <= DERNIER[j['recueil']]): Q.append('numéro inconnu dans ce recueil')
    if j.get('type') == 'consensus':
        if et and re.search(r'اجمع|اجماع|اتفق', plat(ar)): R.append('accord rapporté par une source nommée : à présenter comme tel, jamais comme un fait établi par l’app')
        else: Q.append('accord général affirmé sans source qui le rapporte')
        return Q, R
    if not nom: Q.append('auteur du jugement absent')
    elif not et: Q.append('aucune étiquette ne dit qui a jugé')
    elif nom not in NOMS or not re.search(NOMS[nom], et): Q.append('l’étiquette nomme une autre personne que le nom affiché')
    if nom in RETIRES.get(j.get('recueil'), []) and COPIES.search(j.get('source') or ''): Q.append('attribution déjà reconnue fausse dans cette base')
    if j.get('texte_juge') and not meme_texte(j.get('texte'), j['texte_juge']): Q.append('le jugement porte sur un autre texte (variante ou édition)')
    p = plat(ar)
    if SILENCE in p: Q.append('le savant s’est tu : il n’y a pas de jugement')
    elif not p: Q.append('jugement original absent')
    else:
        a, e = sens_ar(ar), sens_en(j.get('jugement_en'))
        if a and e and a != e: Q.append('la traduction dit le contraire du jugement original')
        elif not a or not e: Q.append('sens du jugement illisible par programme')
        if RESERVE.search(p): R.append('le jugement original porte une réserve, une condition ou ne vaut que pour une partie')
        elif re.search(r'اسناد', p) and not re.search('isna|sanad', j.get('jugement_en') or '', re.I): R.append('le jugement ne porte que sur la chaîne')
    return Q, R

def juger(liste):
    d = [un(j) for j in liste]; vus = {}
    for j, (q, _) in zip(liste, d):
        if not q and j.get('type') != 'consensus': vus.setdefault((j['nom_affiche'], j['recueil'], str(j['numero']), j.get('variante', ''), plat(j.get('texte'))), []).append((sens_ar(j['jugement_ar']), q))
    for l in vus.values():
        if len({s for s, _ in l}) > 1: [q.append('deux jugements opposés sous le même nom, pour le même texte') for _, q in l]
    return [{'decision': 'quarantaine' if q else 'reserve' if r else 'accepte', 'motifs': q + r} for q, r in d]

def empreinte(lot):
    """{numéro: [[nom, degré], …]} → pour chaque nom, le nombre de degrés et l'empreinte de toutes ses valeurs."""
    par = {}
    for n, l in lot.items():
        for nom, v in l: par.setdefault(nom, []).append(f'{n}={v}')
    return {k: [len(v), hashlib.sha256('\n'.join(sorted(v)).encode()).hexdigest()[:16]] for k, v in sorted(par.items())}

def controler(recueil, lot, reference=None):
    """Rend la liste des écarts avec le dernier import relu. Vide : rien n'a bougé."""
    r = (reference if reference is not None else json.loads(EMPREINTES.read_text()))[recueil]; e = empreinte(lot)
    return [f'nom nouveau : {k}' for k in e if k not in r] + [f'nom disparu : {k}' for k in r if k not in e] + [f'valeurs changées : {k} ({r[k][0]} avant, {e[k][0]} maintenant)' for k in e if k in r and e[k] != r[k]]

def exiger(recueil, lot):
    if x := controler(recueil, lot): sys.exit(f'Import arrêté, {recueil} : ' + ' ; '.join(x) + '. Relire ces écarts (docs/science/biblio-01b1/05_TRACABILITE.md) avant de refaire degres-empreintes.json.')

if __name__ == '__main__': print(json.dumps(juger(json.load(sys.stdin)), ensure_ascii=False))
