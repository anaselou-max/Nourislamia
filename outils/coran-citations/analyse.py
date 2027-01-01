"""CORAN 04 — étape 1 : place, contexte et alignement des 2 422 passages. python3 outils/coran-citations/analyse.py <dossier des sources> <sortie.json>
La sortie contient des extraits : elle reste hors du dépôt."""
import csv, hashlib, multiprocessing, sys
sys.dont_write_bytecode = True
from commun import *
REGISTRE = R + '/docs/science/coran-03c/priorites-coran-04.csv'
HADITH = re.compile('النبي|رسول الله|ﷺ|عليه السلام|صلى الله عليه|عليه الصلاة')
CORAN = re.compile('قال الله|قال تعالى|قوله|يقول الله|قول الله|الآية|تعالى|عز وجل|جل ثناؤه|كتاب الله|القرآن|سبحانه')
LECTURE = re.compile('قرأ|قراءة|القراءات|القراء|القرأة|يقرأ|قرئ|قراءات|مصحف|حرف عبد|حرف أبي|بالتاء|بالياء|نسخت')
def places(f):
    """Dans quel passage du bloc tombe chaque position."""
    t, D, i, r = livre(f), json.JSONDecoder(), 1, []
    while i < len(t):
        while i < len(t) and t[i] in ', \n': i += 1
        if i >= len(t) or t[i] == ']': break
        o, j = D.raw_decode(t, i); r.append((i, j, o)); i = j
    return r
def noms_sourates(m):
    d = {lettres(n).removeprefix('سوره').replace('ه', 'ة'): i + 1 for i, n in enumerate(m.sourates)}
    return lambda x: d.get(re.sub('^سور[ةه]', '', lettres(x)).replace('ه', 'ة'))
def un(l):
    f, p = l['fichier'], int(l['position']); t = livre(f); x = re.match(r'﴿([^﴾{}"]{8,})﴾|\{([^{}"]{8,})\}', t[p:]); brut, fin = x[1] or x[2], p + x.end()
    assert hashlib.sha256(brut.encode()).hexdigest()[:16] == l['empreinte']
    avant, apres = t[max(0, p - 260):p], t[fin:fin + 260]; r = re.match(r'[\s"،,.؛:]{0,6}[\[(]\s*(?:سورة\s+)?([\u0621-\u064a\u064b-\u0652 ]{2,22})\s*[:،/]?\s*(?:الآية\s*)?([\d٠-٩]{1,3})(?:\s*[-–،,]\s*([\d٠-٩]{1,3}))?', apres); voulu, cite = None, ''
    if r and NOMS(r[1]): s, a = NOMS(r[1]), int(r[2]); b = int(r[3]) if r[3] and a < int(r[3]) < a + 40 else a; voulu = {(s, k) for k in range(a, b + 1)}; cite = f'{s}:{a}' + (f'-{b}' if b > a else '')
    i = next((o for a, b, o in places_(f) if a <= p < b), None); s, v = map(int, l['verset_proche'].split(':')); tafsir = l['livre'] in ('tabari', 'baghawi', 'sadi', 'ibnkathir', 'muyassar', 'mukhtasar')
    if tafsir and not voulu and re.match(r'\d+:\d+', str(i[0])): a, b = map(int, i[0].split('~')[0].split('-')[0].split(',')[0].split(':')); voulu = {(a, b)}
    co, pas = M.rapprocher(brut, voulu)
    return dict(id=l['identifiant'], livre=l['livre'], fichier=f, position=p, longueur=x.end(), passage=str(i[0]), genre=i[1], brut=brut, avant=avant, apres=apres, reference_imprimee=cite, ancien_verset=l['verset_proche'], cout=round(co, 2), pas=[[w, q, k] for _, w, q, k in pas])
def places_(f, c={}):
    if f not in c: c[f] = places(f)
    return c[f]
if __name__ == '__main__':
    emp = {l['identifiant']: l['empreinte_du_passage'] for l in csv.DictReader(open(R + '/docs/science/coran-03b/registre-passages.csv', encoding='utf8'))}
    L = [{**l, 'empreinte': emp[l['identifiant']]} for l in csv.DictReader(open(REGISTRE, encoding='utf8'))]; L.sort(key=lambda l: (l['fichier'], int(l['position'])))
    M = Mushaf(sys.argv[1]); NOMS = noms_sourates(M)      # avant la division du travail : une erreur arrête tout
    with multiprocessing.get_context('fork').Pool(os.cpu_count()) as P: S = P.map(un, L, chunksize=20)
    json.dump(S, open(sys.argv[2], 'w', encoding='utf8'), ensure_ascii=False); print(len(S), 'passages,', len({s['id'] for s in S}), 'identifiants distincts')
