"""Pourquoi l'IA ne reçoit qu'environ un hadith sur six des six recueils ? Chaque filtre de outils/imam/hadiths.py rejoué, sans rien ouvrir.
Usage : python3 -I outils/biblio01b/ouverture_ia.py <dossier>   (<dossier>/npm/package/data/hadith.db et q-<recueil>.parquet)
« premier motif » : le premier filtre qui écarte. « seul motif » : ce filtre est le seul obstacle ; c'est la borne haute de ce qu'on gagnerait à le lever."""
import collections, csv, gzip, json, pathlib, re, sqlite3, sys
D = pathlib.Path(sys.argv[1]); RAC = pathlib.Path(__file__).resolve().parents[2]; ICI = RAC / 'docs/science/biblio-01b/donnees'
src = (RAC / 'outils/imam/hadiths.py').read_text().replace('\nmain()\n', '\n').replace('__file__', repr(str(RAC / 'outils/imam/hadiths.py'))); H = {}; exec(compile(src, 'hadiths.py', 'exec'), H); nu, propre = H['nu'], H['propre']
import pandas as pd
EDIT = {'Muhammad Muhyi Al-Din Abdul Hamid', 'Ahmad Muhammad Shakir', 'Abu Ghuddah', 'Muhammad Fouad Abd al-Baqi', 'Bashar Awad Maarouf'}
MOTIFS = {'chaine': 'chaîne non reconnue, ou qui ne finit pas par « le Prophète ﷺ a dit » (actes, approbations, paroles de Compagnons, récits, chaînes non découpées)', 'longueur': 'texte de moins de 5 mots ou de plus de 95', 'melange': 'texte qui porte encore des guillemets, une chaîne ou une remarque', 'suite': 'un rapporteur ajoute quelque chose après le texte',
          'commentaire': 'commentaire du compilateur ou remarque glissée', 'degre_absent': 'aucun degré d’al-Albani, ou aucun verdict « sahih » dans la base (deux Sahih)', 'degre_non_retenu': 'al-Albani le juge faible, ou avec une formule non retenue', 'doute_autre': 'un autre nom de la base le juge faible', 'numero': 'numéro ou texte différent d’une base à l’autre', 'numero_double': 'numéro double'}


