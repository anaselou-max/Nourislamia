// CORAN 04H : la version hybride. Éteinte, elle ne change rien ; allumée, aucune lettre de l'IA n'est montrée comme un verset. Les versets viennent du corpus, aucun n'est écrit ici.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const ici = new URL('..', import.meta.url).pathname;
const lancer = (code, h) => JSON.parse(execFileSync('node', ['--input-type=module', '-e', `console.warn=()=>{};const {corpus,gardien,hybride,HYBRIDE}=await import('./api/_coran.js');const {versets}=await corpus();const V=versets.map(v=>v[0]);${code}`], { cwd: ici, env: { ...process.env, NOUR_HYBRIDE: h }, encoding: 'utf8', maxBuffer: 1e8 }));
test('éteinte par défaut : ni relecture finale, ni remplacement', () => {
  const r = lancer(`const G=await gardien({lang:'fr',reperes:true});console.log(JSON.stringify([HYBRIDE,!!G.reviser,G.proteger('Allah dit : « '+V[261]+' »').retires>0]))`, ''); assert.deepEqual(r, [false, false, true]); });
test('une citation exacte et certaine laisse la place au repère ; altérée, la phrase part', () => {
  const r = lancer(`const G=await gardien({lang:'fr',reperes:true}),v=V[261],m=v.split(' '),x=[...m.slice(0,3),...m.slice(4)].join(' ');console.log(JSON.stringify([G.reviser('Allah dit : « '+v+' »').texte,G.reviser('Un fait. Allah dit : « '+x+' »').texte,x]))`, '1');
  assert.equal(r[0], 'Allah dit : [[2:255]]'); assert.ok(!r[1].includes(r[2].slice(0, 30))); assert.ok(r[1].includes('Passage retiré')); });
test('un verset écrit sur trois lignes est reconnu d’un seul tenant', () => {
  const r = lancer(`const G=await gardien({lang:'fr',reperes:true}),m=V[261].split(' '),n=Math.ceil(m.length/3);console.log(JSON.stringify(G.reviser(['Le verset :',m.slice(0,n).join(' '),m.slice(n,2*n).join(' '),m.slice(2*n).join(' '),'','Fin.'].join('\\n')).texte))`, '1'); assert.match(r, /\[\[2:255\]\]/); assert.doesNotMatch(r, /[\u064b-\u0652]/); assert.ok(r.endsWith('Fin.')); });
test('un numéro n’est donné que pour le bon verset : tout le mushaf', { timeout: 120000 }, () => {
  const r = lancer(`const H=await hybride();let faux=0,vide=0,n=0;const {comptes}=await corpus();let k=0;for(let s=0;s<114;s++)for(let a=1;a<=comptes[s];a++,k++){const c=H.certaine(V[k]);n++;if(!c)vide++;else if(c.ref!==(s+1)+':'+a||H.officiel(c)!==V[k].replace(/[۞۩]/g,'').replace(/\\s+/g,' ').trim()&&H.officiel(c).replace(/[^\\u0621-\\u064a]/g,'')!==V[k].replace(/[^\\u0621-\\u064a]/g,''))faux++}console.log(JSON.stringify([n,faux,vide]))`, '1');
  assert.equal(r[0], 6236); assert.equal(r[1], 0); assert.ok(r[2] <= 533, `${r[2]} versets sans numéro certain`); });
test('une exception retirée : la règle voisine porte un avis, la réponse aussi', () => {
  const r = lancer(`const G=await gardien({lang:'fr',reperes:true}),m=V[179].split(' ');const v=V[261].split(' ');const x=[...v.slice(0,4),...v.slice(6,12)].join(' ');console.log(JSON.stringify(G.reviser('- La bête morte est interdite.\\n- Sauf pour celui qui meurt de faim, même la bête morte : « '+x+' »\\n- Salue ton voisin.')))`, '1');
  assert.ok(r.incomplet); assert.ok(r.lignes[0].averti); assert.ok(r.texte.startsWith(r.incomplet)); });
test('les deux avis existent dans les 20 langues, et un traducteur qui ajoute un numéro est refusé', () => {
  const F = {}; for (const l of ['fr', 'en', 'ar', 'es', 'pt', 'id', 'ur', 'bn', 'ms', 'ha', 'hi', 'tr', 'fa', 'sw', 'zh-Hans', 'zh-Hant', 'ru', 'de', 'nl', 'it']) { const c = JSON.parse(readFileSync(`${ici}langues/${l}.json`)).coran; assert.ok(c.dependance && c.incomplet, l); F[c.incomplet] = 1; } assert.equal(Object.keys(F).length, 20);
  const r = lancer(`const {defaut}=await import('./api/_traduire.js');const s=['قال الله تعالى ⟦1⟧ وهذا بيان ظاهر لمن تأمل'];console.log(JSON.stringify([defaut(s,['Allah the Exalted said ⟦1⟧ and this is clear to whoever reflects'],'en'),defaut(s,['Allah the Exalted said ⟦1⟧ (2:255) and this is clear to whoever reflects'],'en')]))`, '1'); assert.ok(!r[0]); assert.equal(r[1], 'numero'); });
test('les éléments d’une réponse : références à part, nature prudente', async () => {
  const { elements } = await import('../api/_sens.js'), E = elements('### Règle\nLe jeûne est demandé : [[2:183]]\nSauf au malade.\nDonc demande conseil.', 'fr'); assert.deepEqual(E.map(e => e.nature), ['titre', 'coran', 'exception', 'conclusion']); assert.deepEqual(E[1].coran, ['2:183']); });
