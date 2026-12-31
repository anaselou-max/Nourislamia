"""Repli prudent : en cas de problème, cacher des jugements plutôt que remettre les anciens noms.
Niveau 1 : les attributions seulement probables disparaissent. Niveau 2 : aucun degré des quatre Sunan ne s'affiche, et l'IA ne reçoit plus que Bukhari et Muslim.
Les textes des hadiths, les données et la base ne changent pas. Usage : python3 outils/biblio01b3/repli.py <copie du projet> <1|2>. Ne publie rien ; relancer les essais, puis publier comme d'habitude."""
import pathlib, sys
f = pathlib.Path(sys.argv[1]) / 'attributions-hadith.js'; n = sys.argv[2]; assert n in '12' and len(n) == 1; s = f.read_text()
a = "const r = lire(ref); if (!r) return 'C'; const [b, n] = r, s = SOURCES.get(b).get(nom) || 'C'; if (s !== 'A' && s !== 'B') return s;"
b = "liste(PROBABLES, b, nom).has(n) ? 'B' : s;"; assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, a.replace(" if (s !== 'A'", " if (s === 'A' || s === 'B') return 'C'; if (s !== 'A'")) if n == '2' else s.replace(b, "liste(PROBABLES, b, nom).has(n) || s === 'B' ? 'C' : s;")
f.write_text(s); print('repli de niveau', n, 'écrit dans', f)
