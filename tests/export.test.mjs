import test from 'node:test';
import assert from 'node:assert/strict';
// Chargé ici, et pas par api/pdf.js : sans les paquets npm, pdf.js ne s'ouvre pas et ce test accusait à tort la note de traduction
await import('../langues.js');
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

const { readFileSync } = await import('node:fs'), lireFichier = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('un verset cité garde sa carte : mushaf, sens, note, puis le lieu et l’édition',()=>{
  const h=reponse(doc('Avant.\n\n> ﴿ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٢٥٥﴾\n>\n> Allah ! Il n’est de divinité que Lui[1].\n>\n> Note du traducteur : [1] Une note.\n>\n> **Al-Baqarah 2:255** · Rachid Maach, QuranEnc.com, version 1.0.6\n\nAprès.'));
  assert.match(h,/<div class="preuve"><blockquote class="verset"><p class="ar" lang="ar" dir="rtl">﴿ٱللَّهُ[^<]*﴾<\/p><p class="trad" dir="auto">[^<]*Lui<sup>\[1\]<\/sup>\.<\/p><p class="note" dir="auto">Note du traducteur : <sup>\[1\]<\/sup> Une note\.<\/p><p class="lieu"><strong>Al-Baqarah 2:255<\/strong> · Rachid Maach, QuranEnc\.com, version 1\.0\.6<\/p><\/blockquote><\/div>/);
  assert.match(h,/<p>Avant\.<\/p>\n<div[\s\S]*<\/div>\n<p>Après\.<\/p>/);
});
test('de droite à gauche, une référence de verset garde l’ordre de ses chiffres',()=>{
  for(const r of ['2:255','94:5-6','۲:۲۵۵']) assert.match(reponse(doc(`راجع (${r}).`,'rtl')),new RegExp(`<bdi dir="ltr">${r}</bdi>`));
});
test('dans toutes les langues, une preuve réunit le hadith, son sens, sa chaîne, son degré et sa référence',()=>{
  const g=JSON.parse(lireFichier('langues/glossaire.json')); assert.equal(Object.keys(g.isnad).length,20);
  for(const l of Object.keys(g.isnad)) for(const p of l.startsWith('zh')?['：']:[' :',':']){
    const t=k=>g[k][l], md=`> «إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى»\n\n**${t('sens_court')}${p}** x\n\n- **${t('isnad')}${p}** A ← B\n- **${t('degre')}${p}** C\n- **${t('reference')}${p}** D 1\n\n- autre liste\n\nFin.`;
    const h=reponse(doc(md,['ar','ur','fa'].includes(l)?'rtl':'ltr'));
    assert.match(h,/^\s*<div class="preuve"><blockquote>[\s\S]*<p class="ref">[\s\S]*<ul class="refs">(<li class="ref">(?:(?!<li)[\s\S])*<\/li>){3}<\/ul><\/div>\n<ul><li>(?:<bdi[^>]*>)?autre liste(?:<\/bdi>)?<\/li><\/ul>\n<p>/,l+p);
  }
});
test('verset : la langue de l’édition est notée quand elle diffère de celle du document, sans rien écrire à l’écran',()=>{
  const cite=x=>`> ﴿ٱللَّهُ ٢٥٥﴾${x}\n>\n> 安拉，除他外绝无应受崇拜的。\n>\n> 注：说明\n>\n> **黃牛章 2:255** · 版本 1.0.8`, h=doc(cite('{zh-Hans}')), s=doc(cite(''));
  assert.match(h,/<p class="trad" lang="zh-Hans" dir="auto">安拉/); assert.match(h,/<p class="note" lang="zh-Hans"/); assert.match(h,/lang="ar" dir="rtl">﴿ٱللَّهُ ٢٥٥﴾<\/p>/);
  assert.doesNotMatch(h.match(/<main>[\s\S]*<\/main>/)[0].replace(/<[^>]*>/g,''),/zh-Hans|\{|\}/); assert.match(s,/<p class="trad" dir="auto">安拉/);
  assert.deepEqual(nourParle('zh-Hant',cite('{zh-Hans}')),['zh-Hant','zh-Hans']);
  assert.ok(nourPolices('/*ur*/@font-face{font-family:x;unicode-range:U+600-6FF}',{lang:nourParle('fr','﴿ا﴾{ur}'),texte:'ا'}));
});
test('seules les polices utiles entrent dans le PDF, et chaque écriture en a une',()=>{
  const css=lireFichier('export.css'), noms=(lang,texte)=>[...nourPolices(css,{lang,texte}).matchAll(/@font-face\{font-family:'([^']+)'/g)].map(m=>m[1]);
  assert.deepEqual([...new Set(noms('fr','Une question simple.'))],['Readex Latin','Reem Kufi']);
  for(const [l,t,f] of [['ar','سؤال','Readex Arabe'],['ur','سوال','Nastaliq'],['fa','پرسش','Vazirmatn'],['bn','প্রশ্ন','Anek'],['hi','प्रश्न','Anek'],['ru','вопрос','Onest'],['fr','ߒߞߏ','NKo'],['fr','﴿ٱللَّهُ﴾','Coran'],['fr','النية','Naskh'],['fr','A ← B','Nour Fleches']]) assert.ok(noms(l,t).includes(f),l+' '+f);
  assert.ok(!noms('fr','سؤال').includes('Coran')&&!noms('fr','سؤال').includes('Nastaliq'));
  for(const [,u] of css.matchAll(/url\(([^)]+)\)/g)) assert.ok(lireFichier(u).length,u);
});
test('une réponse traduite dit de quelle langue elle vient',()=>{
  const L=JSON.parse(lireFichier('langues/en.json')), n=nourNote(L,'en','fr'); assert.match(n,/French/); assert.equal(nourNote(L,'en',''),'');
  const h=nourDocument({hist:[{role:'user',content:'q'},{role:'assistant',content:'r'}],L:{...L,dir:'ltr'},lang:'en',date:'',iso:'',css:'',entete:'',rosace:'',note:n}); assert.ok(h.includes(`<p class="avis">${n}</p>`));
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

test('à l’écran, « --- » devient un trait fin, sans toucher aux listes ni aux tableaux', async () => {
  const { readFile } = await import('node:fs/promises'), page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const corps = page.slice(page.indexOf('function md(text'), page.indexOf('// ── MESSAGES'));
  const md = new Function('esc', 'REPERE', 'refDe', 'boiteVerset', `${corps};return md`)(x => x, /\[\[(\d+):(\d+)\]\]/g, () => '', () => '');
  for (const trait of ['---', '***', '___', '- - -', '  -----  ']) assert.equal(md(`Un.\n${trait}\nDeux.`, 'fr'), '<p>Un.</p><hr><p>Deux.</p>');
  assert.equal(md('Un.\n\n---\n\n## Titre', 'fr'), '<p>Un.</p><hr><h2>Titre</h2>');
  assert.ok(!md('| A | B |\n|---|---|\n| 1 | 2 |', 'fr').includes('<hr>'));
  assert.equal(md('- a\n- b', 'fr').match(/<li>/g).length, 2);
  assert.ok(!md('Un -- deux --- trois', 'fr').includes('<hr>'));
});