def main():
    c = sqlite3.connect(f'file:{D}/npm/package/data/hadith.db?mode=ro', uri=True); R = []; recueil = json.loads(gzip.open(RAC / 'assets/imam/hadiths.json.gz').read()); par = collections.Counter(h['i'].split(':')[0] for h in recueil); man = collections.Counter(h['i'].split(':')[0] for h in recueil if h.get('m'))
    REG = json.loads((RAC / 'assets/livres/registre.json').read_text())['editions']; js = (RAC / 'attributions-donnees.js').read_text(); RES = {b: set(s.split()) for b, s in json.loads(re.search(r'RESERVES = (\{.*?\});', js)[1]).items()}; faux = 0
    N = json.loads(gzip.open(RAC / 'assets/corpus/recits.json.gz').read()); noms = 'parole acte approbation description mention compagnon successeur pratique avis commentaire'.split(); nat = collections.defaultdict(collections.Counter); refs = N['refs'] if isinstance(N['refs'], list) else N['refs'].split(' ')
    cles = [m for m in re.findall(r"(\w+): ['\"]", re.search(r'NATURES = \{(.*?)\};', (RAC / 'api/_corpus.js').read_text(), re.S)[1])]
    for r, n in zip(refs, N['natures']): nat[re.split('[:/]', r)[0]][cles[n]] += 1
    for col, b in H['LIVRES'].items():
        q = pd.read_parquet(D / f'q-{b}.parquet'); B = collections.defaultdict(list); G = {}
        for n, t, g in zip(q.hadith_number, q.text, q.grades): B[str(n).split('.')[0]].append(set(nu(t).split())); G.setdefault(str(n), {x['grader']: x['grade'] for x in (g if g is not None else [])})
        premier, seul = collections.Counter(), collections.Counter(); lus = passe = sauf_faux = 0; dedans = {h['i'] for h in recueil}
        for n, chaine, texte, suite, ar in c.execute('select c4,c6,c7,c8,c13 from hadith_content where c1=?', (col,)):
            lus += 1; t, plat, f = propre(texte), nu(chaine or ''), []
            if not H['DEBUT'].match(plat) or not any(x.search(plat) for x in H['FINS']): f.append('chaine')
            if not 5 <= len(t.split()) <= 95: f.append('longueur')
            if re.search('["{}\\[\\]]', texte or '') or re.search('حدثن|اخبرن|صلي الله عليه وسلم|(?:^| )(?:يعني|شك|مثله|نحوه|بمثل)(?: |$)', nu(t)): f.append('melange')
            if not H['SUITE'].match(nu(suite or '')): f.append('suite')
            if H['COMMENTAIRE'].search(plat) or H['REMARQUE'].search(nu(t)): f.append('commentaire')
            if col <= 2: f += ['degre_absent'] if (ar or '').strip() != 'صحيح' else []
            else:
                g = G.get(str(n), {}); a = g.get('Al-Albani')
                if not a: f.append('degre_absent')
                elif a not in H['BONS']: f.append('degre_non_retenu')
                else:
                    d = [k for k, v in g.items() if H['DOUTE'].search(v)]
                    if d: f.append('doute_autre'); sauf_faux += f == ['doute_autre'] and set(d) <= EDIT
            m = re.match(r'(\d+)', str(n or '')); a = set(nu(t).split())
            if col > 2 and a and m and not any(len(a & x) >= .9 * len(a) for x in B.get(m[1], [])): f.append('numero')
            if not re.fullmatch(r'\d{1,4}[a-z]{0,2}', str(n or '').replace(' ', '')): f.append('numero_double')
            # Muslim : la seconde base ne porte pas les mêmes numéros ici ; le filtre se lit à son résultat
            if col == 2 and not f and f"{b}:{str(n).replace(' ', '')}" not in dedans: f.append('numero')
            if not f: passe += 1
            else: premier[f[0]] += 1; seul[f[0]] += len(f) == 1
        r = {'recueil': b, 'entrees_de_la_base': lus, 'lisibles_dans_l_app': REG[b]['u'], 'recueil_controle': par[b], 'reserves_a_l_imam': man[b], 'reserve_perdue_mise_a_l_ecart_en_dev': sum(h['i'].split(':')[1] in RES.get(b, ()) and not h.get('m') for h in recueil if h['i'].startswith(b + ':')), 'filtres_rejoues': passe, 'ecartes_seulement_par_un_faux_nom': sauf_faux, 'premier_motif': dict(premier.most_common()), 'seul_motif': dict(seul.most_common()), 'natures_signalees': dict(nat[b].most_common())}
        r['transmissibles_production'] = r['recueil_controle'] - r['reserves_a_l_imam']; r['transmissibles_dev'] = r['transmissibles_production'] - r['reserve_perdue_mise_a_l_ecart_en_dev']; r['part_production_%'] = round(100 * r['transmissibles_production'] / lus, 1); R.append(r)
    A = {'motifs': MOTIFS, 'recueils': R, 'total': {k: sum(r[k] for r in R) for k in ('entrees_de_la_base', 'recueil_controle', 'reserves_a_l_imam', 'transmissibles_production', 'transmissibles_dev', 'filtres_rejoues', 'ecartes_seulement_par_un_faux_nom')}}
    for k in ('premier_motif', 'seul_motif', 'natures_signalees'): t = collections.Counter(); [t.update(r[k]) for r in R]; A['total'][k] = dict(t.most_common())
    (ICI / 'ouverture-ia.json').write_text(json.dumps(A, ensure_ascii=False, indent=1) + '\n')
    for r in R: print({k: v for k, v in r.items() if k not in ('natures_signalees',)})
    print(A['total']); g = [h for h in recueil if h['g']]; seuls = sum(set(x[0] for x in h['g']) <= EDIT | {'Al-Albani'} for h in g); print('Sunan du recueil', len(g), 'al-Albani seul une fois les faux noms retirés', seuls)


if __name__ == '__main__': main()
