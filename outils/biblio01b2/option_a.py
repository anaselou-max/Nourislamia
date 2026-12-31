"""Construit l'OPTION A, le correctif minimal, à partir de la version en ligne : seulement ce qui corrige un nom, un degré ou une réserve visible, et ce que l'IA reçoit.
Et les trois phrases de « consensus » sans source. Laisse de côté : états des livres, fiches scientifiques, « Sources et références », descriptions, réglage d'al-Mukhtasar.
Usage : git worktree add --detach <dossier> 1174944 && python3 outils/biblio01b2/option_a.py <dossier>. Ne pousse et ne publie rien."""
import json, pathlib, re, shutil, subprocess, sys
B = pathlib.Path(__file__).resolve().parents[2]; A = pathlib.Path(sys.argv[1]).resolve(); assert A != B
for f in ('attributions-hadith.js', 'attributions-donnees.js', 'assets/livres/reserves.json', 'imam-document.js', 'api/_imam.js', 'api/imam.js', 'outils/bibliotheque/garde_degres.py', 'outils/bibliotheque/importer.py', 'outils/imam/hadiths.py'): shutil.copy(B / f, A / f)
def remplacer(f, *paires):
    s = (A / f).read_text()
    for a, b in paires: assert s.count(a) == 1, (f, a[:70], s.count(a)); s = s.replace(a, b)
    (A / f).write_text(s)
def ligne(f, debut): return next(l for l in (B / f).read_text().splitlines() if debut in l)
s = (A / 'livres.js').read_text(); i = s.index('const degres = '); j = s.index('\n', i); neuf = ligne('livres.js', 'const degres = arabe'); neuf = neuf[neuf.index('const degres = '):]; s = s[:i] + neuf + s[j:]
imp = ligne('livres.js', "from './attributions-hadith.js'"); k = s.index('import '); s = s[:k] + imp + '\n' + s[k:]; res = ligne('livres.js', 'let reserves = {}'); m = s.index('const feuille = '); s = s[:m] + res + '\n' + s[m:]
a = 'const e = F.edition(v.id), x = await F.sommaire(v.id), arabe = e.g;'; assert s.count(a) == 1; s = s.replace(a, "const e = F.edition(v.id), [x] = await Promise.all([F.sommaire(v.id), e.g === 'h' && lesReserves()]), arabe = e.g;"); (A / 'livres.js').write_text(s)
css = [l for l in (B / 'livres.css').read_text().splitlines() if l.startswith(('.lv-degres p', '.lv-reserve'))]; (A / 'livres.css').write_text((A / 'livres.css').read_text().rstrip('\n') + '\n' + '\n'.join(css) + '\n')
remplacer('outils/deployer.py', ("'livres.js', ", "'livres.js', 'attributions-hadith.js', 'attributions-donnees.js', "))
h = (B / 'index.html').read_text(); d = h.index("  const b={...x,tr:{...x.tr},ancienne:true}"); f = h.index('  requestAnimationFrame', d); t = (A / 'index.html').read_text(); g = t.index('  const d=addAI({...x,tr:x.tr||{},ancienne:true})'); e = t.index('  requestAnimationFrame', g); (A / 'index.html').write_text(t[:g] + h[d:f] + t[e:])
def cles(f, L):
    p = A / f; a = p.read_text(); x = json.loads(a); y = json.loads((B / f).read_text()); x.update({k: y[k] for k in L})
    for o in (dict(indent=2), dict(indent=1), dict(separators=(',', ':')), dict()):
        for fin in ('', '\n'):
            if json.dumps(json.loads(a), ensure_ascii=False, **o) + fin == a: return p.write_text(json.dumps(x, ensure_ascii=False, **o) + fin)
    raise SystemExit(f)
for p in sorted((A / 'assets/livres/textes').glob('*.json')):
    cles(f'assets/livres/textes/{p.name}', ['avisReserve', 'avisProbable', 'avisEcartes', 'avisContraire', 'nonEtabli', 'avecReserve', 'lireReserve', 'arabeSeul', 'consulter']); cles(f'assets/imam/textes/{p.name}', ['reserve', 'degreInconnu', 'probable'])
shutil.copy(B / 'tests/imam.test.mjs', A / 'tests/imam.test.mjs'); d = (B / 'tests/documentaire.test.mjs').read_text(); i = d.index("test('aucune promesse excessive"); j = d.index("test('aucun accord général"); (A / 'tests/documentaire.test.mjs').write_text(d[:i] + d[j:])
# Trois phrases qui affirmaient un accord des savants sans source, et rien d'autre dans ces fichiers
def valeur(f, chemin):
    a, b = (A / f).read_text(), json.loads((B / f).read_text()); x = json.loads(a)
    for k in chemin: x, b = x[k], b[k]
    if x == b: return
    v = next(e for e in (json.dumps(x, ensure_ascii=False), json.dumps(x)) if a.count(e) == 1); (A / f).write_text(a.replace(v, json.dumps(b, ensure_ascii=False)))
for p in sorted((A / 'assets/livres/textes').glob('*.json')):
    valeur(f'langues/{p.name}', ['mDesc']); valeur(f'contenus/{p.name}', ['sources', 'aqida/Al-Aqida at-Tahawiyya', 1]); valeur(f'contenus/fiches/{p.name}', ['Al-Aqida at-Tahawiyya', 5])
subprocess.run(['node', 'outils/langues/construire.mjs'], cwd=A, check=True, stdout=subprocess.DEVNULL)
print(subprocess.run(['git', 'status', '--short'], cwd=A, capture_output=True, text=True).stdout.count('\n'), 'fichiers')
