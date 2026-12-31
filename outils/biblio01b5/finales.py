"""Dernières mentions (01B.5) : accueil, guides, 14 points de traduction. Peut être relancé, après outils/biblio01b4/enrichir.py. Textes écrits par IA, sans relecture humaine."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]; x = lambda s: json.dumps(s, ensure_ascii=False)
def poser(p, avant, apres):
    a = p.read_text()
    if x(avant) != x(apres): assert a.count(x(avant)) == 1, (p, avant, a.count(x(avant))); p.write_text(a.replace(x(avant), x(apres)))
for l in (R / 'outils/biblio01b5/finales.txt').read_text().splitlines():
    c, desc, juge = l.split('|'); p = R / f'langues/{c}.json'; poser(p, json.loads(p.read_text())['desc'], desc)
    p = R / f'assets/rites/{c}.json'; a = p.read_text(); u = json.loads(a)
    if 'sansJuge' in u['ui']: poser(p, u['ui']['sansJuge'], juge)
    else: a, n = re.subn(r'("selon": "[^"\n]*")', lambda m: f'{m[1]}, "sansJuge": {x(juge)}', a, count=1); assert n == 1, c; p.write_text(a)
    a = p.read_text(); p.write_text(re.sub(r',\s*"Darussalam": "[^"\n]*"', '', a)); json.loads(p.read_text())
S = {'fa': ('با قید', 'دیدن قید', 'این حکم قیدی دارد که منبع ما آن را نگه نداشته است.'), 'hi': ('एक सीमा के साथ', 'सीमा देखें', 'इस फ़ैसले की एक सीमा है जिसे हमारे स्रोत ने नहीं रखा।'), 'bn': ('একটি সীমাবদ্ধতাসহ', 'সীমাবদ্ধতাটি দেখুন', 'এই রায়ে একটি সীমাবদ্ধতা আছে, যা আমাদের উৎস রাখেনি।'),
     'ha': ('tare da taƙaitawa', 'Duba taƙaitawar', 'Wannan hukunci yana da taƙaitawa da tushenmu bai riƙe ba.'), 'sw': ('pamoja na angalizo', 'Ona angalizo hilo', 'Hukumu hii ina angalizo ambalo chanzo chetu hakikulihifadhi.')}
for c, t in S.items():
    p = R / f'assets/livres/textes/{c}.json'; u = json.loads(p.read_text()); [poser(p, u[k], v) for k, v in zip(('avecReserve', 'lireReserve', 'avisReserve'), t)]
    p = R / f'assets/imam/textes/{c}.json'; a = p.read_text(); m = re.sub(r'("reserve": )"[^"\n]*"', lambda m: m[1] + x(t[0]), a, count=1); assert json.loads(m)['reserve'] == t[0]; p.write_text(m)
for c, t in {'fa': 'در مقایسه با چاپی که برای مقایسه به کار رفته، حدود {n}٪ متن‌ها موجود نیست.', 'nl': 'Vergeleken met een andere uitgave ontbreekt ongeveer {n}% van de teksten.', 'ru': 'По сравнению с изданием, взятым для сверки, не хватает около {n} % текстов.', 'sw': 'Takriban {n}% ya maandishi hayapo, ikilinganishwa na chapa nyingine.'}.items():
    p = R / f'assets/livres/textes/{c}.json'; poser(p, json.loads(p.read_text())['manque']['part'], t)
p = R / 'assets/rites/sources.json'; p.write_text(p.read_text().replace(',"p":"Darussalam"', ''))
