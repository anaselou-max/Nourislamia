// node --test   Les guides de la Omra et du Hajj : chaque geste a sa source, chaque texte existe dans les cinq langues, aucun verset n'a changé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { sourate } from '../api/_tafsirs.js';

const chemin = f => new URL('../' + f, import.meta.url), lire = f => readFileSync(chemin(f), 'utf8'), rites = n => JSON.parse(lire(`assets/rites/${n}.json`));
const LANGUES = ['fr', 'en', 'ar', 'es', 'pt'], T = Object.fromEntries(LANGUES.map(l => [l, rites(l)])), plan = rites('plan'), src = rites('sources'), coran = JSON.parse(lire('assets/coran/index.json'));
const etapes = Object.entries(plan).flatMap(([g, l]) => l.map((p, i) => ({ g, i, p, ou: g + '/' + p.id }))), jetons = s => (s.match(/\{\w\}/g) || []).sort().join();
const forme = (o, p = '') => (typeof o === 'string' ? [`${p} ${o.trim() ? jetons(o) : 'VIDE'}`] : Object.entries(o).flatMap(([k, v]) => forme(v, `${p}/${k}`)));

test('les cinq langues disent la même chose, sans texte oublié', () => {
  for (const l of LANGUES) {
    const { sens, paroles, sourates, ...t } = T[l], { sens: s, paroles: q, sourates: _, ...fr } = T.fr;
    // En arabe, un verset est nommé par sa sourate, et il n'y a pas de traducteur à citer
    if (l === 'ar') { assert.deepEqual([jetons(t.ui.verset), jetons(t.ui.traduction)], ['{a},{s}', '']); assert.deepEqual(sourates, Object.fromEntries(Object.keys(src.versets).map(v => +v.split(':')[0]).map(n => [n, coran.sourates[n - 1].n[0]]))); t.ui = { ...t.ui, verset: fr.ui.verset, traduction: fr.ui.traduction }; }
    assert.deepEqual(forme(t), forme(fr), l); assert.deepEqual(forme(T[l]).filter(x => x.endsWith('VIDE')), ['/lieux/verslamecque/1 VIDE', '/lieux/versmina/1 VIDE'], l);     // deux directions, sans fiche
    if (l === 'ar') assert.deepEqual([sens, paroles], [undefined, undefined]); else { assert.deepEqual(forme(sens), forme(s), l); assert.deepEqual(forme(paroles), forme(q), l); }
  }
});
test('huit étapes pour la Omra, neuf pour le Hajj ; chaque geste a au moins une source', () => {
  assert.deepEqual([plan.omra.length, plan.hajj.length], [8, 9]); assert.equal(new Set(etapes.map(e => e.ou)).size, 17); const vus = new Set(['exemple']), voir = k => { assert.ok(src.hadiths[k] || src.versets[k], 'source inconnue : ' + k); vus.add(k); };
  for (const { g, i, p, ou } of etapes) {
    const f = T.fr.guides[g].etapes[i]; assert.deepEqual([f.g.length, f.d?.length || 0, f.n.length], [p.g.length, p.d?.length || 0, p.n?.length || 0], ou);
    for (const s of p.g) { assert.ok(s.length, ou + ' : geste sans source'); s.forEach(voir); }
    for (const [k, s] of p.d || []) { assert.ok(src.paroles[k] && T.fr.paroles[k], ou + ' : parole ' + k); voir(s); }
    for (const s of p.n || []) if (Array.isArray(s)) s.forEach(voir); else assert.ok(['avis', 'pratique'].includes(s), ou + ' : note ' + s);
    for (const [c, m] of [...Object.values(p.voir || {}), ...Object.values(p.voir_n || {})]) assert.ok(plan[c][m], ou + ' : renvoi');
    for (const c of p.compteurs || []) assert.equal(T.fr.compteurs[c].length, 3, c);
  }
  assert.deepEqual([...Object.keys(src.hadiths), ...Object.keys(src.versets)].filter(k => !vus.has(k)), []);
});
test('chaque hadith a son recueil, son degré et son sens', () => {
  for (const [k, h] of Object.entries(src.hadiths)) {
    assert.ok(T.fr.livres[h.r] && /^\d+$/.test(h.n), k); assert.ok(/[\u064b-\u0652]/.test(h.ar), k + ' : texte sans signes');
    if (/bukhari|muslim/.test(h.r)) assert.equal(h.d, undefined, k); else assert.ok(['sahih', 'hasan'].includes(h.d) && T.fr.juges[h.p], k + ' : degré');
  }
  for (const l of ['fr', 'en', 'es', 'pt']) assert.deepEqual(Object.keys(T[l].sens).sort(), Object.keys(src.hadiths).sort(), l);
  // Ces textes arabes sont découpés par outils/rites/extraire.py. S'ils changent, relire les nouveaux avant de changer cette empreinte.
  const textes = [...Object.entries(src.hadiths).map(([k, h]) => `${k} ${h.r} ${h.n} ${h.ar}`), ...Object.entries(src.paroles).map(([k, a]) => `${k} ${a}`)].sort().join('\n');
  assert.equal(createHash('sha256').update(textes).digest('hex').slice(0, 24), '9fead614e8c9a31c18dac53e');
});
test('les versets et leurs traductions sont ceux du Coran du site', () => {
  const blocs = d => readdirSync(chemin('assets/coran/' + d)).sort().flatMap(f => JSON.parse(lire(`assets/coran/${d}/${f}`)));
  const arabe = blocs('texte').flat().filter(l => !/^[#*]/.test(l)).join(' ').split(/ ?[٠-٩]+ ?/).map(x => x.replaceAll('۞', ' ').replace(/\s+/g, ' ').trim()), trad = Object.fromEntries(['fr', 'en', 'es', 'pt'].map(l => [l, blocs(l).flat()]));
  const rang = (s, a) => { let n = a - 1; for (let i = 1; i < s; i++) n += sourate(i).versets; return n; };
  for (const [k, v] of Object.entries(src.versets)) {
    const i = rang(...k.split(':').map(Number)); assert.equal(v.ar, arabe[i], k);
    for (const l of Object.keys(trad)) { const x = trad[l][i]; assert.equal(v[l], (Array.isArray(x) ? x[0] : x).replace(/\[\d+\]/g, '').trim().replace(l === 'es' ? /^\d+[.,] / : /^$/, ''), `${k} ${l}`); }
  }
});
test('chaque vue a son image de secours, et chaque lieu son nom', () => {
  const { taille, vues } = rites('vues/reperes'); assert.deepEqual(taille, [1200, 1000]); assert.deepEqual(Object.keys(vues).sort(), [...new Set(['seuil', ...etapes.map(e => e.p.vue)])].sort());
  for (const [v, r] of Object.entries(vues)) { assert.ok(existsSync(chemin(`assets/rites/vues/${v}.webp`)), v); for (const k of Object.keys(r.lieux)) assert.ok(T.fr.lieux[k], k); }
  for (const { p, ou } of etapes) for (const k of p.lieux || []) assert.ok(vues[p.vue].lieux[k], `${ou} ${k}`);
});
test('le guide ne demande aucun mot ni aucune action qui n\'existe pas', () => {
  const js = lire('hajj.js'), MOTS = new Function('return ' + js.match(/const MOTS = (\{[\s\S]*?\n\});/)[1])(); assert.deepEqual(Object.keys(MOTS), LANGUES);
  for (const l of LANGUES) { assert.deepEqual(Object.keys(MOTS[l]), Object.keys(MOTS.fr), l); assert.ok(Object.values(MOTS[l]).every(x => x.trim()), l); }
  for (const [, c] of js.matchAll(/\bu\.(\w+)/g)) assert.ok(c in T.fr.ui, 'ui.' + c);
  const actions = js.slice(js.lastIndexOf('({ fermer, relancer')); for (const [, c] of js.matchAll(/data-cr="(\w+)"/g)) assert.match(actions, new RegExp(`\\b${c}\\b`), 'action ' + c);
});
test('tout fichier du site est dans la liste publiée', () => {
  const liste = lire('outils/deployer.py').match(/FICHIERS = \[([\s\S]*?)\]/)[1]; for (const f of readdirSync(chemin('.')).filter(f => /\.(js|css|html)$/.test(f))) assert.ok(liste.includes(`'${f}'`), f + ' manque dans outils/deployer.py');
});
