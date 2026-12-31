"""Complète les fiches scientifiques (01B.4) : champs demandés, textes des 20 langues, corrections. Peut être relancé.
Usage : python3 outils/biblio01b4/enrichir.py   après outils/biblio01b/appliquer.py. Textes écrits par IA, sans relecture humaine (textes.txt)."""
import json, pathlib, re, sys
sys.dont_write_bytecode = True; R = pathlib.Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R / 'outils/biblio01b')); from appliquer import ETATS, ecrire
CLES = 'nature nBase nChoix nChoixFiqh nTafsir nAbrege nComm nCompare nCroyance nRecueil parIA appart portee zahiri verificateur maison dateEd volumes recension provNum provTrad tradAuto limites corrections cEtat cTitre cDegres sansCorr'.split()
NATURES = [('choix de hadiths jur', 'nChoixFiqh'), ('choix de hadiths', 'nChoix'), ('commentaire du Coran', 'nTafsir'), ('commentaire', 'nComm'), ('droit comparé', 'nCompare'), ('recueil de croyance', 'nCroyance'), ('recueil de hadiths', 'nRecueil'), ('abrégé', 'nAbrege'), ('texte principal abrégé', 'nAbrege'), ('texte principal', 'nBase')]
for l in (R / 'outils/biblio01b4/textes.txt').read_text().splitlines():
    c, *t = l.split('|'); desc = t.pop(); assert len(t) == len(CLES), c
    p = R / f'assets/livres/textes/{c}.json'; a = p.read_text(); d = json.loads(a); d['sci'].update(zip(CLES, t)); ecrire(p, d, a)
    p = R / f'langues/{c}.json'; a = p.read_text(); v = json.loads(a)['mDesc']
    if not v.startswith(desc): x = lambda s: json.dumps(s, ensure_ascii=False); assert a.count(x(v)) == 1, c; p.write_text(a.replace(x(v), x(desc + ('' if c.startswith('zh') else ' ') + v)))
# Contresens trouvés à la relecture : « degré non établi » s'y lisait « hadith non authentique » (ثابت), ou « probable » s'y lisait « lien »
REPRISES = {'imam': {'probable': {'bn': 'সম্ভবত তাঁর রায়'}, 'degreInconnu': {'ar': 'الدرجة غير محددة عندنا', 'ur': 'درجہ ہمارے ہاں متعین نہیں', 'fa': 'درجه نزد ما مشخص نیست', 'hi': 'दर्जा हमारे यहाँ तय नहीं', 'bn': 'মান আমাদের কাছে নির্ধারিত নেই', 'sw': 'daraja halijabainishwa kwetu', 'ha': 'ba mu san darajar ba', 'de': 'Grad bei uns nicht festgestellt'}},
            'livres': {'nonEtabli': {'sw': 'Daraja la hadithi hii halijabainishwa katika hifadhi yetu. Tafadhali angalia marejeo ya kitaalamu.', 'ha': "Ba a san darajar wannan hadisi ba a ma'ajiyarmu. Ku duba littattafan ƙwararru."}, 'avisEcartes': {'ar': 'لا تُعرض بعض الأحكام لأن نسبتها إلى قائلها لم تتأكد عندنا.'}, 'avisProbable': {'bn': 'সম্ভবত তাঁর রায়'}, 'manque': {'en': 'About {n}% of the texts are missing, compared with a comparison edition.'}}}
for d_, T in REPRISES.items():
    for k, o in T.items():
        for c, t in o.items():
            p = R / f'assets/{d_}/textes/{c}.json'; a = p.read_text(); d = json.loads(a)
            if k == 'manque': d['manque']['part'] = t
            else: assert k in d; d[k] = t
            ecrire(p, d, a)
# « Les 82 sources intégrées » laissait croire que tous les textes sont dans l'app : même formule que le bandeau, déjà dans les 20 langues
for p in sorted((R / 'langues').glob('*.json')):
    a = p.read_text(); d = json.loads(a)
    if 'mTitle' in d: p.write_text(a.replace(f'"mTitle": {json.dumps(d["mTitle"], ensure_ascii=False)}', f'"mTitle": {json.dumps(d["status"], ensure_ascii=False)}'))
p = R / 'assets/livres/fiches.json'; F = json.loads(p.read_text()); JOUR = '2026-12-31'
for i, o in F['ouvrages'].items():
    o['nat'] = next(k for m, k in NATURES if o['nature'].startswith(m)); o['app'] = 'maliki' if i == 'bidayamujtahid' else o['ecole']; o['por'] = 'compare' if i == 'bidayamujtahid' else o['ecole']
    corr = [c for c, si in (('cDegres', i in ('abudawud', 'tirmidhi', 'nasai', 'ibnmajah')), ('cEtat', any(k in ETATS.get(i, {}) for k in ('e', 'q', 'ne'))), ('cTitre', i == 'bidayamujtahid')) if si]; o['corr'] = [[JOUR, c] for c in corr]
    c = o.get('comp') or {}
    if m := re.match(r'(.*?)\s*سنة النشر:\s*(.*)$', c.get('maison', '')): c['maison'] = m[1]; c.setdefault('date', m[2])
F['note'] = F['note'].split(' Complété')[0] + ' Complété par outils/biblio01b4/enrichir.py : nat nature, app école de l’auteur, por périmètre, corr corrections.'
p.write_text('{"note":' + json.dumps(F['note'], ensure_ascii=False) + ',"ouvrages":{\n' + ',\n'.join(json.dumps(i) + ':' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) for i, x in F['ouvrages'].items()) + '\n}}\n'); print(len(F['ouvrages']), 'fiches')
