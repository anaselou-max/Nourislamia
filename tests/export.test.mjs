import test from 'node:test';
import assert from 'node:assert/strict';
await import('../export.js');

const doc=(content,dir='ltr',q='Question ?')=>nourDocument({hist:[{role:'user',content:q},{role:'assistant',content}],L:{dir},lang:dir==='rtl'?'ar':'fr',date:'1 janvier 2026',iso:'2026-01-01',css:'',entete:'e.svg',rosace:'r.svg'});
const reponse=h=>h.slice(h.indexOf('<section'),h.indexOf('</section>')).replace(/^.*?<\/p>/s,'');
const texte=h=>h.replace(/<[^>]*>/g,'').replace(/\s/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');

test('citation : arabe à part, traduction dessous, référence, aucun « > »',()=>{
  const h=reponse(doc('> «إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ» « Les actes ne valent que par les intentions » (Bukhari 1)'));
  assert.match(h,/<blockquote><div class="cite"><p class="ar" lang="ar" dir="rtl">«إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ»<\/p><p class="trad">« Les actes[^<]*» <span class="rf">\(Bukhari 1\)<\/span>/);
  assert.ok(!h.includes('&gt;'));
});
test('chaîne de transmission : ordre conservé, chaque nom arabe isolé',()=>{
  const h=reponse(doc('- **Isnad :** البخاري ← Malik ← نافع ← Ibn Umar\n- **Degré :** Sahih'));
  assert.match(h,/<ul class="refs"><li class="ref"><span class="lab">Isnad :<\/span>/);
  assert.match(h,/>البخاري<\/bdi> ← Malik ← <bdi[^>]*>نافع<\/bdi> ← Ibn Umar/);
  assert.match(reponse(doc('- **الإسناد:** Bukhari ← مالك','rtl')),/<bdi dir="ltr">Bukhari<\/bdi> ← مالك/);
});
test('le texte est repris mot pour mot',()=>{
  const md='## Titre\n\nTexte *it* et **gras « اللَّهُ خَالِقُ كُلِّ شَيْءٍ » suite** a < b & c.\n- un\n  - sous (*x*)\n\n3. trois\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n---\nFin **non fermé';
  assert.equal(texte(reponse(doc(md))),'TitreTexteitetgras«اللَّهُخَالِقُكُلِّشَيْءٍ»suitea<b&c.unsous(x)troisAB12Fin**nonfermé');
  assert.match(reponse(doc(md)),/<li value="3">trois/);
});
test('rien de ce qui est exporté ne devient du code',()=>{
  const h=doc('<img src=x onerror=alert(1)>\n\n| <script>a</script> |','ltr','<script>x</script>');
  assert.ok(!/<img src=x|<script>[ax]/.test(h));
});
test('entrées incomplètes : pas de blocage',()=>{
  for(const t of ['','> ','- ','- a\n---\nb','- a\n\n---','* * *','|','# ','- a\n   suite\n     - b\n   - c']) doc(t);
});

const { controler, default: pdf } = await import('../api/pdf.js');
test('PDF : demandes invalides ou venues d’ailleurs refusées',async()=>{
  const ok={lang:'fr',question:'q',reponse:'r'};
  assert.ok(controler(ok));
  for(const b of [null,{...ok,lang:'constructor'},{...ok,reponse:' '},{...ok,question:1},{...ok,reponse:'a'.repeat(80001)}]) assert.ok(!controler(b));
  const appel=async headers=>{let s;const r={setHeader(){},status(n){s=n;return r},json(){}};await pdf({method:'POST',headers,body:ok},r);return s};
  assert.equal(await appel({origin:'https://ailleurs.test',host:'nour.test','content-type':'application/json'}),403);
  process.env.SUPABASE_URL='https://x.test';process.env.SUPABASE_PUBLISHABLE_KEY='k';
  assert.equal(await appel({origin:'https://nour.test',host:'nour.test','content-type':'application/json'}),401);
  delete process.env.SUPABASE_URL;delete process.env.SUPABASE_PUBLISHABLE_KEY;
});

test('le logo écrit dans la page est celui du fichier officiel', async () => {
  const { readFile } = await import('node:fs/promises'), lire = f => readFile(new URL('../' + f, import.meta.url), 'utf8');
  const [page, svg] = await Promise.all([lire('index.html'), lire('assets/marque/nour-islamia-entete.svg')]);
  assert.equal(page.match(/<symbol id="marque"[^>]*>(.*?)<\/symbol>/s)[1], svg.trim().replace(/^<svg [^>]*>|<\/svg>$/g, ''));
  assert.equal(page.split('<use href="#marque"/>').length, 3);
});
